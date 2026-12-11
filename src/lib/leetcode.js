const LEETCODE_USERNAME = process.env.LEETCODE_USERNAME || "vanujak";
const REVALIDATE_SECONDS = 300; // 5 minutes for SSR/ISR snapshot
const LIVE_CACHE_TTL_MS = 5000; // 5s micro-cache for rapid client burst deduplication
const REQUEST_TIMEOUT_MS = 8000;

const LEETCODE_PROFILE_QUERY = `
  query getUserProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      userCalendar {
        streak
        totalActiveDays
        submissionCalendar
      }
    }
    recentAcSubmissionList(username: $username, limit: 5) {
      title
      titleSlug
      timestamp
    }
  }
`;

export const LEETCODE_FALLBACK_DATA = {
  isLive: false,
  source: "fallback",
  fetchedAt: null,
  username: LEETCODE_USERNAME,
  profileUrl: `https://leetcode.com/u/${LEETCODE_USERNAME}/`,
  totalSolved: 0,
  easySolved: 0,
  mediumSolved: 0,
  hardSolved: 0,
  totalQuestions: 4138,
  totalEasy: 979,
  totalMedium: 2160,
  totalHard: 999,
  ranking: null,
  acceptanceRate: 0,
  currentStreak: 0,
  longestStreak: 0,
  activeDays: 0,
  latestProblem: null,
};

const liveCache = new Map();
const inFlight = new Map();

/**
 * Computes real current streak, longest streak, and total active days
 * from LeetCode's submissionCalendar (JSON string or { [unixTimestampSeconds]: count })
 * merged with recent accepted submission timestamps.
 */
