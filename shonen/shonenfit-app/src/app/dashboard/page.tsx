"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, ArrowRight, Award, Calendar, Flame, Gift, HeartPulse, LockKeyhole, TrendingUp, Trophy } from "lucide-react";
import SiteNav from "@/components/site-nav";
import AuthGate from "@/components/auth-gate";
import ExpBar from "@/components/exp-bar";
import FatigueMeter from "@/components/fatigue-meter";
import CharacterIntakeDialog from "@/components/character-intake-dialog";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { getCharacter } from "@/lib/characters";
import { fetchFatigue, fetchLogs, fetchMe, fetchProgression, parseHealthProfile } from "@/lib/api";

type Me = {
  username: string;
  age: number;
  weight: number;
  height: number;
  medicalHistory: string;
  specialPreferences: string;
  totalExp: number;
  weeklyCount: number;
  currentStreak: number;
  grade: string;
  activeCharacter: string | null;
  createdAt: string;
  lastLoggedIso: string | null;
  logCount: number;
};

type Progression = {
  floor: number;
  ceil: number;
  toNextRank: number;
  progressPct: number;
  ranks: Array<{ badge: string; tag: string; name: string; pct: string; w: string; special: boolean }>;
  currentRankIndex: number;
};

type Fatigue = {
  ratio: number;
  fatigueStatus: "UNDER_TRAINING" | "OPTIMAL" | "HIGH_FATIGUE" | "DANGER_ZONE";
  message: string;
  acuteVolume: number;
  chronicVolume: number;
};

type Log = {
  id: string;
  characterKey: string;
  trackKey: string;
  mode: string;
  setsCompleted?: number;
  exercisesCompleted: number;
  volume: number;
  expEarned: number;
  logDate: string;
};

type Certificate = {
  badge: string;
  tag: string;
  name: string;
};

export default function DashboardPage() {
  return (
    <AuthGate>
      <DashboardInner />
    </AuthGate>
  );
}

