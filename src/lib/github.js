const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "vanujak";
const PORTFOLIO_REPO = process.env.GITHUB_PORTFOLIO_REPO || "portfolio";
const REVALIDATE_SECONDS = 300; // 5 minutes for SSR/ISR snapshot
const GRAPHQL_LIVE_TTL_MS = 30_000; // 30s burst cache when GITHUB_TOKEN is configured (5,000 req/hr quota)
const REST_LIVE_TTL_MS = 180_000; // 3m cache for tokenless REST (caps at <=40 of 60 req/hr quota)
const REQUEST_TIMEOUT_MS = 8000;

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  HCL: "#844fba",
  PHP: "#4F5D95",
  Ruby: "#701516",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  Jupyter: "#DA5B0B",
  "Jupyter Notebook": "#DA5B0B",
};

const GRAPHQL_LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export const GITHUB_FALLBACK_DATA = {
  isLive: false,
  source: "fallback",
  fetchedAt: null,
  username: GITHUB_USERNAME,
  name: "Vanuja Karunaratne",
  bio: "Computer Engineering Student | DevOps & Cloud Enthusiast",
  location: "Ratnapura, Sri Lanka",
  avatarUrl: `https://github.com/${GITHUB_USERNAME}.png`,
  profileUrl: `https://github.com/${GITHUB_USERNAME}`,
  publicRepos: 24,
  followers: 0,
  stars: 0,
  totalContributions: 0,
  currentStreak: 0,
  longestStreak: 0,
  languages: ["JavaScript", "TypeScript", "HCL", "C++"],
  languageBreakdown: [
    { name: "JavaScript", percentage: 52.6, color: LANGUAGE_COLORS.JavaScript },
    { name: "TypeScript", percentage: 21.1, color: LANGUAGE_COLORS.TypeScript },
    { name: "HCL", percentage: 10.5, color: LANGUAGE_COLORS.HCL },
    { name: "C++", percentage: 5.3, color: LANGUAGE_COLORS["C++"] },
  ],
  recentRepos: [],
  contributions: [],
  portfolioLastUpdated: null,
};

const liveCache = new Map();
const lastGoodCache = new Map();
const inFlight = new Map();

/**
 * Computes total contributions, current streak, and longest streak from daily contribution records.
 * - Drops padded 0-count future calendar cells while preserving `date > todayUtc` when `count > 0`
 *   (so commits made after midnight in UTC+ timezones like Sri Lanka UTC+05:30 are never stripped).
 * - Verifies exact 86,400s calendar-day adjacency so sparse/gapped date arrays cannot inflate streaks.
 * - Preserves an active streak if today has 0 contributions so far (checks from yesterday).
 */
function computeContributionStats(rawDays, officialTotal = null) {
  const todayUtc = new Date().toISOString().slice(0, 10);
  const dayMap = new Map();

  for (const d of rawDays || []) {
    if (
      !d ||
      typeof d.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(d.date)
    ) {
      continue;
    }

    const count = Number(d.count) || 0;
    const level = typeof d.level === "number" ? d.level : count > 0 ? 1 : 0;

    // Exclude padded empty future days in the trailing calendar week,
    // but keep real non-zero activity already bucketed into local "today" in UTC+ timezones.
    if (d.date > todayUtc && count <= 0) {
      continue;
    }

    const existing = dayMap.get(d.date);
    if (!existing || count > existing.count) {
      dayMap.set(d.date, { date: d.date, count, level });
    }
  }

  const validDays = Array.from(dayMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const dayMs = 86400000;
  const toDayIndex = (dateStr) =>
    Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / dayMs);

  let computedTotal = 0;
  const activeDates = [];

  for (const day of validDays) {
    computedTotal += day.count;
    if (day.count > 0) {
      activeDates.push(day.date);
    }
  }

  let longestStreak = 0;
  let runningStreak = 0;

  for (let i = 0; i < activeDates.length; i += 1) {
    if (
      i > 0 &&
      toDayIndex(activeDates[i]) - toDayIndex(activeDates[i - 1]) === 1
    ) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
  }

  const referenceLatestDate =
    validDays.length > 0 && validDays[validDays.length - 1].date > todayUtc
      ? validDays[validDays.length - 1].date
      : todayUtc;
  const refIdx = toDayIndex(referenceLatestDate);
  let currentStreak = 0;

  if (activeDates.length > 0) {
    const lastActiveIdx = toDayIndex(activeDates[activeDates.length - 1]);
    if (refIdx - lastActiveIdx <= 1) {
      currentStreak = 1;
      for (let i = activeDates.length - 1; i > 0; i -= 1) {
        if (toDayIndex(activeDates[i]) - toDayIndex(activeDates[i - 1]) === 1) {
          currentStreak += 1;
        } else {
          break;
        }
      }
    }
  }

  return {
    totalContributions:
      typeof officialTotal === "number" ? officialTotal : computedTotal,
    currentStreak,
    longestStreak,
    contributions: validDays,
  };
}