function computeCalendarStats(
  submissionCalendar,
  recentAcceptedTimestamps = [],
) {
  let calendarObj = null;

  if (typeof submissionCalendar === "string") {
    try {
      calendarObj = JSON.parse(submissionCalendar);
    } catch {
      calendarObj = null;
    }
  } else if (submissionCalendar && typeof submissionCalendar === "object") {
    calendarObj = submissionCalendar;
  }

  const todayUtc = new Date().toISOString().slice(0, 10);
  const activeDateSet = new Set();

  if (calendarObj && typeof calendarObj === "object") {
    for (const [ts, rawCount] of Object.entries(calendarObj)) {
      const count = Number(rawCount) || 0;
      const sec = Number(ts);
      if (count > 0 && Number.isFinite(sec)) {
        const dateStr = new Date(sec * 1000).toISOString().slice(0, 10);
        if (dateStr <= todayUtc) {
          activeDateSet.add(dateStr);
        }
      }
    }
  }

  for (const rawTs of recentAcceptedTimestamps) {
    const sec = Number(rawTs);
    if (Number.isFinite(sec) && sec > 0) {
      const dateStr = new Date(sec * 1000).toISOString().slice(0, 10);
      if (dateStr <= todayUtc) {
        activeDateSet.add(dateStr);
      }
    }
  }

  const sortedDates = Array.from(activeDateSet).sort();
  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDays: 0 };
  }

  const dayMs = 86400000;
  const toDayIndex = (dateStr) =>
    Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / dayMs);

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < sortedDates.length; i += 1) {
    if (toDayIndex(sortedDates[i]) - toDayIndex(sortedDates[i - 1]) === 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  // Current streak: must include today or yesterday to still be active
  const todayIdx = toDayIndex(todayUtc);
  const lastIdx = toDayIndex(sortedDates[sortedDates.length - 1]);
  let currentStreak = 0;

  if (todayIdx - lastIdx <= 1) {
    currentStreak = 1;
    for (let i = sortedDates.length - 1; i > 0; i -= 1) {
      if (toDayIndex(sortedDates[i]) - toDayIndex(sortedDates[i - 1]) === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    activeDays: sortedDates.length,
  };
}

/**
 * Primary path: Official LeetCode public GraphQL endpoint.
 * Queries authoritative solved counts, total questions, acceptance rate,
 * global ranking, calendar activity, and latest accepted problem directly.
 */
async function fetchViaOfficialGraphQL(username, { fresh = false } = {}) {
  const cacheOpts = fresh
    ? { cache: "no-store" }
    : {
        cache: "force-cache",
        next: { revalidate: REVALIDATE_SECONDS, tags: ["leetcode-stats"] },
      };

  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
      Origin: "https://leetcode.com",
      "User-Agent": "Mozilla/5.0 (compatible; vanujak-portfolio/1.0)",
    },
    body: JSON.stringify({
      query: LEETCODE_PROFILE_QUERY,
      variables: { username },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    ...cacheOpts,
  });

  if (!res.ok) {
    throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  const matchedUser = json?.data?.matchedUser;
  if (json?.errors?.length || !matchedUser) {
    throw new Error(
      json?.errors?.[0]?.message || "LeetCode GraphQL returned no matchedUser",
    );
  }

  const questionCounts = {};
  for (const item of json.data.allQuestionsCount || []) {
    if (item?.difficulty) {
      questionCounts[item.difficulty] = Number(item.count) || 0;
    }
  }

  const acList = matchedUser.submitStatsGlobal?.acSubmissionNum || [];
  const totalList = matchedUser.submitStatsGlobal?.totalSubmissionNum || [];

  const findCount = (list, diff) =>
    Number(list.find((s) => s?.difficulty === diff)?.count) || 0;
  const findSubmissions = (list, diff) =>
    Number(list.find((s) => s?.difficulty === diff)?.submissions) || 0;

  const easySolved = findCount(acList, "Easy");
  const mediumSolved = findCount(acList, "Medium");
  const hardSolved = findCount(acList, "Hard");
  const totalSolved =
    findCount(acList, "All") || easySolved + mediumSolved + hardSolved;

  const acSubs = findSubmissions(acList, "All");
  const totalSubs = findSubmissions(totalList, "All");
  const acceptanceRate =
    totalSubs > 0 ? Number(((acSubs / totalSubs) * 100).toFixed(1)) : 0;

  const recentAcList = Array.isArray(json.data.recentAcSubmissionList)
    ? json.data.recentAcSubmissionList
    : [];
  const latestAc = recentAcList[0] || null;
  const latestProblem = latestAc?.title
    ? {
        title: latestAc.title,
        titleSlug: latestAc.titleSlug || "",
        url: latestAc.titleSlug
          ? `https://leetcode.com/problems/${latestAc.titleSlug}/`
          : `https://leetcode.com/u/${username}/`,
        timestamp: latestAc.timestamp || null,
      }
    : null;

  const recentAcceptedTimestamps = recentAcList
    .map((item) => item?.timestamp)
    .filter(Boolean);
  const userCalendar = matchedUser.userCalendar || {};
  const calendarStats = computeCalendarStats(
    userCalendar.submissionCalendar,
    recentAcceptedTimestamps,
  );

  const resolvedUser = matchedUser.username || username;
  const ranking = matchedUser.profile?.ranking;

  return {
    isLive: true,
    source: "leetcode-graphql",
    fetchedAt: new Date().toISOString(),
    username: resolvedUser,
    profileUrl: `https://leetcode.com/u/${resolvedUser}/`,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    totalQuestions:
      questionCounts.All || LEETCODE_FALLBACK_DATA.totalQuestions,
    totalEasy: questionCounts.Easy || LEETCODE_FALLBACK_DATA.totalEasy,
    totalMedium: questionCounts.Medium || LEETCODE_FALLBACK_DATA.totalMedium,
    totalHard: questionCounts.Hard || LEETCODE_FALLBACK_DATA.totalHard,
    ranking: typeof ranking === "number" && ranking > 0 ? ranking : null,
    acceptanceRate,
    currentStreak: calendarStats.currentStreak,
    longestStreak: Math.max(
      calendarStats.longestStreak,
      Number(userCalendar.streak) || 0,
    ),
    activeDays: Math.max(
      calendarStats.activeDays,
      Number(userCalendar.totalActiveDays) || 0,
    ),
    latestProblem,
  };
}

/**
 * Backup path: FaisalShohag LeetCode API proxy.
 */
async function fetchViaFaisalShohag(username, { fresh = false } = {}) {
  const cacheOpts = fresh
    ? { cache: "no-store" }
    : {
        cache: "force-cache",
        next: { revalidate: REVALIDATE_SECONDS, tags: ["leetcode-stats"] },
      };

  const res = await fetch(
    `https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}`,
    {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...cacheOpts,
    },
  );

  if (!res.ok) {
    throw new Error(`FaisalShohag API HTTP ${res.status}`);
  }

  const data = await res.json();
  if (!data || typeof data.totalQuestions !== "number" || data.errors) {
    throw new Error("Invalid LeetCode payload from FaisalShohag API");
  }

  const acAll = data.matchedUserStats?.acSubmissionNum?.find(
    (s) => s.difficulty === "All",
  );
  const totalAll = data.matchedUserStats?.totalSubmissionNum?.find(
    (s) => s.difficulty === "All",
  );

  const acSubs = Number(acAll?.submissions) || 0;
  const totalSubs = Number(totalAll?.submissions) || 0;
  const acceptanceRate =
    totalSubs > 0 ? Number(((acSubs / totalSubs) * 100).toFixed(1)) : 0;

  const recentList = Array.isArray(data.recentSubmissions)
    ? data.recentSubmissions
    : [];
  const acceptedList = recentList.filter(
    (item) => item?.statusDisplay === "Accepted",
  );
  const acceptedRecent = acceptedList[0] || null;

  const calendarStats = computeCalendarStats(
    data.submissionCalendar,
    acceptedList.map((item) => item?.timestamp).filter(Boolean),
  );

  const latestProblem = acceptedRecent?.title
    ? {
        title: acceptedRecent.title,
        titleSlug: acceptedRecent.titleSlug || "",
        url: acceptedRecent.titleSlug
          ? `https://leetcode.com/problems/${acceptedRecent.titleSlug}/`
          : `https://leetcode.com/u/${username}/`,
        timestamp: acceptedRecent.timestamp || null,
      }
    : null;

  return {
    isLive: true,
    source: "faisalshohag",
    fetchedAt: new Date().toISOString(),
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    totalSolved: Number(data.totalSolved) || 0,
    easySolved: Number(data.easySolved) || 0,
    mediumSolved: Number(data.mediumSolved) || 0,
    hardSolved: Number(data.hardSolved) || 0,
    totalQuestions:
      Number(data.totalQuestions) || LEETCODE_FALLBACK_DATA.totalQuestions,
    totalEasy: Number(data.totalEasy) || LEETCODE_FALLBACK_DATA.totalEasy,
    totalMedium: Number(data.totalMedium) || LEETCODE_FALLBACK_DATA.totalMedium,
    totalHard: Number(data.totalHard) || LEETCODE_FALLBACK_DATA.totalHard,
    ranking:
      typeof data.ranking === "number" && data.ranking > 0
        ? data.ranking
        : null,
    acceptanceRate,
    currentStreak: calendarStats.currentStreak,
    longestStreak: calendarStats.longestStreak,
    activeDays: calendarStats.activeDays,
    latestProblem,
  };
}

/**
 * Fetches LeetCode metrics server-side inside Next.js.
 * Supports `{ fresh: true }` for uncached real-time client hydration via `/api/leetcode`,
 * and 5-minute ISR caching (`fresh: false`) for instant initial SSR page loads.
 */
export async function getLeetcodeStats(
  username = LEETCODE_USERNAME,
  { fresh = false } = {},
) {
  const normalizedUser = username || LEETCODE_USERNAME;

  if (fresh) {
    const cached = liveCache.get(normalizedUser);
    if (cached && Date.now() - cached.timestamp < LIVE_CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const inflightKey = `${normalizedUser}:${fresh ? "fresh" : "isr"}`;
  if (inFlight.has(inflightKey)) {
    return inFlight.get(inflightKey);
  }

  const promise = (async () => {
    try {
      const data = await fetchViaOfficialGraphQL(normalizedUser, { fresh });
      if (data.isLive) {
        liveCache.set(normalizedUser, { timestamp: Date.now(), data });
      }
      return data;
    } catch (primaryErr) {
      console.warn(
        "Official LeetCode GraphQL failed, trying backup proxy:",
        primaryErr.message,
      );
    }

    try {
      const data = await fetchViaFaisalShohag(normalizedUser, { fresh });
      if (data.isLive) {
        liveCache.set(normalizedUser, { timestamp: Date.now(), data });
      }
      return data;
    } catch (fallbackErr) {
      console.warn("Backup LeetCode API failed:", fallbackErr.message);
      return {
        ...LEETCODE_FALLBACK_DATA,
        username: normalizedUser,
        profileUrl: `https://leetcode.com/u/${normalizedUser}/`,
      };
    }
  })();

  inFlight.set(inflightKey, promise);
  try {
    return await promise;
  } finally {
    inFlight.delete(inflightKey);
  }
}
