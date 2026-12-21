"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, ArrowRight, BarChart3, TrendingUp } from "lucide-react";
import SiteNav from "@/components/site-nav";
import AuthGate from "@/components/auth-gate";
import { getCharacter } from "@/lib/characters";

type Progression = {
  totalExp: number;
  grade: string;
  weeklyCount: number;
  currentStreak: number;
  ranks: Array<{ badge: string; tag: string; name: string }>;
};

type Fatigue = {
  ratio: number;
  fatigueStatus: "UNDER_TRAINING" | "OPTIMAL" | "HIGH_FATIGUE" | "DANGER_ZONE";
  message: string;
  series: Array<{ day: string; acute: number; chronic: number }>;
  acuteVolume: number;
  chronicVolume: number;
};

type Log = {
  id: string;
  characterKey: string;
  trackKey: string;
  mode: string;
  exercisesCompleted: number;
  volume: number;
  expEarned: number;
  logDate: string;
};

export default function AnalyticsPage() {
  return (
    <AuthGate>
      <AnalyticsInner />
    </AuthGate>
  );
}

function AnalyticsInner() {
  const [prog, setProg] = useState<Progression | null>(null);
  const [fatigue, setFatigue] = useState<Fatigue | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/progression").then((r) => r.json()),
      fetch("/api/fatigue").then((r) => r.json()),
      fetch("/api/logs").then((r) => r.json()),
    ])
      .then(([p, f, l]) => {
        if (p.status === "ok") setProg(p);
        if (f.status === "ok") setFatigue(f);
        if (l.status === "ok") setLogs(l.logs);
      })
      .catch(() => {});
  }, []);

  if (!prog || !fatigue) {
    return (
      <main className="page-shell">
        <SiteNav />
        <div className="page-inner">
          <div className="auth-gate">
            <div className="icon" style={{ animation: "spin 1.4s linear infinite" }}>
              <BarChart3 size={26} />
            </div>
            <p style={{ color: "var(--text-muted)" }}>COMPILING ANALYTICS...</p>
          </div>
        </div>
      </main>
    );
  }

  // EXP accumulation over time (cumulative from logs)
  const sortedLogs = [...logs].sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
  let cumExp = 0;
  const expSeries = sortedLogs.map((l) => {
    cumExp += l.expEarned;
    return {
      day: new Date(l.logDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      exp: cumExp,
      session: l.expEarned,
    };
  });
  // pad to at least a few points if sparse
  while (expSeries.length < 3) {
    expSeries.unshift({ day: "—", exp: 0, session: 0 });
  }

  // Volume per character
  const byCharacter = new Map<string, { volume: number; sessions: number }>();
  for (const l of logs) {
    const cur = byCharacter.get(l.characterKey) ?? { volume: 0, sessions: 0 };
    cur.volume += l.volume;
    cur.sessions += 1;
    byCharacter.set(l.characterKey, cur);
  }
  const charVolume = Array.from(byCharacter.entries()).map(([key, v]) => ({
    name: getCharacter(key)?.name.split(" ")[0] ?? key,
    volume: Math.round(v.volume / 1000), // tons
    sessions: v.sessions,
    accent: getCharacter(key)?.accent ?? "#ff2a51",
  }));

  // Track distribution
  const byTrack = new Map<string, number>();
  for (const l of logs) {
    byTrack.set(l.trackKey, (byTrack.get(l.trackKey) ?? 0) + 1);
  }
  const trackData = Array.from(byTrack.entries()).map(([k, v]) => ({
    name: k.replace("track_", "Track ").replace("recovery", "Recovery"),
    sessions: v,
  }));

  const fatigueColor =
    fatigue.fatigueStatus === "OPTIMAL"
      ? "#21d4a8"
      : fatigue.fatigueStatus === "HIGH_FATIGUE"
        ? "#ffc857"
        : fatigue.fatigueStatus === "DANGER_ZONE"
          ? "#ff2a51"
          : "#2196ff";

  return (
    <main className="page-shell">
      <SiteNav />
      <div className="page-inner">
        <div className="page-head">
          <div className="eyebrow">
            <span className="num">04</span>
            <span>Analytics</span>
          </div>
          <h1>
            Read The <span className="accent">Data.</span>
            <br />
            <span className="stroke">Refine</span> The Arc.
          </h1>
          <p className="sub">
            Every session logged becomes intelligence. Track EXP accumulation, fatigue ratio, volume distribution, and drill completion across your training history. Numbers don&apos;t lie — they reveal the next move.
          </p>
        </div>

        {/* TOP STATS */}
        <div className="dash-row-3">
          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow"><TrendingUp size={12} /> TOTAL EXP</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, marginTop: 8, color: "var(--crimson)" }}>
              {prog.totalExp.toLocaleString()}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 8 }}>
              CUMULATIVE EARNED
            </div>
          </motion.div>

          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow"><Activity size={12} /> SESSIONS</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, marginTop: 8 }}>
              {logs.length}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 8 }}>
              TOTAL LOGGED · {logs.length > 0 ? Math.round((prog.totalExp / logs.length) * 10) / 10 : 0} EXP AVG
            </div>
          </motion.div>

          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow"><BarChart3 size={12} /> FATIGUE</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, marginTop: 8, color: fatigueColor }}>
              {fatigue.ratio.toFixed(2)}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 8 }}>
              ACWR · {fatigue.fatigueStatus.replace("_", " ")}
            </div>
          </motion.div>
        </div>

        {/* CHARTS */}
        <div className="analytics-grid">
          {/* EXP OVER TIME */}
          <motion.div
            className="chart-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="head">
              <div className="title">EXP Accumulation</div>
              <div className="sub">// CUMULATIVE OVER SESSIONS</div>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={expSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff2a51" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#ff2a51" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="day" stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                  <YAxis stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#0a0c10",
                      border: "1px solid var(--crimson)",
                      borderRadius: 4,
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                    }}
                    labelStyle={{ color: "var(--text-secondary)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="exp"
                    stroke="#ff2a51"
                    strokeWidth={2}
                    fill="url(#expGrad)"
                    name="Cumulative EXP"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* FATIGUE OVER TIME */}
          <motion.div
            className="chart-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="head">
              <div className="title">Fatigue Ratio · 28d</div>
              <div className="sub">// ACUTE vs CHRONIC WORKLOAD</div>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fatigue.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="#5c5f6c"
                    tick={{ fontFamily: "var(--font-mono)", fontSize: 9 }}
                    interval={3}
                  />
                  <YAxis stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#0a0c10",
                      border: "1px solid var(--crimson)",
                      borderRadius: 4,
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                    }}
                  />
                  <ReferenceLine y={0.8} stroke="#2196ff" strokeDasharray="3 3" />
                  <ReferenceLine y={1.3} stroke="#ffc857" strokeDasharray="3 3" />
                  <ReferenceLine y={1.5} stroke="#ff2a51" strokeDasharray="3 3" />
                  <Line
                    type="monotone"
                    dataKey="acute"
                    stroke="#ff2a51"
                    strokeWidth={2}
                    dot={false}
                    name="Acute (7d)"
                  />
                  <Line
                    type="monotone"
                    dataKey="chronic"
                    stroke="#36ebff"
                    strokeWidth={2}
                    dot={false}
                    name="Chronic (28d)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* VOLUME BY CHARACTER */}
          <motion.div
            className="chart-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="head">
              <div className="title">Volume by Warrior</div>
              <div className="sub">// TONS LIFTED · SESSIONS</div>
            </div>
            <div className="chart-wrap">
              {charVolume.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                  }}
                >
                  NO DATA YET · LOG A SESSION
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charVolume} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                    <YAxis stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#0a0c10",
                        border: "1px solid var(--crimson)",
                        borderRadius: 4,
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                      }}
                      cursor={{ fill: "rgba(255,42,81,0.05)" }}
                    />
                    <Bar dataKey="volume" radius={[4, 4, 0, 0]} name="Tons">
                      {charVolume.map((c, i) => (
                        <Cell key={i} fill={c.accent} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>

          {/* TRACK DISTRIBUTION */}
          <motion.div
            className="chart-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="head">
              <div className="title">Track Distribution</div>
              <div className="sub">// SESSIONS PER TRACK</div>
            </div>
            <div className="chart-wrap">
              {trackData.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                  }}
                >
                  NO DRILLS LOGGED
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trackData} layout="vertical" margin={{ top: 10, right: 12, left: 30, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" horizontal={false} />
                    <XAxis type="number" stroke="#5c5f6c" tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      stroke="#5c5f6c"
                      tick={{ fontFamily: "var(--font-mono)", fontSize: 10 }}
                      width={70}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#0a0c10",
                        border: "1px solid var(--crimson)",
                        borderRadius: 4,
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                      }}
                      cursor={{ fill: "rgba(255,42,81,0.05)" }}
                    />
                    <Bar dataKey="sessions" radius={[0, 4, 4, 0]} name="Sessions">
                      {trackData.map((_, i) => (
                        <Cell key={i} fill={i % 2 === 0 ? "#ff2a51" : "#36ebff"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          className="dash-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginTop: 24, textAlign: "center", padding: "40px 30px" }}
        >
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, letterSpacing: "0.02em", textTransform: "uppercase", marginBottom: 12 }}>
            Data Demands <span style={{ color: "var(--crimson)" }}>Action.</span>
          </h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: 480, margin: "0 auto 22px", fontSize: 14, lineHeight: 1.65 }}>
            The numbers point the way. Now show up — log the next session, push the next arc, climb the next rank.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/training" className="mini-btn primary">
              CHOOSE WARRIOR <ArrowRight size={12} style={{ marginLeft: 6 }} />
            </Link>
            <Link href="/chat" className="mini-btn">
              TALK TO A LEGEND <ArrowRight size={12} style={{ marginLeft: 6 }} />
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
