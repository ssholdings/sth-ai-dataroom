/**
 * Cron endpoint for nightly mirror sync.
 * Schedule: 01:30 UTC = 05:30 Dubai (UTC+4)
 *
 * Vercel cron sends Authorization: Bearer <CRON_SECRET>.
 * This endpoint also works for manual triggers from the dashboard
 * (future step — will use NextAuth session instead).
 */
import { NextRequest, NextResponse } from "next/server";
import { runMirrorSync } from "@/lib/mirror";

export const maxDuration = 300; // 5 minutes max (Vercel Pro allows up to 300s)
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // ---- Auth: Vercel cron secret OR manual trigger ----
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET not configured" },
      { status: 500 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ---- Run the sync ----
  try {
    console.log("[cron/mirror-sync] Starting...");
    const result = await runMirrorSync();

    console.log("[cron/mirror-sync] Complete:", JSON.stringify(result));

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err: any) {
    console.error("[cron/mirror-sync] Fatal:", err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
