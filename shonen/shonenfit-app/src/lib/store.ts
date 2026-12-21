/**
 * SHONENFIT // In-memory data store (demo-grade, no DB needed)
 * Stores users, sessions, and workout logs in process memory.
 * Reset on server restart — fine for a UI showcase.
 */

import { randomUUID } from "node:crypto";
import { Grade, rankFromExp } from "./progression";

export type User = {
  id: string;
  username: string;
  googleEmail: string | null;
  age: number;
  weight: number;
  height: number;
  totalExp: number;
  weeklyCount: number;
  currentStreak: number;
  activeCharacter: string | null;
  onboardingComplete: boolean;
  trainingProfiles: Record<string, TrainingProfile>;
  createdAt: string;
  lastLoggedIso: string | null;
};

export type TrainingProfile = {
  characterKey: string;
  medicalHistory: string;
  injuries: string;
  goal: string;
  trainingDays: string;
  updatedAt: string;
};

export type WorkoutLog = {
  id: string;
  userId: string;
  characterKey: string;
  trackKey: string;
  mode: "physique" | "train-like";
  exercisesCompleted: number;
  volume: number; // reps * weight
  expEarned: number;
  logDate: string;
  fitCheckPhoto?: string;
};

export type Session = {
  token: string;
  userId: string;
  createdAt: number;
};

const users = new Map<string, User>();
const sessions = new Map<string, Session>();
const logs = new Map<string, WorkoutLog[]>();

function createSeedUser(input: {
  username: string;
  age: number;
  weight: number;
  height: number;
}): { ok: true; user: User } | { ok: false; message: string } {
  const username = input.username.trim().toLowerCase();
  if (username.length < 3) {
    return { ok: false, message: "Callsign must be at least 3 characters." };
  }
  if (users.has(username)) {
    return { ok: false, message: "This callsign is already claimed by another warrior." };
  }
  const user: User = {
    id: randomUUID(),
    username,
    googleEmail: null,
    age: input.age,
    weight: input.weight,
    height: input.height,
    totalExp: 0,
    weeklyCount: 0,
    currentStreak: 0,
    activeCharacter: null,
    onboardingComplete: true,
    trainingProfiles: {},
    createdAt: new Date().toISOString(),
    lastLoggedIso: null,
  };
  users.set(username, user);
  logs.set(user.id, []);
  return { ok: true, user };
}

export function findOrCreateGoogleUser(email: string, displayName: string | null): User {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = [...users.values()].find((user) => user.googleEmail === normalizedEmail);
  if (existingUser) return existingUser;

  const baseUsername = (displayName || normalizedEmail.split("@")[0] || "warrior")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 18);
  const usernameBase = baseUsername.length >= 3 ? baseUsername : "warrior";
  let username = `${usernameBase}-${randomUUID().slice(0, 6)}`;
  while (users.has(username)) {
    username = `${usernameBase}-${randomUUID().slice(0, 6)}`;
  }
  const user: User = {
    id: randomUUID(),
    username,
    googleEmail: normalizedEmail,
    age: 0,
    weight: 0,
    height: 0,
    totalExp: 0,
    weeklyCount: 0,
    currentStreak: 0,
    activeCharacter: null,
    onboardingComplete: false,
    trainingProfiles: {},
    createdAt: new Date().toISOString(),
    lastLoggedIso: null,
  };
  users.set(username, user);
  logs.set(user.id, []);
  return user;
}

export function isProfileComplete(user: User): boolean {
  return user.age >= 13 && user.weight > 0 && user.height > 0;
}

export function createSession(userId: string): string {
  const token = randomUUID();
  sessions.set(token, { token, userId, createdAt: Date.now() });
  return token;
}

export function getSessionUser(token: string | undefined | null): User | null {
  if (!token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  // sessions expire after 30 days
  if (Date.now() - s.createdAt > 30 * 24 * 60 * 60 * 1000) {
    sessions.delete(token);
    return null;
  }
  for (const u of users.values()) {
    if (u.id === s.userId) return u;
  }
  return null;
}

export function destroySession(token: string | undefined | null): void {
  if (!token) return;
  sessions.delete(token);
}

export function getUserById(id: string): User | null {
  for (const u of users.values()) {
    if (u.id === id) return u;
  }
  return null;
}

export function updateUser(id: string, patch: Partial<User>): User | null {
  const u = getUserById(id);
  if (!u) return null;
  Object.assign(u, patch);
  // Keep grade in sync with EXP — but we don't store grade, derived on read.
  return u;
}

export function appendLog(entry: Omit<WorkoutLog, "id">): WorkoutLog {
  const full: WorkoutLog = { ...entry, id: randomUUID() };
  const list = logs.get(entry.userId) ?? [];
  list.push(full);
  logs.set(entry.userId, list);
  return full;
}

export function getLogs(userId: string): WorkoutLog[] {
  return logs.get(userId) ?? [];
}

export function userGrade(u: User): Grade {
  return rankFromExp(u.totalExp);
}

/** Token helpers — cookie name + extraction */
export const SESSION_COOKIE = "shonenfit_token";
export const SESSION_HEADER = "x-shonenfit-token";

export function getTokenFromRequest(req: Request): string | null {
  // Try cookie first, then header
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  if (match) return match[1];
  return req.headers.get(SESSION_HEADER) ?? null;
}

/** Seed a demo account so the dashboard isn't empty on first visit. */
export function ensureDemoSeed(): void {
  if (users.has("toji")) return;
  const res = createSeedUser({
    username: "toji",
    age: 27,
    weight: 78,
    height: 180,
  });
  if (!res.ok) return;
  const u = res.user;
  // give them some history
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const sampleLogs: Array<{ characterKey: string; trackKey: string; daysAgo: number; volume: number; mode: "physique" | "train-like" }> = [
    { characterKey: "toji", trackKey: "track_a", daysAgo: 1, volume: 4200, mode: "train-like" },
    { characterKey: "toji", trackKey: "track_b", daysAgo: 3, volume: 3800, mode: "train-like" },
    { characterKey: "toji", trackKey: "track_c", daysAgo: 5, volume: 5100, mode: "physique" },
    { characterKey: "itadori", trackKey: "track_a", daysAgo: 8, volume: 4400, mode: "train-like" },
    { characterKey: "itadori", trackKey: "track_e", daysAgo: 11, volume: 3200, mode: "physique" },
    { characterKey: "tanjiro", trackKey: "track_c", daysAgo: 14, volume: 4900, mode: "train-like" },
    { characterKey: "tanjiro", trackKey: "track_d", daysAgo: 17, volume: 3600, mode: "physique" },
    { characterKey: "toji", trackKey: "track_d", daysAgo: 21, volume: 5300, mode: "train-like" },
    { characterKey: "deku", trackKey: "track_a", daysAgo: 25, volume: 6100, mode: "physique" },
    { characterKey: "deku", trackKey: "track_b", daysAgo: 28, volume: 4700, mode: "train-like" },
  ];
  for (const s of sampleLogs) {
    appendLog({
      userId: u.id,
      characterKey: s.characterKey,
      trackKey: s.trackKey,
      mode: s.mode,
      exercisesCompleted: 5,
      volume: s.volume,
      expEarned: 200,
      logDate: new Date(now - s.daysAgo * day).toISOString(),
    });
  }
  // bump their exp
  updateUser(u.id, {
    totalExp: 1850,
    weeklyCount: 3,
    currentStreak: 4,
    activeCharacter: "toji",
    lastLoggedIso: new Date(now - 1 * day).toISOString(),
  });
}

// Seed the demo account whenever this module is first imported by an API route.
ensureDemoSeed();
