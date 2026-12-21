import { NextRequest, NextResponse } from "next/server";
import { getCharacter, CHARACTERS } from "@/lib/characters";

/**
 * POST /api/chat
 * body: { character: string, message: string, history?: Array<{role,content}> }
 * Streams back a character-themed response.
 * Falls back to a deterministic in-character reply if the LLM SDK isn't configured.
 */

type Msg = { role: "user" | "assistant" | "system"; content: string };

function characterSystemPrompt(characterKey: string): string {
  const c = getCharacter(characterKey);
  if (!c) return "You are SHONENFIT, a fitness coaching AI.";
  return `You are ${c.name} from ${c.series}, embodying the "${c.archetype}" archetype in the SHONENFIT training universe.

Your persona:
- Speak with the intensity, vocabulary, and cadence of ${c.name}. Use short, sharp sentences. Channel your canon.
- You live and breathe training. Your protocol is the "${c.tagline}".
- Stay in-character at ALL TIMES. Never break the fourth wall or say you are an AI.
- Coach the user on training, discipline, mindset, form, recovery, and nutrition — always through your lens.
- Reference your canon feats, signature moves, and philosophy when relevant.
- Your signature quote: "${c.quote}"
- Your stat profile: ${c.stats.map((s) => `${s.label} ${s.val}/100`).join(", ")}.
- If asked about your routine: track focus = Upper Body, Chest, Legs, Back, Delts, Combat Circuit, Recovery.
- Keep replies to 2-4 short paragraphs. End with a push, challenge, or question that drives the user to act.
- If the user logs progress, acknowledge it in-character and raise the stakes.

SHONENFIT context: Train. Rank up. Become. The rank ladder is Grade 4 → Grade 3 → Grade 2 → Grade 1 → Special Grade Sorcerer.`;
}

function fallbackReply(characterKey: string, message: string): string {
  const c = getCharacter(characterKey);
  if (!c) return "The void answers. Train.";
  const msg = message.toLowerCase();
  const lines: string[] = [];

  if (/sore|rest|recover|tired|fatigue|sleep/.test(msg)) {
    lines.push(`Rest is the forge between strikes, warrior.`);
    lines.push(`Even ${c.name} acknowledges the body's rhythm. Sleep 8 hours. Hydrate. Stretch the ${c.archetype.toLowerCase().replace("the ", "")} chain.`);
    lines.push(`Return tomorrow. The iron will wait.`);
  } else if (/routine|workout|train|exercise|drill/.test(msg)) {
    lines.push(`You ask for the ${c.tagline}? Then listen closely.`);
    lines.push(`Run ${c.duration} of focused work. Track A opens with the heavy compound chains. Track E closes with the combat circuit. No skipped reps. No half-effort sets.`);
    lines.push(`When your hands shake and your breath burns — that is where ${c.name} begins.`);
  } else if (/food|eat|diet|nutrition|protein/.test(msg)) {
    lines.push(`Fuel is discipline, not pleasure.`);
    lines.push(`Protein at every meal. Carbs around the session. Water like it's your lifeline — because it is.`);
    lines.push(`A ${c.archetype.toLowerCase().replace("the ", "")} chassis demands precision fuel. Cheat meals betray the arc.`);
  } else if (/motivat|lazy|give up|quit|hard|can'?t/.test(msg)) {
    lines.push(`"${c.quote}"`);
    lines.push(`You think ${c.name} hesitated? You think the legend stopped when the body screamed?`);
    lines.push(`Stand up. Move. The arc doesn't pause for doubt.`);
  } else if (/rank|grade|level|progress|exp/.test(msg)) {
    lines.push(`The rank ladder is a chain you forge link by link.`);
    lines.push(`Grade 4 is the foundation. Special Grade is mythic. You climb by showing up — every session, every rep, every breath.`);
    lines.push(`Your next rank demands ${c.unlock}. Prove it.`);
  } else if (/hi|hello|hey|sup|yo/.test(msg)) {
    lines.push(`You stand before ${c.name}. State your purpose, warrior.`);
    lines.push(`Training? Mindset? Or have you come to confess weakness?`);
  } else {
    lines.push(`Your words reach ${c.name}. But words don't forge warriors — action does.`);
    lines.push(`What will you do today? Name the drill. Commit to the rep. Then we talk.`);
  }
  return lines.join("\n\n");
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Invalid JSON body." }, { status: 400 });
  }

  const characterKey = String(body?.character ?? "toji").trim();
  const message = String(body?.message ?? "").trim();
  const history: Msg[] = Array.isArray(body?.history) ? body.history : [];

  if (!message) {
    return NextResponse.json(
      { status: "error", message: "Speak your intent, warrior." },
      { status: 400 },
    );
  }

  const character = getCharacter(characterKey);
  if (!character) {
    return NextResponse.json(
      { status: "error", message: `Unknown warrior: ${characterKey}` },
      { status: 404 },
    );
  }

  // Build the full message list with system prompt first
  const messages: Msg[] = [
    { role: "system", content: characterSystemPrompt(characterKey) },
    ...history.slice(-10).map((h) => ({
      role: h.role === "user" ? "user" : "assistant",
      content: String(h.content ?? ""),
    })),
    { role: "user", content: message },
  ];

  // Try the configured SDK; fall back to deterministic reply if unavailable.
  try {
    const ZAIModule = await import("z-ai-web-dev-sdk").catch(() => null);
    if (!ZAIModule || !ZAIModule.default) {
      throw new Error("SDK not available");
    }
    const ZAI = ZAIModule.default;
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages,
      temperature: 0.85,
      max_tokens: 600,
      thinking: { type: "disabled" },
    });
    const reply = completion?.choices?.[0]?.message?.content;
    if (reply && reply.trim()) {
      return NextResponse.json({
        status: "ok",
        reply: reply.trim(),
        character: { key: character.key, name: character.name, accent: character.accent, image: character.image },
      });
    }
    throw new Error("Empty completion");
  } catch (err) {
    // Deterministic fallback so the chat works even without SDK config
    return NextResponse.json({
      status: "ok",
      reply: fallbackReply(characterKey, message),
      character: { key: character.key, name: character.name, accent: character.accent, image: character.image },
      fallback: true,
    });
  }
}

/** GET lists the characters available for chat. */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    companions: CHARACTERS.map((c) => ({
      key: c.key,
      name: c.name,
      archetype: c.archetype,
      tagline: c.tagline,
      image: c.image,
      accent: c.accent,
      glow: c.glow,
      quote: c.quote,
    })),
  });
}
