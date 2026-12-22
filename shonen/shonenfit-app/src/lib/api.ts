/**
 * SHONENFIT // Typed API adapter for the Flask backend.
 * Targets NEXT_PUBLIC_API_BASE_URL directly and attaches Supabase JWT Bearer tokens.
 */

import { getCharacter, type TrackKey } from "./characters";
import { FatigueStatus, Grade, Rank, RANKS, ROTATION_TRACKS, WORKOUT_COOLDOWN_MS } from "./progression";
import { getAccessToken, signOutSupabase } from "./supabase";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");

export type ApiUser = {
  id: string;
  username: string;
  age: number;
  weight: number;
  height: number;
  selectedUniverse: string;
  selectedCharacter: string | null;
  strategyGoal: "physique" | "train-like";
  medicalHistory: string;
  specialPreferences: string;
  totalExp: number;
  weeklyCount: number;
  currentStreak: number;
  activeCharacter: string | null;
  onboardingComplete: boolean;
  profileComplete: boolean;
  isNew: boolean;
  createdAt: string;
  lastLoggedIso: string | null;
  grade: Grade;
  logCount: number;
  journey: Journey | null;
};

export type Journey = {
  id: number;
  userId: string;
  universe: string;
  universeName: string;
  characterId: string;
  characterName: string;
  mode: "physique" | "train-like";
  modeLabel: string;
  completedWorkouts: number;
  currentDay: number;
  currentTrack: TrackKey;
  currentTrackName: string;
  availableTracks?: TrackKey[];
  lastActivityAt: string;
  image: string;
  isActive: boolean;
};

export type ProgressionResponse = {
  status: "ok";
  totalExp: number;
  grade: Grade;
  weeklyCount: number;
  currentStreak: number;
  floor: number;
  ceil: number; // Infinity for Special Grade
  expInTier: number;
  tierSpan: number;
  toNextRank: number;
  progressPct: number;
  ranks: Rank[];
  currentRankIndex: number;
};

export type FatigueResponse = {
  status: "ok";
  fatigueStatus: FatigueStatus;
  ratio: number;
  message: string;
  series: { day: string; acute: number; chronic: number }[];
  totalLogs: number;
  acuteVolume: number;
  chronicVolume: number;
  dataSource?: string;
};

export type WorkoutLogItem = {
  id: string;
  userId: string;
  characterKey: string;
  characterName: string;
  trackKey: string;
  mode: "physique" | "train-like";
  setsCompleted: number;
  exercisesCompleted: number;
  volume: number;
  expEarned: number;
  logDate: string;
  summary: string;
  fitCheckPhoto?: string;
};

const ONBOARDING_DONE_KEY = "shonenfit_onboarding_done_";

function isLocalOnboardingDone(userId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${ONBOARDING_DONE_KEY}${userId}`) === "true";
  } catch {
    return false;
  }
}

export function setLocalOnboardingDone(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${ONBOARDING_DONE_KEY}${userId}`, "true");
  } catch {
    // Ignore storage errors
  }
}

function normalizeUniverseForFlask(raw: string | undefined | null): string {
  const clean = String(raw || "jjk").toLowerCase().trim();
  if (clean === "demonslayer" || clean.includes("demon")) return "demon-slayer";
  if (clean.includes("hero") || clean === "mha") return "mha";
  return "jjk";
}

function normalizeMode(raw: unknown): "physique" | "train-like" {
  return String(raw || "").toLowerCase().includes("physique") ? "physique" : "train-like";
}

function normalizeTrackKey(raw: unknown): TrackKey {
  const clean = String(raw || "track_a").toLowerCase().trim();
  return (ROTATION_TRACKS as readonly string[]).includes(clean)
    ? (clean as TrackKey)
    : "track_a";
}

function mapJourney(raw: Record<string, unknown> | null | undefined): Journey | null {
  if (!raw || typeof raw !== "object") return null;
  const currentTrack = normalizeTrackKey(raw.current_track);
  const availableTracks = Array.isArray(raw.available_tracks)
    ? raw.available_tracks.map(normalizeTrackKey)
    : undefined;
  return {
    id: Number(raw.id || 0),
    userId: String(raw.user_id || ""),
    universe: String(raw.universe || "jjk"),
    universeName: String(raw.universe_name || "Jujutsu Kaisen"),
    characterId: String(raw.character_id || "toji"),
    characterName: String(raw.character_name || "Toji Fushiguro"),
    mode: normalizeMode(raw.mode),
    modeLabel: String(raw.mode_label || "Physique Like Them"),
    completedWorkouts: Number(raw.completed_workouts || 0),
    currentDay: Number(raw.current_day || 1),
    currentTrack,
    currentTrackName: String(raw.current_track_name || "Track A"),
    availableTracks,
    lastActivityAt: String(raw.last_activity_at || new Date().toISOString()),
    image: String(raw.image || "/images/toji.jpg"),
    isActive: Boolean(raw.is_active),
  };
}

