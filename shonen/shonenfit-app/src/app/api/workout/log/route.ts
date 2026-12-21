import { NextRequest, NextResponse } from "next/server";
import {
  getSessionUser,
  getTokenFromRequest,
  updateUser,
  appendLog,
  userGrade,
  getLogs,
} from "@/lib/store";
import { processWorkoutLog, WORKOUT_COOLDOWN_MS } from "@/lib/progression";
import { getCharacter } from "@/lib/characters";

/**
 * POST /api/workout/log
 * body: { character, track, mode, exercisesCompleted, weightPerSet }
 * Evaluates cooldown, awards EXP, appends a log, returns updated state.
 */
export async function POST(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { status: "error", message: "Authenticate to log a session." },
      { status: 401 },
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid JSON body." }, { status: 400 });
  }

  const characterKey = String(body?.character ?? "").trim();
  const track = String(body?.track ?? "track_a");
  const mode = body?.mode === "train-like" ? "train-like" : "physique";
  const exercisesCompleted = Number(body?.exercisesCompleted) || 5;
  const weightPerSet = Number(body?.weightPerSet) || 20;

  const character = getCharacter(characterKey);
  if (!character) {
    return NextResponse.json(
      { status: "error", message: `Unknown warrior: ${characterKey}` },
      { status: 404 },
    );
  }

  const result = processWorkoutLog({
    currentExp: user.totalExp,
    currentGrade: userGrade(user),
    lastLoggedIso: user.lastLoggedIso,
    weeklyCount: user.weeklyCount,
    currentStreak: user.currentStreak,
  });

  if (result.status === "locked") {
    return NextResponse.json(
      {
        status: "locked",
        message: result.message,
        cooldownMs: result.cooldownMs,
        lastLoggedIso: user.lastLoggedIso,
      },
      { status: 429 },
    );
  }

  if (!user.trainingProfiles[characterKey]) {
    return NextResponse.json(
      { status: "error", message: "Complete this character’s pre-arc check-in before logging a workout." },
      { status: 428 },
    );
  }

  const fitCheckPhoto = typeof body?.fitCheckPhoto === "string" ? body.fitCheckPhoto : "";
  if (
    !fitCheckPhoto.startsWith("data:image/jpeg;base64,") ||
    fitCheckPhoto.length > 5_000_000
  ) {
    return NextResponse.json(
      { status: "error", message: "Upload a fit-check photo before logging this session." },
      { status: 400 },
    );
  }

  // Estimate volume = exercisesCompleted * sets(5) * reps(10) * weightPerSet
  const volume = exercisesCompleted * 5 * 10 * weightPerSet;

  appendLog({
    userId: user.id,
    characterKey,
    trackKey: track,
    mode,
    exercisesCompleted,
    volume,
    expEarned: result.earnedExp + (result.bonusAmount || 0),
    logDate: result.timestampIso as string,
    fitCheckPhoto,
  });

  updateUser(user.id, {
    totalExp: result.totalExp,
    weeklyCount: result.weeklyCount ?? user.weeklyCount,
    currentStreak: user.currentStreak + 1,
    lastLoggedIso: result.timestampIso as string,
    activeCharacter: characterKey,
  });

  return NextResponse.json({
    status: "ok",
    message: result.message,
    rankUpgraded: result.rankUpgraded,
    triggeredBonus: result.triggeredBonus,
    bonusAmount: result.bonusAmount,
    earnedExp: result.earnedExp,
    totalExp: result.totalExp,
    currentGrade: result.currentGrade,
    lastLoggedIso: result.timestampIso,
    cooldownMs: WORKOUT_COOLDOWN_MS,
    weeklyCount: result.weeklyCount,
    character: { key: character.key, name: character.name, accent: character.accent },
    logCount: getLogs(user.id).length,
  });
}
