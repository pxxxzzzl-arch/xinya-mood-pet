import { getLevel } from "./date";
import type { AppData, Mood } from "../types";

interface RecordResult {
  data: AppData;
  isFirstToday: boolean;
  didLevelUp: boolean;
}

export function upsertMoodRecord(
  data: AppData,
  date: string,
  mood: Mood,
  note: string,
  timestamp = new Date().toISOString(),
): RecordResult {
  const existing = data.records.find((record) => record.date === date);
  const nextRecord = {
    date,
    mood,
    note,
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
  const records = existing
    ? data.records.map((record) => (record.date === date ? nextRecord : record))
    : [...data.records, nextRecord].sort((a, b) => a.date.localeCompare(b.date));
  const xp = data.pet.xp + (existing ? 0 : 10);

  return {
    data: { pet: { ...data.pet, xp }, records },
    isFirstToday: !existing,
    didLevelUp: getLevel(xp) > getLevel(data.pet.xp),
  };
}
