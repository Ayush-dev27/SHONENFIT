/**
 * SHONENFIT // Rank Hierarchy & Progression Engine
 * Ported from progression.py — EXP scaling, grade promotion, fatigue (ACWR).
 */

export type Grade = "Grade 4" | "Grade 3" | "Grade 2" | "Grade 1" | "Special";

export type Rank = {
  badge: string;
  tag: string;
  name: string;
  desc: string;
  exp: string;
  drills: string;
  time: string;
  pct: string;
  w: string;
  special: boolean;
};

export const RANKS: Rank[] = [
  {
    badge: "G4",
    tag: "Grade 4",
    name: "Novice Sorcerer",
    desc: "Foundation arc — joint integrity, breath mechanics, base conditioning. Drills: 60% volume, 40% load.",
    exp: "0 — 1,200",
    drills: "32",
    time: "~4w",
    pct: "18%",
    w: "18%",
    special: false,
  },
  {
    badge: "G3",
    tag: "Grade 3",
    name: "Field Sorcerer",
    desc: "Hypertrophy chains, maximal intent sets, introduction of cursed-grip protocols & rotational power.",
    exp: "1,200 — 4,800",
    drills: "58",
    time: "~6w",
    pct: "42%",
    w: "42%",
    special: false,
  },
  {
    badge: "G2",
    tag: "Grade 2",
    name: "First-Grade Sorcerer",
    desc: "Heavy compound loading, weaponized conditioning, breath-capacity expansion. Domain drills unlocked.",
    exp: "4,800 — 10K",
    drills: "84",
    time: "~8w",
    pct: "64%",
    w: "64%",
    special: false,
  },
  {
    badge: "G1",
    tag: "Grade 1",
    name: "Specialist Sorcerer",
    desc: "Peak strength, reactive neuro training, full compensation mechanics. Multi-arc fusion allowed.",
    exp: "10K — 22K",
    drills: "128",
    time: "~10w",
    pct: "84%",
    w: "84%",
    special: false,
  },
  {
    badge: "SG",
    tag: "Special",
    name: "Special Grade Sorcerer",
    desc: "Mythic-tier conditioning. Sukuna-class density, Goku-class endurance, Toji-class leanness. The peak of the hierarchy.",
    exp: "22K+",
    drills: "200+",
    time: "~14w+",
    pct: "99%",
    w: "99%",
    special: true,
  },
];

export const EXP_TARGETS: Record<Grade, number> = {
  "Grade 4": 1200,
  "Grade 3": 4800,
  "Grade 2": 10000,
  "Grade 1": 22000,
  Special: Infinity,
};

export const PERFECT_WEEK_BONUS_G4 = 200;
export const PERFECT_WEEK_BONUS_G3 = 350;
export const STREAK_BONUS_PER_WEEK = 10;
export const WORKOUT_COOLDOWN_MS = 12 * 60 * 60 * 1000;

export function rankFromExp(exp: number): Grade {
  if (exp >= EXP_TARGETS["Grade 1"]) return "Special";
  if (exp >= EXP_TARGETS["Grade 2"]) return "Grade 1";
  if (exp >= EXP_TARGETS["Grade 3"]) return "Grade 2";
  if (exp >= EXP_TARGETS["Grade 4"]) return "Grade 3";
  return "Grade 4";
}

export function nextRankExp(grade: Grade): number {
  switch (grade) {
    case "Grade 4":
      return EXP_TARGETS["Grade 4"];
    case "Grade 3":
      return EXP_TARGETS["Grade 3"];
    case "Grade 2":
      return EXP_TARGETS["Grade 2"];
    case "Grade 1":
      return EXP_TARGETS["Grade 1"];
    case "Special":
      return Infinity;
  }
}

export function prevRankExp(grade: Grade): number {
  switch (grade) {
    case "Grade 4":
      return 0;
    case "Grade 3":
      return EXP_TARGETS["Grade 4"];
    case "Grade 2":
      return EXP_TARGETS["Grade 3"];
    case "Grade 1":
      return EXP_TARGETS["Grade 2"];
    case "Special":
      return EXP_TARGETS["Grade 1"];
  }
}

