import { NextResponse } from "next/server";
import { CHARACTERS } from "@/lib/characters";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    count: CHARACTERS.length,
    characters: CHARACTERS.map((c) => ({
      key: c.key,
      name: c.name,
      series: c.series,
      universe: c.universe,
      archetype: c.archetype,
      tagline: c.tagline,
      desc: c.desc,
      image: c.image,
      accent: c.accent,
      glow: c.glow,
      unlock: c.unlock,
      duration: c.duration,
      intensity: c.intensity,
      stats: c.stats,
    })),
  });
}
