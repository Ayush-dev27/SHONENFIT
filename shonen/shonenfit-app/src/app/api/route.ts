import { NextRequest, NextResponse } from "next/server";

// Demo seed initialization now runs automatically when
// @/lib/store is first imported (see bottom of store.ts),
// so no explicit ensureDemoSeed() call is needed here.

export async function GET(req: NextRequest) {
  return NextResponse.json({
    name: "SHONENFIT API",
    version: "4.0",
    endpoints: [
      "/api/auth/[...nextauth]",
      "/api/auth/google/status",
      "/api/auth/google/complete",
      "/api/logout",
      "/api/me",
      "/api/profile",
      "/api/onboarding",
      "/api/characters",
      "/api/characters/[key]",
      "/api/routine",
      "/api/workout/log",
      "/api/training-profile",
      "/api/progression",
      "/api/fatigue",
      "/api/chat",
      "/api/logs",
    ],
  });
}
