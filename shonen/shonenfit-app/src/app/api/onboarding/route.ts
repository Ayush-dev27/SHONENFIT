import { NextRequest, NextResponse } from "next/server";
import { getCharacter } from "@/lib/characters";
import {
  getSessionUser,
  getTokenFromRequest,
  isProfileComplete,
  updateUser,
} from "@/lib/store";

export async function PATCH(req: NextRequest) {
  const user = getSessionUser(getTokenFromRequest(req));
  if (!user) {
    return NextResponse.json({ status: "error", message: "Not authenticated." }, { status: 401 });
  }
  if (!isProfileComplete(user)) {
    return NextResponse.json(
      { status: "error", message: "Complete your profile before starting onboarding." },
      { status: 409 },
    );
  }
  if (user.onboardingComplete) {
    return NextResponse.json(
      { status: "error", message: "Your welcome flow has already been completed." },
      { status: 409 },
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid onboarding data." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ status: "error", message: "Invalid onboarding data." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  if (body.complete === true) {
    if (!user.activeCharacter) {
      return NextResponse.json(
        { status: "error", message: "Choose your character before finishing the welcome flow." },
        { status: 409 },
      );
    }
    const updatedUser = updateUser(user.id, { onboardingComplete: true });
    if (!updatedUser) {
      return NextResponse.json(
        { status: "error", message: "Your onboarding progress could not be saved." },
        { status: 500 },
      );
    }
    return NextResponse.json({ status: "ok", onboardingComplete: true });
  }

  const characterKey =
    typeof body.characterKey === "string" ? body.characterKey.trim() : "";
  if (!getCharacter(characterKey)) {
    return NextResponse.json(
      { status: "error", message: "Choose a valid character to continue." },
      { status: 400 },
    );
  }

  const updatedUser = updateUser(user.id, { activeCharacter: characterKey });
  if (!updatedUser) {
    return NextResponse.json(
      { status: "error", message: "Your character choice could not be saved." },
      { status: 500 },
    );
  }
  return NextResponse.json({ status: "ok", activeCharacter: updatedUser.activeCharacter });
}