/**
 * Primary path: Official GitHub GraphQL API (requires GITHUB_TOKEN env var).
 * Fetches profile, byte-weighted languages, non-fork repos sorted by latest push,
 * and official contribution calendar in 1 call.
 */
async function fetchViaGraphQL(username, token, { fresh = false } = {}) {
  const query = `
    query ($username: String!) {
      user(login: $username) {
        name
        login
        bio
        location
        avatarUrl
        url
        followers {
          totalCount
        }
        repositories(
          first: 100
          ownerAffiliations: OWNER
          isFork: false
          privacy: PUBLIC
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            forkCount
            pushedAt
            updatedAt
            primaryLanguage {
              name
              color
            }
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const cacheOpts = fresh
    ? { cache: "no-store" }
    : {
        cache: "force-cache",
        next: { revalidate: REVALIDATE_SECONDS, tags: ["github-stats"] },
      };

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "vanujak-portfolio",
    },
    body: JSON.stringify({ query, variables: { username } }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    ...cacheOpts,
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length || !json.data?.user) {
    throw new Error(
      json.errors?.[0]?.message || "GitHub GraphQL returned no user",
    );
  }

  const user = json.data.user;
  const repos = user.repositories?.nodes || [];

  const stars = repos.reduce(
    (sum, repo) => sum + (repo.stargazerCount || 0),
    0,
  );

  // Byte-weighted language breakdown across non-fork owned repos
  const langBytes = {};
  let totalBytes = 0;

  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge?.node?.name;
      const size = edge?.size || 0;
      if (!name || size <= 0) continue;
      if (!langBytes[name]) {
        langBytes[name] = {
          name,
          bytes: 0,
          color: edge.node.color || LANGUAGE_COLORS[name] || "#6366f1",
        };
      }
      langBytes[name].bytes += size;
      totalBytes += size;
    }
  }

  const languageBreakdown = Object.values(langBytes)
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5)
    .map((lang) => ({
      name: lang.name,
      percentage:
        totalBytes > 0
          ? Number(((lang.bytes / totalBytes) * 100).toFixed(1))
          : 0,
      color: lang.color,
    }));

  const calendar = user.contributionsCollection?.contributionCalendar;
  const rawDays = (calendar?.weeks || []).flatMap((week) =>
    (week.contributionDays || []).map((day) => ({
      date: day.date,
      count: day.contributionCount || 0,
      level: GRAPHQL_LEVEL_MAP[day.contributionLevel] ?? 0,
    })),
  );

  const activity = computeContributionStats(
    rawDays,
    typeof calendar?.totalContributions === "number"
      ? calendar.totalContributions
      : null,
  );

  const recentRepos = repos.slice(0, 4).map((repo) => ({
    name: repo.name,
    description: repo.description || "",
    url: repo.url,
    stars: repo.stargazerCount || 0,
    language: repo.primaryLanguage?.name || null,
    languageColor:
      repo.primaryLanguage?.color ||
      LANGUAGE_COLORS[repo.primaryLanguage?.name] ||
      "#6366f1",
    updatedAt: repo.pushedAt || repo.updatedAt,
  }));

  const portfolioRepo = repos.find(
    (r) => r.name?.toLowerCase() === PORTFOLIO_REPO.toLowerCase(),
  );
  const portfolioLastUpdated =
    portfolioRepo?.pushedAt ||
    portfolioRepo?.updatedAt ||
    repos[0]?.pushedAt ||
    null;

  return {
    isLive: true,
    source: "graphql",
    fetchedAt: new Date().toISOString(),
    username: user.login || username,
    name: user.name || GITHUB_FALLBACK_DATA.name,
    bio: user.bio || GITHUB_FALLBACK_DATA.bio,
    location: user.location || GITHUB_FALLBACK_DATA.location,
    avatarUrl: user.avatarUrl || GITHUB_FALLBACK_DATA.avatarUrl,
    profileUrl: user.url || `https://github.com/${username}`,
    publicRepos: user.repositories?.totalCount ?? repos.length,
    followers: user.followers?.totalCount ?? 0,
    stars,
    totalContributions: activity.totalContributions,
    currentStreak: activity.currentStreak,
    longestStreak: activity.longestStreak,
    languages:
      languageBreakdown.length > 0
        ? languageBreakdown.slice(0, 4).map((l) => l.name)
        : GITHUB_FALLBACK_DATA.languages,
    languageBreakdown:
      languageBreakdown.length > 0
        ? languageBreakdown
        : GITHUB_FALLBACK_DATA.languageBreakdown,
    recentRepos,
    contributions: activity.contributions,
    portfolioLastUpdated,
  };
}

