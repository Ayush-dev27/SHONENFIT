import { NextRequest, NextResponse } from "next/server";
import { destroySession, SESSION_COOKIE } from "@/lib/store";

export async function POST(req: NextRequest) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  if (match) destroySession(match[1]);
  const response = NextResponse.json({ status: "ok", message: "Logged out." });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
