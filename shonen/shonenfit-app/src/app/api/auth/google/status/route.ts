import { NextResponse } from "next/server";

export async function GET() {
  const missing = [
    !process.env.GOOGLE_CLIENT_ID && "GOOGLE_CLIENT_ID",
    !process.env.GOOGLE_CLIENT_SECRET && "GOOGLE_CLIENT_SECRET",
    !process.env.NEXTAUTH_SECRET && "NEXTAUTH_SECRET",
  ].filter((value): value is string => Boolean(value));

  return NextResponse.json({ configured: missing.length === 0, missing });
}
