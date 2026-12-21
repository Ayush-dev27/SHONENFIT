import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, getTokenFromRequest, getLogs } from "@/lib/store";

export async function GET(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { status: "error", message: "Not authenticated." },
      { status: 401 },
    );
  }
  const characterKey = req.nextUrl.searchParams.get("character");
  const allLogs = getLogs(user.id).slice().reverse(); // newest first
  const logs = characterKey
    ? allLogs.filter((log) => log.characterKey === characterKey)
    : allLogs;
  return NextResponse.json({ status: "ok", count: logs.length, logs });
}
