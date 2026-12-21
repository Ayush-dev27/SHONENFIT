import { NextRequest, NextResponse } from "next/server";
import { getCharacter, parseExercise, RoutineMode, TrackKey } from "@/lib/characters";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const character = getCharacter(key);
  if (!character) {
    return NextResponse.json(
      { status: "error", message: `Unknown warrior: ${key}` },
      { status: 404 },
    );
  }
  return NextResponse.json({ status: "ok", character });
}

/**
 * POST /api/characters/[key]?mode=physique&track=track_a
 * Returns the parsed exercise list for a given track.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const character = getCharacter(key);
  if (!character) {
    return NextResponse.json(
      { status: "error", message: `Unknown warrior: ${key}` },
      { status: 404 },
    );
  }

  const url = new URL(req.url);
  const mode = (url.searchParams.get("mode") as RoutineMode) || "physique";
  const track = (url.searchParams.get("track") as TrackKey) || "track_a";

  const map = mode === "physique" ? character.physique : character.trainLike;
  const exercises = map[track] ?? [];

  return NextResponse.json({
    status: "ok",
    character: character.key,
    mode,
    track,
    exercises: exercises.map(parseExercise),
  });
}
