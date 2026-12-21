"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, LoaderCircle, Send } from "lucide-react";
import SiteNav from "@/components/site-nav";
import CharacterStage from "@/components/character-stage";
import { CHARACTERS, getCharacter } from "@/lib/characters";

type Msg = { role: "user" | "assistant"; content: string; ts: number };

type Companion = {
  key: string;
  name: string;
  archetype: string;
  tagline: string;
  image: string;
  accent: string;
  glow: string;
  quote: string;
};

const SUGGESTIONS = [
  "Forge my training routine",
  "How do I push past fatigue?",
  "What should I eat today?",
  "I want to give up",
];

export default function ChatPage() {
  const searchParams = useSearchParams();
  const initialChar = searchParams.get("character") || "toji";

  const [companions, setCompanions] = useState<Companion[]>([]);
  const [activeKey, setActiveKey] = useState<string>(initialChar);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat")
      .then((r) => r.json())
      .then((data) => {
        if (data?.companions) {
          setCompanions(data.companions);
          // make sure activeKey is valid
          if (!data.companions.find((c: Companion) => c.key === activeKey)) {
            setActiveKey(data.companions[0]?.key ?? "toji");
          }
        }
      })
      .catch(() => {
        // fallback to local data
        setCompanions(
          CHARACTERS.map((c) => ({
            key: c.key,
            name: c.name,
            archetype: c.archetype,
            tagline: c.tagline,
            image: c.image,
            accent: c.accent,
            glow: c.glow,
            quote: c.quote,
          })),
        );
      });
  }, [activeKey]);

  // Reset conversation when switching companions
  useEffect(() => {
    const c = getCharacter(activeKey);
    if (c) {
      setMessages([
        {
          role: "assistant",
          content: `You stand before ${c.name}. ${c.archetype}. State your intent, warrior — and make it sharp.`,
          ts: Date.now(),
        },
      ]);
    }
  }, [activeKey]);

  // Auto-scroll chat body
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const active = companions.find((c) => c.key === activeKey) || (() => {
    const c = getCharacter(activeKey);
    return c
      ? {
          key: c.key,
          name: c.name,
          archetype: c.archetype,
          tagline: c.tagline,
          image: c.image,
          accent: c.accent,
          glow: c.glow,
          quote: c.quote,
        }
      : null;
  })();

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || !active || typing) return;
    const userMsg: Msg = { role: "user", content, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character: active.key,
          message: content,
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply: Msg = {
        role: "assistant",
        content: data.reply || "...",
        ts: Date.now(),
      };
      setMessages((m) => [...m, reply]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "The connection wavers. Speak again, warrior.",
          ts: Date.now(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  if (!active) {
    return (
      <main className="page-shell">
        <SiteNav />
        <div className="page-inner">
          <div className="auth-gate">
            <div className="icon" style={{ animation: "spin 1.4s linear infinite" }}>
              <LoaderCircle size={26} />
            </div>
            <p style={{ color: "var(--text-muted)" }}>SUMMONING COMPANIONS...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <SiteNav />
      <div className="page-inner">
        <div className="page-head">
          <div className="eyebrow">
            <span className="num">02</span>
            <span>Warrior Chat</span>
          </div>
          <h1>
            Converse With The <span className="accent">Legend.</span>
          </h1>
          <p className="sub">
            Step into the dojo with your chosen warrior. Ask about training, recovery, discipline, or mindset — and get an in-character response forged from their canon. The companion remembers your last turns.
          </p>
        </div>

        {/* Companion strip */}
        <div className="companion-strip">
          {companions.map((c) => (
            <button
              key={c.key}
              className={`companion-chip${c.key === activeKey ? " active" : ""}`}
              onClick={() => setActiveKey(c.key)}
              style={{ ["--chip-accent" as any]: c.accent, ["--chip-glow" as any]: c.glow }}
              type="button"
            >
              <div
                className="avatar"
                style={{ backgroundImage: `url(${c.image})` }}
                aria-hidden
              />
              {c.name.split(" ")[0]}
            </button>
          ))}
        </div>

        <div className="chat-layout">
          {/* LEFT: chat panel */}
          <div
            className="chat-panel"
            style={{
              ["--chat-accent" as any]: active.accent,
              ["--chat-glow" as any]: active.glow,
            }}
          >
            <div className="chat-header">
              <div className="who">
                <div className="avatar" style={{ backgroundImage: `url(${active.image})` }} aria-hidden />
                <div className="meta">
                  <div className="name">{active.name}</div>
                  <div className="status">// ACTIVE · {active.archetype}</div>
                </div>
              </div>
              <Link
                href={`/training/${active.key}`}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "var(--text-secondary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                VIEW ARC <ArrowRight size={12} />
              </Link>
            </div>

            <div className="chat-body" ref={bodyRef}>
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    className={`msg ${m.role}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      className="avatar"
                      style={{
                        backgroundImage:
                          m.role === "assistant" ? `url(${active.image})` : "none",
                        background: m.role === "user" ? "var(--crimson-deep)" : undefined,
                      }}
                      aria-hidden
                    />
                    <div className="bubble">{m.content}</div>
                  </motion.div>
                ))}
                {typing && (
                  <motion.div
                    className="msg assistant"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="avatar" style={{ backgroundImage: `url(${active.image})` }} aria-hidden />
                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="chat-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} type="button" disabled={typing}>
                  {s}
                </button>
              ))}
            </div>

            <div className="chat-input-row">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={`Speak to ${active.name.split(" ")[0]}...`}
                disabled={typing}
              />
              <button onClick={() => send()} disabled={typing || !input.trim()} type="button">
                <Send size={14} />
                SEND
              </button>
            </div>
          </div>

          {/* RIGHT: 3D character stage */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <CharacterStage
              image={active.image}
              name={active.name}
              accent={active.accent}
              glow={active.glow}
              archetype={active.archetype}
              quote={active.quote}
              eyebrow={active.tagline}
            />

            <div
              style={{
                padding: "20px 22px",
                background: "var(--bg-glass)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--text-secondary)",
                  marginBottom: 10,
                }}
              >
                // Companion Protocol
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  lineHeight: 1.65,
                }}
              >
                {active.name} answers in their own voice — sharp, intense, and rooted in canon. Ask for routines, recovery protocols, motivation, or nutrition guidance. The warrior will challenge you to act.
              </p>
              <Link
                href={`/training/${active.key}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 14,
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: active.accent,
                }}
              >
                OPEN TRAINING ARC <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