/** % progress within current rank tier, 0–100 */
export function rankProgressPct(exp: number): number {
  const grade = rankFromExp(exp);
  const floor = prevRankExp(grade);
  const ceil = nextRankExp(grade);
  if (ceil === Infinity) return 100;
  const pct = ((exp - floor) / (ceil - floor)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/**
 * Evaluate a workout log attempt. Mirrors progression.process_workout_log.
 */
export function processWorkoutLog(input: {
  currentExp: number;
  currentGrade: Grade;
  lastLoggedIso: string | null;
  weeklyCount: number;
  currentStreak: number;
}) {
  const { currentExp, currentGrade, lastLoggedIso, weeklyCount, currentStreak } = input;
  const now = new Date();

  // 1. TIME-LOCK CHECK — 12h cooldown
  if (lastLoggedIso) {
    const last = new Date(lastLoggedIso);
    const elapsedMs = now.getTime() - last.getTime();
    if (elapsedMs < WORKOUT_COOLDOWN_MS) {
      const remainingMs = WORKOUT_COOLDOWN_MS - elapsedMs;
      const hours = Math.floor(remainingMs / (60 * 60 * 1000));
      const minutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
      return {
        status: "locked" as const,
        message: `Training cooldown active. Your muscles need rest. Try again in ${hours}h ${minutes}m.`,
        totalExp: currentExp,
        currentGrade,
        rankUpgraded: false,
        cooldownMs: remainingMs,
      };
    }
  }

  // 2. DYNAMIC BASE EXP + STREAK SCALING BASED ON GRADE
  const isG4 = currentGrade === "Grade 4";
  const baseExp = isG4 ? 150 : 200;
  const maxStreakBonus = isG4 ? 50 : 100;
  const perfectWeekBonus = isG4 ? PERFECT_WEEK_BONUS_G4 : PERFECT_WEEK_BONUS_G3;

  const streakModifier = Math.min(currentStreak * STREAK_BONUS_PER_WEEK, maxStreakBonus);
  const earnedExp = baseExp + streakModifier;

  const newExp = currentExp + earnedExp;
  const newWeeklyCount = weeklyCount + 1;

  // 3. PERFECT WEEK BONUS — triggers on 4th workout of the week
  let triggeredBonus = false;
  let bonusAmount = 0;
  if (newWeeklyCount === 4) {
    bonusAmount = perfectWeekBonus;
    triggeredBonus = true;
  }
  const finalExp = newExp + bonusAmount;

  // 4. RANK PROMOTION
  const newGrade = rankFromExp(finalExp);
  const rankUpgraded = newGrade !== currentGrade;

  return {
    status: "success" as const,
    message:
      `Workout Logged. Claimed +${earnedExp} EXP` +
      (triggeredBonus ? ` plus a +${bonusAmount} EXP Perfect Week Bonus.` : "."),
    totalExp: finalExp,
    currentGrade: newGrade,
    weeklyCount: newWeeklyCount,
    rankUpgraded,
    earnedExp,
    bonusAmount,
    triggeredBonus,
    timestampIso: now.toISOString(),
  };
}

export type FatigueStatus =
  | "UNDER_TRAINING"
  | "OPTIMAL"
  | "HIGH_FATIGUE"
  | "DANGER_ZONE";

export type FatigueResult = {
  ratio: number;
  status: FatigueStatus;
  message: string;
};

/**
 * Compute ACWR (Acute-to-Chronic Workload Ratio) from a user's recent logs.
 * acute = sum of volume in last 7 days
 * chronic = (sum of volume in last 28 days) / 4
 */
export function calculateFatigue(logs: { date: string; volume: number }[]): FatigueResult {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const acute = logs
    .filter((l) => now - new Date(l.date).getTime() <= 7 * day)
    .reduce((sum, l) => sum + l.volume, 0);

  const chronicTotal = logs
    .filter((l) => now - new Date(l.date).getTime() <= 28 * day)
    .reduce((sum, l) => sum + l.volume, 0);

  const chronic = chronicTotal / 4;

  if (chronic === 0) {
    return {
      ratio: 1.0,
      status: "OPTIMAL",
      message: "Baseline established. Body is fully adapted and ready to train.",
    };
  }

  const ratio = Math.round((acute / chronic) * 100) / 100;

  if (ratio < 0.8) {
    return {
      ratio,
      status: "UNDER_TRAINING",
      message: "Fatigue is low, but volume dropped. Time to scale up intensity to prevent detraining.",
    };
  }
  if (ratio <= 1.3) {
    return {
      ratio,
      status: "OPTIMAL",
      message: "Sweet spot achieved. Workload is perfectly balanced. Prime state to push for a new PR.",
    };
  }
  if (ratio <= 1.5) {
    return {
      ratio,
      status: "HIGH_FATIGUE",
      message: "Workload climbing fast. Fatigue accumulation is out-pacing recovery. Focus on deep rest cycles.",
    };
  }
  return {
    ratio,
    status: "DANGER_ZONE",
    message: "CRITICAL OVER-TRAINING. Workload spike detected. Deload immediately to protect against systemic breakdown.",
  };
}

export function fatigueColor(status: FatigueStatus): string {
  switch (status) {
    case "UNDER_TRAINING":
      return "#2196ff";
    case "OPTIMAL":
      return "#21d4a8";
    case "HIGH_FATIGUE":
      return "#ffc857";
    case "DANGER_ZONE":
      return "#ff2a51";
  }
}

export function fatigueLabel(status: FatigueStatus): string {
  switch (status) {
    case "UNDER_TRAINING":
      return "Under-Training";
    case "OPTIMAL":
      return "Optimal";
    case "HIGH_FATIGUE":
      return "High Fatigue";
    case "DANGER_ZONE":
      return "Danger Zone";
  }
}
