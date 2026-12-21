import { NextRequest, NextResponse } from "next/server";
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

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid profile data." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ status: "error", message: "Invalid profile data." }, { status: 400 });
  }

  const { age, height, weight } = payload as Record<string, unknown>;
  if (
    typeof age !== "number" ||
    !Number.isInteger(age) ||
    age < 13 ||
    age > 120 ||
    typeof height !== "number" ||
    !Number.isFinite(height) ||
    height <= 0 ||
    height > 300 ||
    typeof weight !== "number" ||
    !Number.isFinite(weight) ||
    weight <= 0 ||
    weight > 500
  ) {
    return NextResponse.json(
      { status: "error", message: "Enter a valid age, height, and weight to continue." },
      { status: 400 },
    );
  }

  const updatedUser = updateUser(user.id, { age, height, weight });
  if (!updatedUser) {
    return NextResponse.json(
      { status: "error", message: "Your profile could not be saved. Please sign in again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    status: "ok",
    profileComplete: isProfileComplete(updatedUser),
  });
}