/**
 * Fallback path (no token required): Server-side GitHub REST API + rolling last-year contributions API.
 * Sorts repositories by `pushed` so latest code commits reflect accurately, and guards against
 * partial failures (e.g. REST rate limit or third-party contributions timeout) poisoning the cache.
 */
async function fetchViaRestFallback(
  username,
  { fresh = false, previousGood = null } = {},
) {
  const restHeaders = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "vanujak-portfolio",
  };

  const cacheOpts = fresh
    ? { cache: "no-store" }
    : {
        cache: "force-cache",
        next: { revalidate: REVALIDATE_SECONDS, tags: ["github-stats"] },
      };

  const fetchOpts = {
    headers: restHeaders,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    ...cacheOpts,
  };

  const encodedUser = encodeURIComponent(username);
  const [profileRes, reposRes, contribRes] = await Promise.allSettled([
    fetch(`https://api.github.com/users/${encodedUser}`, fetchOpts),
    fetch(
      `https://api.github.com/users/${encodedUser}/repos?per_page=100&type=owner&sort=pushed&direction=desc`,
      fetchOpts,
    ),
    fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodedUser}?y=last`,
      {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        ...cacheOpts,
      },
    ),
  ]);

  let profile = null;
  if (profileRes.status === "fulfilled" && profileRes.value.ok) {
    const parsedProfile = await profileRes.value.json();
    if (parsedProfile && typeof parsedProfile.login === "string") {
      profile = parsedProfile;
    }
  }
  const hasProfile = Boolean(profile);

  let rawAllRepos = [];
  let repos = [];
  let hasRepos = false;
  if (reposRes.status === "fulfilled" && reposRes.value.ok) {
    const rawRepos = await reposRes.value.json();
    if (Array.isArray(rawRepos)) {
      hasRepos = true;
      rawAllRepos = rawRepos;
      // Exclude forks and sort strictly by latest pushed_at timestamp
      repos = rawRepos
        .filter((r) => !r.fork)
        .sort(
          (a, b) =>
            (Date.parse(b.pushed_at || b.updated_at || "") || 0) -
            (Date.parse(a.pushed_at || a.updated_at || "") || 0),
        );
    }
  }

  let activity = {
    totalContributions: previousGood?.totalContributions ?? 0,
    currentStreak: previousGood?.currentStreak ?? 0,
    longestStreak: previousGood?.longestStreak ?? 0,
    contributions: previousGood?.contributions ?? [],
  };
  let hasActivity = false;

  if (contribRes.status === "fulfilled" && contribRes.value.ok) {
    const contribJson = await contribRes.value.json();
    if (
      Array.isArray(contribJson?.contributions) &&
      contribJson.contributions.length > 0
    ) {
      const officialTotal =
        typeof contribJson?.total?.lastYear === "number"
          ? contribJson.total.lastYear
          : null;
      activity = computeContributionStats(
        contribJson.contributions,
        officialTotal,
      );
      hasActivity = true;
    }
  }

  if (!hasProfile && !hasRepos && !hasActivity) {
    if (previousGood) {
      return previousGood;
    }
    return {
      ...GITHUB_FALLBACK_DATA,
      username,
      avatarUrl: `https://github.com/${username}.png`,
      profileUrl: `https://github.com/${username}`,
    };
  }

  const stars = hasRepos
    ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
    : (previousGood?.stars ?? 0);

  // Repo-count language breakdown (excluding forks)
  const langCount = {};
  let totalLangRepos = 0;
  for (const repo of repos) {
    if (repo.language) {
      langCount[repo.language] = (langCount[repo.language] || 0) + 1;
      totalLangRepos += 1;
    }
  }

  const computedLanguageBreakdown = Object.entries(langCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      percentage:
        totalLangRepos > 0
          ? Number(((count / totalLangRepos) * 100).toFixed(1))
          : 0,
      color: LANGUAGE_COLORS[name] || "#6366f1",
    }));

  const languageBreakdown =
    computedLanguageBreakdown.length > 0
      ? computedLanguageBreakdown
      : (previousGood?.languageBreakdown ??
        GITHUB_FALLBACK_DATA.languageBreakdown);

  const recentRepos = hasRepos
    ? repos.slice(0, 4).map((repo) => ({
        name: repo.name,
        description: repo.description || "",
        url: repo.html_url,
        stars: repo.stargazers_count || 0,
        language: repo.language || null,
        languageColor: LANGUAGE_COLORS[repo.language] || "#6366f1",
        updatedAt: repo.pushed_at || repo.updated_at,
      }))
    : (previousGood?.recentRepos ?? []);

  const portfolioRepo = rawAllRepos.find(
    (r) => r.name?.toLowerCase() === PORTFOLIO_REPO.toLowerCase(),
  );
  const portfolioLastUpdated =
    portfolioRepo?.pushed_at ||
    portfolioRepo?.updated_at ||
    repos[0]?.pushed_at ||
    previousGood?.portfolioLastUpdated ||
    null;

  // Never output `0 repos` if REST endpoints hit rate limit while contributions succeeded
  const publicRepos =
    typeof profile?.public_repos === "number"
      ? profile.public_repos
      : hasRepos
        ? rawAllRepos.length
        : (previousGood?.publicRepos ?? GITHUB_FALLBACK_DATA.publicRepos);

  // Require BOTH contributions activity AND (profile or repos) before stamping `isLive: true`
  // so half-failed responses are never cached on CDNs as complete data.
  const isFullyLive = Boolean(hasActivity && (hasProfile || hasRepos));

  return {
    isLive: isFullyLive,
    source: isFullyLive ? "rest" : "rest-partial",
    fetchedAt: new Date().toISOString(),
    username: profile?.login || username,
    name: profile?.name || previousGood?.name || GITHUB_FALLBACK_DATA.name,
    bio: profile?.bio || previousGood?.bio || GITHUB_FALLBACK_DATA.bio,
    location:
      profile?.location ||
      previousGood?.location ||
      GITHUB_FALLBACK_DATA.location,
    avatarUrl:
      profile?.avatar_url ||
      previousGood?.avatarUrl ||
      GITHUB_FALLBACK_DATA.avatarUrl,
    profileUrl:
      profile?.html_url || `https://github.com/${username}`,
    publicRepos,
    followers: profile?.followers ?? previousGood?.followers ?? 0,
    stars,
    totalContributions: activity.totalContributions,
    currentStreak: activity.currentStreak,
    longestStreak: activity.longestStreak,
    languages:
      languageBreakdown.length > 0
        ? languageBreakdown.slice(0, 4).map((l) => l.name)
        : GITHUB_FALLBACK_DATA.languages,
    languageBreakdown,
    recentRepos,
    contributions: activity.contributions,
    portfolioLastUpdated,
  };
}

