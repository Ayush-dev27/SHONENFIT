/**
 * SHONENFIT // Rank Hierarchy & Progression Constants
 * Aligned with the authoritative Flask backend (app.py):
 * - Flat +250 EXP per completed workout
 * - 24-hour rolling cooldown
 * - Thresholds: Grade 3 (1,000), Grade 2 (2,500), Grade 1 (5,000), Special Grade (10,000)
 */

export type Grade =
  | "Grade 4"
  | "Grade 3"
  | "Grade 2"
  | "Grade 1"
  | "Special Grade";

export type Rank = {
  badge: string;
  tag: string;
  name: string;
  floor?: number;
  ceil?: number | null;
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
    floor: 0,
    ceil: 1000,
    desc: "Foundation arc — joint integrity, breath mechanics, base conditioning. 0 — 1,000 EXP.",
    exp: "0 — 1,000",
    drills: "4 sessions",
    time: "~1w",
    pct: "20%",
    w: "20%",
    special: false,
  },
  {
    badge: "G3",
    tag: "Grade 3",
    name: "Field Sorcerer",
    floor: 1000,
    ceil: 2500,
    desc: "Hypertrophy chains, maximal intent sets, cursed-grip protocols. 1,000 — 2,500 EXP.",
    exp: "1,000 — 2,500",
    drills: "6 sessions",
    time: "~2w",
    pct: "40%",
    w: "40%",
    special: false,
  },
  {
    badge: "G2",
    tag: "Grade 2",
    name: "Second-Grade Sorcerer",
    floor: 2500,
    ceil: 5000,
    desc: "Heavy compound loading, weaponized conditioning, rotational power. 2,500 — 5,000 EXP.",
    exp: "2,500 — 5,000",
    drills: "10 sessions",
    time: "~3w",
    pct: "60%",
    w: "60%",
    special: false,
  },
  {
    badge: "G1",
    tag: "Grade 1",
    name: "First-Grade Sorcerer",
    floor: 5000,
    ceil: 10000,
    desc: "Peak strength, reactive neuro training, full compensation mechanics. 5,000 — 10,000 EXP.",
    exp: "5,000 — 10,000",
    drills: "20 sessions",
    time: "~6w",
    pct: "80%",
    w: "80%",
    special: false,
  },
  {
    badge: "SG",
    tag: "Special Grade",
    name: "Special Grade Sorcerer",
    floor: 10000,
    ceil: null,
    desc: "Mythic-tier conditioning at the apex of the hierarchy. 10,000+ EXP.",
    exp: "10,000+",
    drills: "40+ sessions",
    time: "~10w+",
    pct: "100%",
    w: "100%",
    special: true,
  },
];

export const EXP_PER_WORKOUT = 250;
export const EXP_TARGETS: Record<Grade, number> = {
  "Grade 4": 1000,
  "Grade 3": 2500,
  "Grade 2": 5000,
  "Grade 1": 10000,
  "Special Grade": Infinity,
};

export const WORKOUT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const ROTATION_TRACKS = [
  "track_a",
  "track_b",
  "track_c",
  "track_d",
  "track_e",
  "track_f",
  "recovery",
] as const;

export function rankFromExp(exp: number): Grade {
  if (exp >= EXP_TARGETS["Grade 1"]) return "Special Grade";
  if (exp >= EXP_TARGETS["Grade 2"]) return "Grade 1";
  if (exp >= EXP_TARGETS["Grade 3"]) return "Grade 2";
  if (exp >= EXP_TARGETS["Grade 4"]) return "Grade 3";
  return "Grade 4";
}

export function nextRankExp(grade: Grade): number {
  return EXP_TARGETS[grade];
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
    case "Special Grade":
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
 * Local preview helper mirroring Flask's authoritative workout completion rules.
 * Production writes always go through Flask POST /api/complete-workout.
 */
export function processWorkoutLog(input: {
  currentExp: number;
  currentGrade: Grade;
  lastLoggedIso: string | null;
  weeklyCount: number;
  currentStreak: number;
}) {
  const { currentExp, currentGrade, lastLoggedIso, weeklyCount } = input;
  const now = new Date();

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

  const earnedExp = EXP_PER_WORKOUT;
  const finalExp = currentExp + earnedExp;
  const newGrade = rankFromExp(finalExp);
  const rankUpgraded = newGrade !== currentGrade;

  return {
    status: "success" as const,
    message: `Workout completed! Claimed +${earnedExp} EXP.`,
    totalExp: finalExp,
    currentGrade: newGrade,
    weeklyCount: weeklyCount + 1,
    rankUpgraded,
    earnedExp,
    bonusAmount: 0,
    triggeredBonus: false,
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
