import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, getTokenFromRequest, getLogs } from "@/lib/store";
import { calculateFatigue } from "@/lib/progression";

export async function GET(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { status: "error", message: "Not authenticated." },
      { status: 401 },
    );
  }

  const all = getLogs(user.id);
  const fatigue = calculateFatigue(all.map((l) => ({ date: l.logDate, volume: l.volume })));

  // 28-day spark series — daily volume buckets
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const series: { day: string; acute: number; chronic: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const start = now - (i + 1) * day;
    const end = now - i * day;
    const dayVolume = all
      .filter((l) => {
        const t = new Date(l.logDate).getTime();
        return t >= start && t < end;
      })
      .reduce((s, l) => s + l.volume, 0);
    // 7-day rolling acute centered on this day
    const acuteWindow = all
      .filter((l) => {
        const t = new Date(l.logDate).getTime();
        return t >= end - 7 * day && t < end;
      })
      .reduce((s, l) => s + l.volume, 0);
    const chronicWindow = all
      .filter((l) => {
        const t = new Date(l.logDate).getTime();
        return t >= end - 28 * day && t < end;
      })
      .reduce((s, l) => s + l.volume, 0) / 4;
    series.push({
      day: new Date(end).toISOString().slice(0, 10),
      acute: acuteWindow,
      chronic: Math.round(chronicWindow),
    });
  }

  return NextResponse.json({
    status: "ok",
    fatigueStatus: fatigue.status,
    ratio: fatigue.ratio,
    message: fatigue.message,
    series,
    totalLogs: all.length,
    acuteVolume: all
      .filter((l) => now - new Date(l.logDate).getTime() <= 7 * day)
      .reduce((s, l) => s + l.volume, 0),
    chronicVolume: all
      .filter((l) => now - new Date(l.logDate).getTime() <= 28 * day)
      .reduce((s, l) => s + l.volume, 0),
  });
}
