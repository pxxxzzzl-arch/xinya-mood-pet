import type { MoodRecord } from "../types";

export function toLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromLocalDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function shiftLocalDate(key: string, days: number): string {
  const date = fromLocalDateKey(key);
  date.setDate(date.getDate() + days);
  return toLocalDateKey(date);
}

function localDayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function getCompanionDay(createdAt: string, today = new Date()): number {
  const created = new Date(createdAt);
  if (!Number.isFinite(created.getTime())) return 1;
  return Math.max(1, Math.floor(localDayNumber(today) - localDayNumber(created)) + 1);
}

export function calculateStreak(records: MoodRecord[], today = toLocalDateKey()): number {
  const dates = new Set(records.map((record) => record.date));
  let cursor = dates.has(today) ? today : shiftLocalDate(today, -1);
  if (!dates.has(cursor)) return 0;

  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = shiftLocalDate(cursor, -1);
  }
  return streak;
}

export function getLevel(xp: number): number {
  if (xp >= 300) return 5;
  if (xp >= 140) return 4;
  if (xp >= 70) return 3;
  if (xp >= 30) return 2;
  return 1;
}

const LEVEL_BOUNDS = [0, 30, 70, 140, 300];

export function getLevelProgress(xp: number): {
  percent: number;
  current: number;
  needed: number | null;
} {
  const level = getLevel(xp);
  if (level === 5) return { percent: 100, current: xp, needed: null };
  const floor = LEVEL_BOUNDS[level - 1];
  const ceiling = LEVEL_BOUNDS[level];
  return {
    percent: Math.min(100, ((xp - floor) / (ceiling - floor)) * 100),
    current: xp - floor,
    needed: ceiling - floor,
  };
}

export function getPetStage(level: number): "baby" | "grown" | "final" {
  if (level >= 5) return "final";
  if (level >= 3) return "grown";
  return "baby";
}