/**
 * Fetches GitHub metrics server-side inside Next.js.
 * Uses official GitHub GraphQL API when GITHUB_TOKEN is configured,
 * and falls back cleanly to rate-limit-protected server-side REST + contributions fetching.
 */
export async function getGithubStats(
  username = GITHUB_USERNAME,
  { fresh = false } = {},
) {
  const normalizedUser = username || GITHUB_USERNAME;
  const token = process.env.GITHUB_TOKEN?.trim();
  const liveTtlMs = token ? GRAPHQL_LIVE_TTL_MS : REST_LIVE_TTL_MS;

  if (fresh) {
    const cached = liveCache.get(normalizedUser);
    if (cached && Date.now() - cached.timestamp < liveTtlMs) {
      return cached.data;
    }
  }

  const inflightKey = `${normalizedUser}:${fresh ? "fresh" : "isr"}`;
  if (inFlight.has(inflightKey)) {
    return inFlight.get(inflightKey);
  }

  const promise = (async () => {
    const previousGood = lastGoodCache.get(normalizedUser) || null;

    if (token) {
      try {
        const data = await fetchViaGraphQL(normalizedUser, token, { fresh });
        if (data.isLive) {
          const now = Date.now();
          liveCache.set(normalizedUser, { timestamp: now, data });
          lastGoodCache.set(normalizedUser, data);
        }
        return data;
      } catch (err) {
        console.warn(
          "GitHub GraphQL fetch failed, falling back to tokenless REST:",
          err.message,
        );
      }
    }

    try {
      const data = await fetchViaRestFallback(normalizedUser, {
        fresh,
        previousGood,
      });
      if (data.isLive) {
        const now = Date.now();
        liveCache.set(normalizedUser, { timestamp: now, data });
        lastGoodCache.set(normalizedUser, data);
      }
      return data;
    } catch (err) {
      console.warn("GitHub REST fallback failed:", err.message);
      if (previousGood) {
        return previousGood;
      }
      return {
        ...GITHUB_FALLBACK_DATA,
        username: normalizedUser,
        avatarUrl: `https://github.com/${normalizedUser}.png`,
        profileUrl: `https://github.com/${normalizedUser}`,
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
