import { NextResponse } from "next/server";
import { getGithubStats } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getGithubStats(undefined, { fresh: true });

  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": data.isLive
        ? "public, max-age=0, s-maxage=300, stale-while-revalidate=600"
        : "no-store, max-age=0",
    },
  });
}
