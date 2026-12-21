import { NextRequest, NextResponse } from "next/server";
import { getCharacter, parseExercise, RoutineMode, TrackKey, TRACK_FOCUS, TRACK_LABEL } from "@/lib/characters";

/**
 * POST /api/routine
 * body: { character: string, mode: "physique" | "train-like", track?: TrackKey }
 * Returns a full routine bundle — exercises parsed + track metadata.
 */
export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid JSON body." }, { status: 400 });
  }

  const characterKey = String(body?.character ?? "").trim();
  const mode = (body?.mode as RoutineMode) || "physique";
  const track = (body?.track as TrackKey) || "track_a";

  const character = getCharacter(characterKey);
  if (!character) {
    return NextResponse.json(
      { status: "error", message: `Unknown warrior: ${characterKey}` },
      { status: 404 },
    );
  }

  const map = mode === "physique" ? character.physique : character.trainLike;
  const allTracks = Object.keys(map) as TrackKey[];
  const exercises = map[track] ?? [];

  return NextResponse.json({
    status: "ok",
    character: {
      key: character.key,
      name: character.name,
      archetype: character.archetype,
      tagline: character.tagline,
      image: character.image,
      accent: character.accent,
      glow: character.glow,
      unlock: character.unlock,
      duration: character.duration,
      intensity: character.intensity,
    },
    mode,
    track,
    trackLabel: TRACK_LABEL[track],
    trackFocus: TRACK_FOCUS[track],
    availableTracks: allTracks.map((t) => ({
      key: t,
      label: TRACK_LABEL[t],
      focus: TRACK_FOCUS[t],
    })),
    exercises: exercises.map(parseExercise),
  });
}