async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getAccessToken();
  if (!token) {
    return new Response(
      JSON.stringify({ status: "error", message: "Not authenticated." }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: init.cache ?? "no-store",
  });
}

export async function fetchMe(): Promise<{ status: "ok"; user: ApiUser } | null> {
  const response = await authFetch("/api/profile");
  if (!response.ok) return null;

  const data = (await response.json()) as Record<string, unknown>;
  if (data.status !== "success") return null;

  const userId = String(data.user_id || "");
  const isNew = Boolean(data.is_new);
  const profile = (data.profile as Record<string, unknown> | null) || null;
  const age = Number(profile?.age || 0);
  const height = Number(profile?.height_cm || 0);
  const weight = Number(profile?.weight_kg || 0);
  const logCount = Number(data.completed_workouts_count || 0);
  const profileComplete = !isNew && age >= 13 && height > 0 && weight > 0;
  const onboardingComplete =
    profileComplete && (logCount > 0 || isLocalOnboardingDone(userId));
  const selectedCharacter = profile?.selected_character
    ? String(profile.selected_character)
    : null;

  return {
    status: "ok",
    user: {
      id: userId,
      username: String(profile?.username || "Recruit"),
      age,
      weight,
      height,
      selectedUniverse: String(profile?.selected_universe || "jjk"),
      selectedCharacter,
      strategyGoal: normalizeMode(profile?.training_strategy),
      medicalHistory: String(profile?.medical_history || ""),
      specialPreferences: String(profile?.special_preferences || ""),
      totalExp: Number(data.total_exp || 0),
      weeklyCount: Number(data.weekly_workout_count || 0),
      currentStreak: Number(data.current_streak || 0),
      activeCharacter: selectedCharacter,
      onboardingComplete,
      profileComplete,
      isNew,
      createdAt: String(profile?.created_at || new Date().toISOString()),
      lastLoggedIso: data.last_logged_at ? String(data.last_logged_at) : null,
      grade: (String(data.current_grade || "Grade 4") as Grade),
      logCount,
      journey: mapJourney(data.journey as Record<string, unknown> | null),
    },
  };
}

