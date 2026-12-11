import { NextResponse } from "next/server";
import { getLeetcodeStats } from "@/lib/leetcode";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getLeetcodeStats(undefined, { fresh: true });

  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
