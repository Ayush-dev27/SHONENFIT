import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import {
  createSession,
  findOrCreateGoogleUser,
  isProfileComplete,
  SESSION_COOKIE,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    return NextResponse.json(
      { status: "error", message: "Google sign-in is not configured on this server." },
      { status: 503 },
    );
  }

  const identity = await getToken({ req, secret });
  if (typeof identity?.email !== "string" || !identity.email) {
    return NextResponse.json(
      { status: "error", message: "Google sign-in could not be verified. Please try again." },
      { status: 401 },
    );
  }

  const user = findOrCreateGoogleUser(
    identity.email,
    typeof identity.name === "string" ? identity.name : null,
  );
  const appSessionToken = createSession(user.id);
  const response = NextResponse.json({
    status: "ok",
    profileComplete: isProfileComplete(user),
    onboardingComplete: user.onboardingComplete,
    activeCharacter: user.activeCharacter,
  });
  response.cookies.set(SESSION_COOKIE, appSessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
