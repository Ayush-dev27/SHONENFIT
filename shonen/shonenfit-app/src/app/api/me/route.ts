import { NextRequest, NextResponse } from "next/server";
import {
  getSessionUser,
  getTokenFromRequest,
  isProfileComplete,
  userGrade,
  getLogs,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json({ status: "error", message: "Not authenticated." }, { status: 401 });
  }
  return NextResponse.json({
    status: "ok",
    user: {
      id: user.id,
      username: user.username,
      age: user.age,
      weight: user.weight,
      height: user.height,
      totalExp: user.totalExp,
      weeklyCount: user.weeklyCount,
      currentStreak: user.currentStreak,
      activeCharacter: user.activeCharacter,
      onboardingComplete: user.onboardingComplete,
      trainingProfiles: user.trainingProfiles,
      profileComplete: isProfileComplete(user),
      createdAt: user.createdAt,
      lastLoggedIso: user.lastLoggedIso,
      grade: userGrade(user),
      logCount: getLogs(user.id).length,
    },
  });
}