function DashboardInner() {
  const [me, setMe] = useState<Me | null>(null);
  const [prog, setProg] = useState<Progression | null>(null);
  const [fatigue, setFatigue] = useState<Fatigue | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [showIntakeEdit, setShowIntakeEdit] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      fetchProgression(),
      fetchFatigue(),
      fetchLogs(),
    ])
      .then(([meD, progD, fatD, logsD]) => {
        if (meD?.status === "ok") setMe(meD.user);
        if (progD?.status === "ok") setProg(progD);
        if (fatD?.status === "ok") setFatigue(fatD);
        if (logsD) setLogs(logsD.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  if (!me || !prog || !fatigue) {
    return (
      <main className="page-shell">
        <SiteNav />
        <div className="page-inner">
          <div className="auth-gate">
            <div className="icon" style={{ animation: "spin 1.4s linear infinite" }}>
              <Activity size={26} />
            </div>
            <p style={{ color: "var(--text-muted)" }}>LOADING PROGRESSION LEDGER...</p>
          </div>
        </div>
      </main>
    );
  }

  const active = me.activeCharacter ? getCharacter(me.activeCharacter) : null;
  const bmi = (me.weight / Math.pow(me.height / 100, 2)).toFixed(1);

  return (
    <main className="page-shell">
      <SiteNav />
      <div className="page-inner">
        <div className="page-head">
          <div className="eyebrow">
            <span className="num">03</span>
            <span>Warrior Dashboard</span>
          </div>
          <h1>
            Welcome Back, <span className="accent">{me.username.toUpperCase()}.</span>
          </h1>
          <p className="sub">
            Your progression ledger. Track your rank, fatigue, EXP, and recent sessions — all forged from your training history. The arc continues the moment you commit again.
          </p>
        </div>

        {/* TOP STATS ROW */}
        <div className="dash-row-3">
          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow">
              <Trophy size={12} /> CURRENT RANK
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 56, lineHeight: 1, color: "var(--crimson)", marginTop: 6, textShadow: "0 0 30px var(--crimson-glow)" }}>
              {me.grade}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 8 }}>
              {prog.ranks[prog.currentRankIndex]?.name.toUpperCase()}
            </div>
            <ExpBar
              totalExp={me.totalExp}
              floor={prog.floor}
              ceil={prog.ceil}
              pct={prog.progressPct}
              grade={me.grade}
            />
          </motion.div>

          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow">
              <Flame size={12} /> STREAK & WEEKLY
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 56, lineHeight: 1, marginTop: 6 }}>
              {me.currentStreak}<span style={{ color: "var(--crimson)" }}>d</span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 8 }}>
              CURRENT STREAK
            </div>
            <div className="dash-stat-row">
              <div className="dash-stat">
                <div className="v">{me.weeklyCount}<span className="accent">/4</span></div>
                <div className="l">This Week</div>
              </div>
              <div className="dash-stat">
                <div className="v">{me.logCount}</div>
                <div className="l">Total Logs</div>
              </div>
              <div className="dash-stat">
                <div className="v">{Math.floor((Date.now() - new Date(me.createdAt).getTime()) / 86400000)}</div>
                <div className="l">Days In</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow">
              <Activity size={12} /> PROFILE
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 32, marginTop: 6, lineHeight: 1.1 }}>
              {me.age}<span style={{ color: "var(--text-muted)", fontSize: 16 }}> yrs</span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.15em", color: "var(--text-secondary)", marginTop: 4 }}>
              AGE · BMI {bmi}
            </div>
            <div className="dash-stat-row">
              <div className="dash-stat">
                <div className="v">{me.weight}<span className="accent">kg</span></div>
                <div className="l">Weight</div>
              </div>
              <div className="dash-stat">
                <div className="v">{me.height}<span className="accent">cm</span></div>
                <div className="l">Height</div>
              </div>
              <div className="dash-stat">
                <div className="v">{active ? active.name.split(" ")[0] : "—"}</div>
                <div className="l">Active Arc</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIntakeEdit(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginTop: 14,
                padding: "7px 10px",
                background: "transparent",
                border: "1px solid var(--border-subtle)",
                borderRadius: 5,
                color: "var(--text-secondary)",
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              <HeartPulse size={11} />
              Update health / injury info
            </button>
          </motion.div>
        </div>

        {/* FATIGUE + RECENT LOGS */}
        <div className="dash-grid">
          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow">
              <TrendingUp size={12} /> FATIGUE ANALYZER · ACWR
            </div>
            <div className="card-title">System Load</div>
            <FatigueMeter ratio={fatigue.ratio} status={fatigue.fatigueStatus} message={fatigue.message} />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginTop: 24,
                paddingTop: 22,
                borderTop: "1px solid var(--border-subtle)",
              }}
            >
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>
                  ACUTE (7d)
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginTop: 4 }}>
                  {fatigue.acuteVolume.toLocaleString()}<span style={{ color: "var(--text-muted)", fontSize: 12 }}>kg</span>
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>
                  CHRONIC (28d)
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginTop: 4 }}>
                  {fatigue.chronicVolume.toLocaleString()}<span style={{ color: "var(--text-muted)", fontSize: 12 }}>kg</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="dash-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="card-eyebrow">
              <Calendar size={12} /> RECENT SESSIONS
            </div>
            <div className="card-title">Battle Log</div>
            {logs.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                No sessions logged yet. Head to{" "}
                <Link href="/training" style={{ color: "var(--crimson)" }}>Training Arcs</Link>{" "}
                to begin.
              </p>
            ) : (
              <div className="log-list">
                {logs.map((l) => {
                  const c = getCharacter(l.characterKey);
                  const d = new Date(l.logDate);
                  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
                  return (
                    <Link
                      key={l.id}
                      href={`/training/${l.characterKey}`}
                      className="log-item"
                      style={{ textDecoration: "none" }}
                    >
                      <div className="when">
                        <strong>{d.getDate()}</strong>
                        {d.toLocaleString("en-US", { month: "short" }).toUpperCase()}
                      </div>
                      <div className="what">
                        <div className="name">{c?.name ?? l.characterKey}</div>
                        <div className="meta">
                          {l.mode.toUpperCase()} · {l.setsCompleted ?? l.exercisesCompleted} SETS
                          {l.volume > 0 ? ` · ${l.volume.toLocaleString()} KG` : ""}
                        </div>
                      </div>
                      <div className="exp">+{l.expEarned}</div>
                    </Link>
                  );
                })}
              </div>
            )}
            <Link
              href="/analytics"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginTop: 18,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "var(--crimson)",
              }}
            >
              VIEW FULL ANALYTICS <ArrowRight size={12} />
            </Link>
          </motion.div>
        </div>

        {/* RANK LADDER */}
        <motion.div
          className="dash-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="card-eyebrow">
            <Trophy size={12} /> RANK LADDER
          </div>
          <div className="card-title">The Grade Hierarchy</div>
          <p className="rank-reward-intro">
            Earn a commemorative certificate at every grade. Special Grade adds an exclusive
            merchandise reward.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
            }}
          >
            {prog.ranks.map((r, i) => {
              const isCurrent = i === prog.currentRankIndex;
              const isCleared = i < prog.currentRankIndex;
              const rewardUnlocked = isCurrent || isCleared;
              return (
                <div
                  key={r.badge}
                  style={{
                    position: "relative",
                    padding: "16px 18px",
                    border: `1px solid ${isCurrent ? "var(--crimson)" : "var(--border-subtle)"}`,
                    borderRadius: 8,
                    background: isCurrent ? "rgba(255, 42, 81, 0.06)" : "rgba(7, 8, 11, 0.4)",
                    boxShadow: isCurrent ? "0 0 20px var(--crimson-glow)" : "none",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 32,
                      lineHeight: 1,
                      color: r.special
                        ? "var(--crimson)"
                        : isCleared
                          ? "var(--emerald)"
                          : isCurrent
                            ? "var(--crimson)"
                            : "var(--text-muted)",
                    }}
                  >
                    {r.badge}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", marginTop: 4, color: "var(--text-secondary)" }}>
                    {r.tag}
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 13, marginTop: 6, textTransform: "uppercase" }}>
                    {r.name}
                  </div>
                  {isCurrent && (
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--crimson)", marginTop: 8, fontWeight: 700 }}>
                      ▸ YOU ARE HERE
                    </div>
                  )}
                  {isCleared && (
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--emerald)", marginTop: 8, fontWeight: 700 }}>
                      ✓ CLEARED
                    </div>
                  )}
                  <div className="rank-reward-list">
                    <div className={`rank-reward-entry${rewardUnlocked ? " unlocked" : " locked"}`}>
                      {rewardUnlocked ? <Award size={15} /> : <LockKeyhole size={14} />}
                      <div className="rank-reward-copy">
                        <strong>GRADE CERTIFICATE</strong>
                        <span>{rewardUnlocked ? "READY TO VIEW" : "UNLOCK AT THIS GRADE"}</span>
                      </div>
                      <button
                        type="button"
                        disabled={!rewardUnlocked}
                        onClick={() => setSelectedCertificate({
                          badge: r.badge,
                          tag: r.tag,
                          name: r.name,
                        })}
                      >
                        {rewardUnlocked ? "VIEW" : "LOCKED"}
                      </button>
                    </div>
                    {r.special && (
                      <div className={`rank-reward-entry merchandise${rewardUnlocked ? " unlocked" : " locked"}`}>
                        {rewardUnlocked ? <Gift size={15} /> : <LockKeyhole size={14} />}
                        <div className="rank-reward-copy">
                          <strong>SPECIAL GRADE MERCHANDISE</strong>
                          <span>{rewardUnlocked ? "REWARD UNLOCKED" : "LOCKED UNTIL SPECIAL GRADE"}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <Dialog
        open={Boolean(selectedCertificate)}
        onOpenChange={(open) => {
          if (!open) setSelectedCertificate(null);
        }}
      >
        <DialogContent className="certificate-dialog">
          <div className="certificate-paper">
            <div className="certificate-emblem"><Award size={30} /></div>
            <div className="certificate-kicker">SHONENFIT · TRAINING CORPS</div>
            <DialogTitle className="certificate-title">Certificate of Achievement</DialogTitle>
            <p className="certificate-presented">This certifies that</p>
            <div className="certificate-holder">{me.username}</div>
            <p className="certificate-presented">has attained the rank of</p>
            <div className="certificate-grade">{selectedCertificate?.tag}</div>
            <div className="certificate-rank-name">{selectedCertificate?.name}</div>
            <div className="certificate-footer">
              <span>{selectedCertificate?.badge} · SHONENFIT</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {showIntakeEdit && (active || getCharacter("toji")) && (
        <CharacterIntakeDialog
          character={active || getCharacter("toji")!}
          mode="edit"
          initialAnswers={parseHealthProfile(me)}
          onOpenChange={(open) => {
            if (!open) setShowIntakeEdit(false);
          }}
          onComplete={() => {
            setShowIntakeEdit(false);
            fetchMe()
              .then((res) => {
                if (res?.status === "ok") setMe(res.user);
              })
              .catch(() => {});
          }}
        />
      )}
    </main>
  );
}
