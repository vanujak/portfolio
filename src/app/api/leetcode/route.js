import { NextResponse } from "next/server";
import { getLeetcodeStats } from "@/lib/leetcode";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getLeetcodeStats(undefined, { fresh: true });

  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": data.isLive
        ? "public, max-age=0, s-maxage=180, stale-while-revalidate=300"
        : "no-store, max-age=0",
    },
  });
}
