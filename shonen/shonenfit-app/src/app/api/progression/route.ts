import { NextRequest, NextResponse } from "next/server";
import {
  getSessionUser,
  getTokenFromRequest,
  userGrade,
} from "@/lib/store";
import {
  rankFromExp,
  nextRankExp,
  prevRankExp,
  rankProgressPct,
  RANKS,
} from "@/lib/progression";

export async function GET(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { status: "error", message: "Not authenticated." },
      { status: 401 },
    );
  }

  const grade = rankFromExp(user.totalExp);
  const floor = prevRankExp(grade);
  const ceil = nextRankExp(grade);
  const pct = rankProgressPct(user.totalExp);
  const expInTier = user.totalExp - floor;
  const tierSpan = ceil === Infinity ? Infinity : ceil - floor;
  const toNextRank = ceil === Infinity ? 0 : Math.max(0, ceil - user.totalExp);

  return NextResponse.json({
    status: "ok",
    totalExp: user.totalExp,
    grade,
    weeklyCount: user.weeklyCount,
    currentStreak: user.currentStreak,
    floor,
    ceil,
    expInTier,
    tierSpan,
    toNextRank,
    progressPct: pct,
    ranks: RANKS,
    currentRankIndex: RANKS.findIndex((r) => r.tag === grade),
  });
}
