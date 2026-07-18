import type { AppData, Mood, MoodRecord, PetData, PetStyle } from "../types";

const STORAGE_KEY = "xinya.app-data.v1";
const VALID_MOODS = new Set<Mood>(["happy", "calm", "normal", "sad", "tired"]);
const VALID_PET_STYLES = new Set<PetStyle>(["leaf", "berry", "moon"]);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isValidDateKey = (value: string): boolean => {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    year >= 1000 &&
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
};

type StoredPet = Omit<PetData, "style"> & { style?: unknown };

const isPet = (value: unknown): value is StoredPet => {
  if (!isObject(value)) return false;
  return (
    typeof value.name === "string" &&
    Array.from(value.name.trim()).length >= 1 &&
    Array.from(value.name.trim()).length <= 10 &&
    typeof value.xp === "number" &&
    Number.isFinite(value.xp) &&
    Number.isInteger(value.xp) &&
    value.xp >= 0 &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt))
  );
};

const isRecord = (value: unknown): value is MoodRecord => {
  if (!isObject(value)) return false;
  return (
    typeof value.date === "string" &&
    isValidDateKey(value.date) &&
    typeof value.mood === "string" &&
    VALID_MOODS.has(value.mood as Mood) &&
    typeof value.note === "string" &&
    Array.from(value.note).length <= 100 &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt))
  );
};

export function parseAppData(raw: string | null): AppData | null {
  try {
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || !isPet(parsed.pet) || !Array.isArray(parsed.records)) {
      return null;
    }

    const records = parsed.records.filter(isRecord);
    const deduplicated = Array.from(records.reduce<Map<string, MoodRecord>>((result, record) => {
      const current = result.get(record.date);
      if (!current || Date.parse(record.updatedAt) >= Date.parse(current.updatedAt)) {
        result.set(record.date, record);
      }
      return result;
    }, new Map()).values()).sort((a, b) => a.date.localeCompare(b.date));

    return {
      pet: {
        name: parsed.pet.name.trim(),
        xp: parsed.pet.xp,
        createdAt: parsed.pet.createdAt,
        style: typeof parsed.pet.style === "string" && VALID_PET_STYLES.has(parsed.pet.style as PetStyle)
          ? parsed.pet.style as PetStyle
          : "leaf",
      },
      records: deduplicated,
    };
  } catch {
    return null;
  }
}

export function loadAppData(): AppData | null {
  try {
    return parseAppData(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveAppData(data: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