export async function saveProfileMetrics(input: {
  age: number;
  height: number;
  weight: number;
}): Promise<{ ok: true; userId: string } | { ok: false; message: string }> {
  const existing = await fetchMe();
  const prev = existing?.user;
  const character = prev?.selectedCharacter || "toji";
  const charMeta = getCharacter(character);

  const response = await authFetch("/api/profile", {
    method: "POST",
    body: JSON.stringify({
      username: prev?.username || undefined,
      selectedUniverse: normalizeUniverseForFlask(prev?.selectedUniverse || charMeta?.universe),
      selectedCharacter: character,
      strategyGoal: prev?.strategyGoal || "physique",
      age: Math.round(input.age),
      height: input.height,
      weight: input.weight,
      medicalHistory: prev?.medicalHistory || "",
      specialPreferences: prev?.specialPreferences || "",
    }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || data.status !== "success") {
    return { ok: false, message: String(data.message || "Your profile could not be saved.") };
  }
  const userId = prev?.id || String((data.journey as Record<string, unknown> | undefined)?.user_id || "");
  return { ok: true, userId };
}

export async function selectOnboardingCharacter(
  characterKey: string,
  mode: "physique" | "train-like" = "physique",
): Promise<{ ok: true; journey: Journey | null } | { ok: false; message: string }> {
  const charMeta = getCharacter(characterKey);
  const response = await authFetch("/api/journeys/start", {
    method: "POST",
    body: JSON.stringify({
      character: characterKey,
      universe: normalizeUniverseForFlask(charMeta?.universe),
      mode,
    }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || data.status !== "success") {
    return { ok: false, message: String(data.message || "Your character choice could not be saved.") };
  }
  return {
    ok: true,
    journey: mapJourney(data.journey as Record<string, unknown> | null),
  };
}

export type ParsedHealthProfile = {
  medicalHistory: string;
  injuries: string;
  goal: string;
  hasCompletedIntake: boolean;
};

export function parseHealthProfile(user: Pick<ApiUser, "medicalHistory" | "specialPreferences"> | null | undefined): ParsedHealthProfile {
  const rawMed = String(user?.medicalHistory || "").trim();
  const rawPrefs = String(user?.specialPreferences || "").trim();

  let medicalHistory = rawMed;
  let injuries = "";
  const injMarker = " | Injuries: ";
  const injIdx = rawMed.indexOf(injMarker);
  if (injIdx !== -1) {
    medicalHistory = rawMed.slice(0, injIdx).trim();
    injuries = rawMed.slice(injIdx + injMarker.length).trim();
  }

  let goal = "";
  if (rawPrefs.includes("Goal: ")) {
    const afterGoal = rawPrefs.split("Goal: ")[1] || "";
    goal = afterGoal.split(" | ")[0].trim();
  }

  const hasCompletedIntake = Boolean(rawMed || rawPrefs);
  return { medicalHistory, injuries, goal, hasCompletedIntake };
}

export async function saveTrainingProfile(input: {
  characterKey: string;
  medicalHistory: string;
  injuries: string;
  goal: string;
  trainingDays?: string;
  mode?: "physique" | "train-like";
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const existing = await fetchMe();
  const prev = existing?.user;
  const charMeta = getCharacter(input.characterKey);
  const combinedMedical = [input.medicalHistory.trim(), input.injuries.trim()]
    .filter(Boolean)
    .join(" | Injuries: ");
  const prefParts = [`Goal: ${input.goal}`];
  if (input.trainingDays?.trim()) {
    prefParts.push(`Schedule: ${input.trainingDays.trim()}`);
  }
  const combinedPrefs = prefParts.join(" | ");
  const mode = input.mode || (input.goal.toLowerCase().includes("strength") ? "train-like" : "physique");

  const response = await authFetch("/api/profile", {
    method: "POST",
    body: JSON.stringify({
      username: prev?.username || undefined,
      selectedUniverse: normalizeUniverseForFlask(charMeta?.universe),
      selectedCharacter: input.characterKey,
      strategyGoal: mode,
      age: prev?.age && prev.age >= 13 ? prev.age : 25,
      height: prev?.height && prev.height > 0 ? prev.height : 175,
      weight: prev?.weight && prev.weight > 0 ? prev.weight : 70,
      medicalHistory: combinedMedical,
      specialPreferences: combinedPrefs,
    }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || data.status !== "success") {
    return { ok: false, message: String(data.message || "Could not save your training profile.") };
  }
  return { ok: true };
}

export async function fetchProgression(): Promise<ProgressionResponse | null> {
  const response = await authFetch("/api/progression");
  if (!response.ok) return null;
  const data = (await response.json()) as Record<string, unknown>;
  if (data.status !== "success") return null;

  const ceilRaw = data.ceil;
  const tierSpanRaw = data.tier_span;
  const ranks = Array.isArray(data.ranks) ? (data.ranks as Rank[]) : RANKS;

  return {
    status: "ok",
    totalExp: Number(data.total_exp || 0),
    grade: String(data.current_grade || "Grade 4") as Grade,
    weeklyCount: Number(data.weekly_count || 0),
    currentStreak: Number(data.current_streak || 0),
    floor: Number(data.floor || 0),
    ceil: ceilRaw === null || ceilRaw === undefined ? Infinity : Number(ceilRaw),
    expInTier: Number(data.exp_in_tier || 0),
    tierSpan: tierSpanRaw === null || tierSpanRaw === undefined ? Infinity : Number(tierSpanRaw),
    toNextRank: Number(data.to_next_rank || 0),
    progressPct: Number(data.progress_pct || 0),
    ranks,
    currentRankIndex: Number(data.current_rank_index || 0),
  };
}

export async function fetchFatigue(): Promise<FatigueResponse | null> {
  const response = await authFetch("/api/fatigue");
  if (!response.ok) return null;
  const data = (await response.json()) as Record<string, unknown>;
  if (data.status !== "success") return null;

  return {
    status: "ok",
    fatigueStatus: String(data.fatigue_status || "OPTIMAL") as FatigueStatus,
    ratio: Number(data.ratio ?? 1.0),
    message: String(data.message || "Baseline established. Body is fully adapted and ready to train."),
    series: Array.isArray(data.series)
      ? (data.series as { day: string; acute: number; chronic: number }[])
      : [],
    totalLogs: Number(data.total_logs || 0),
    acuteVolume: Number(data.acute_volume || 0),
    chronicVolume: Number(data.chronic_volume || 0),
    dataSource: data.data_source ? String(data.data_source) : undefined,
  };
}

export async function fetchLogs(characterKey?: string): Promise<WorkoutLogItem[]> {
  const qs = characterKey ? `?character=${encodeURIComponent(characterKey)}` : "";
  const response = await authFetch(`/api/workout-history${qs}`);
  if (!response.ok) return [];
  const data = await response.json();
  if (!Array.isArray(data)) return [];

  return data.map((row: Record<string, unknown>) => {
    const setsCompleted = Number(row.sets_completed || 0);
    return {
      id: String(row.id ?? ""),
      userId: String(row.user_id ?? ""),
      characterKey: String(row.character_id ?? "toji"),
      characterName: String(row.character_name ?? row.character_id ?? "Toji"),
      trackKey: String(row.track_key ?? "session"),
      mode: normalizeMode(row.paradigm),
      setsCompleted,
      exercisesCompleted: setsCompleted,
      volume: Number(row.volume ?? 0),
      expEarned: Number(row.exp_earned ?? 250),
      logDate: String(row.timestamp ?? new Date().toISOString()),
      summary: String(row.summary ?? ""),
    };
  });
}

export async function fetchJourneys(): Promise<Journey[]> {
  const response = await authFetch("/api/journeys");
  if (!response.ok) return [];
  const data = (await response.json()) as Record<string, unknown>;
  if (data.status !== "success" || !Array.isArray(data.journeys)) return [];
  return data.journeys
    .map((j) => mapJourney(j as Record<string, unknown>))
    .filter((j): j is Journey => j !== null);
}

export async function resumeJourney(input: {
  journeyId?: number;
  character?: string;
  mode?: "physique" | "train-like";
  universe?: string;
}): Promise<{ ok: true; journey: Journey | null } | { ok: false; message: string }> {
  const response = await authFetch("/api/journeys/resume", {
    method: "POST",
    body: JSON.stringify({
      journey_id: input.journeyId,
      character: input.character,
      mode: input.mode,
      universe: input.universe ? normalizeUniverseForFlask(input.universe) : undefined,
    }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || data.status !== "success") {
    return { ok: false, message: String(data.message || "Could not resume journey.") };
  }
  return { ok: true, journey: mapJourney(data.journey as Record<string, unknown> | null) };
}

export async function completeWorkout(input: {
  character: string;
  track: string;
  mode: "physique" | "train-like";
  setsCompleted: number;
  previousGrade?: Grade;
  idempotencyKey?: string;
}): Promise<
  | {
      status: "ok";
      message: string;
      rankUpgraded: boolean;
      earnedExp: number;
      totalExp: number;
      currentGrade: Grade;
      newTrack: TrackKey;
      currentStreak: number;
      cooldownMs: number;
      lastLoggedIso: string;
      journey: Journey | null;
    }
  | {
      status: "locked";
      message: string;
      cooldownMs: number;
      totalExp: number;
      currentGrade: Grade;
    }
  | {
      status: "error";
      code: number;
      message: string;
    }
> {
  const idempotencyKey =
    input.idempotencyKey ||
    (typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const response = await authFetch("/api/complete-workout", {
    method: "POST",
    headers: {
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      character: input.character,
      track: input.track,
      paradigm: input.mode,
      sets_completed: Math.max(1, Math.round(input.setsCompleted)),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (data.status === "locked") {
    const remainingSec = Number(data.time_remaining_seconds || 0);
    return {
      status: "locked",
      message: String(data.message || "Training cooldown active."),
      cooldownMs: remainingSec > 0 ? remainingSec * 1000 : WORKOUT_COOLDOWN_MS,
      totalExp: Number(data.total_exp || 0),
      currentGrade: String(data.current_grade || input.previousGrade || "Grade 4") as Grade,
    };
  }

  if (!response.ok || data.status !== "success") {
    return {
      status: "error",
      code: response.status,
      message: String(data.message || "Log failed."),
    };
  }

  const nextGrade = String(data.current_grade || "Grade 4") as Grade;
  const rankUpgraded = Boolean(input.previousGrade && input.previousGrade !== nextGrade);
  const newTrack = normalizeTrackKey(data.new_track || data.track || "track_a");

  return {
    status: "ok",
    message: String(data.message || "Workout completed! Claimed +250 EXP."),
    rankUpgraded,
    earnedExp: Number(data.exp_earned ?? 250),
    totalExp: Number(data.total_exp ?? 0),
    currentGrade: nextGrade,
    newTrack,
    currentStreak: Number(data.current_streak ?? 0),
    cooldownMs: WORKOUT_COOLDOWN_MS,
    lastLoggedIso: new Date().toISOString(),
    journey: mapJourney(data.journey as Record<string, unknown> | null),
  };
}

export async function logout(): Promise<void> {
  try {
    await authFetch("/api/logout", { method: "POST" });
  } catch {
    // Ignore backend logout errors when clearing local Supabase session
  }
  await signOutSupabase();
}
