import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, getTokenFromRequest, updateUser } from "@/lib/store";
import { getCharacter } from "@/lib/characters";

const GOALS = new Set([
  "Strength",
  "Physique / appearance",
  "Both strength and physique",
  "General fitness",
]);
const TRAINING_DAYS = new Set(["2–3 days", "4 days", "5 or more days"]);

export async function POST(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { status: "error", message: "Log in to save your training profile." },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ status: "error", message: "Invalid profile data." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid JSON body." }, { status: 400 });
  }

  const characterKey = typeof body.characterKey === "string" ? body.characterKey.trim() : "";
  const medicalHistory = typeof body.medicalHistory === "string" ? body.medicalHistory.trim() : "";
  const injuries = typeof body.injuries === "string" ? body.injuries.trim() : "";
  const goal = typeof body.goal === "string" ? body.goal : "";
  const trainingDays = typeof body.trainingDays === "string" ? body.trainingDays.trim() : "";

  if (!getCharacter(characterKey)) {
    return NextResponse.json({ status: "error", message: "Choose a valid training character." }, { status: 400 });
  }
  if (!medicalHistory || medicalHistory.length > 1000 || !injuries || injuries.length > 1000) {
    return NextResponse.json(
      { status: "error", message: "Please answer the health and injury questions (use “None” if applicable)." },
      { status: 400 },
    );
  }
  if (!GOALS.has(goal) || (trainingDays && !TRAINING_DAYS.has(trainingDays))) {
    return NextResponse.json({ status: "error", message: "Complete each training preference question." }, { status: 400 });
  }

  const trainingProfile = {
    characterKey,
    medicalHistory,
    injuries,
    goal,
    trainingDays,
    updatedAt: new Date().toISOString(),
  };
  updateUser(user.id, {
    trainingProfiles: { ...user.trainingProfiles, [characterKey]: trainingProfile },
  });

  return NextResponse.json({ status: "ok", trainingProfile });
}
