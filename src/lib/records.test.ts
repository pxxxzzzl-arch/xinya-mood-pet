import { describe, expect, it } from "vitest";
import type { AppData } from "../types";
import { upsertMoodRecord } from "./records";

const initialData: AppData = {
  pet: { name: "芽芽", xp: 20, createdAt: "2026-07-15T08:00:00.000Z", style: "leaf" },
  records: [],
};

describe("每日心情保存", () => {
  it("当天第一次记录增加 10 XP", () => {
    const result = upsertMoodRecord(initialData, "2026-07-18", "happy", "天气很好", "2026-07-18T08:00:00.000Z");
    expect(result.data.pet.xp).toBe(30);
    expect(result.isFirstToday).toBe(true);
    expect(result.didLevelUp).toBe(true);
  });

  it("修改同一天记录不重复增加 XP，并保留最初创建时间", () => {
    const first = upsertMoodRecord(initialData, "2026-07-18", "happy", "", "2026-07-18T08:00:00.000Z");
    const edited = upsertMoodRecord(first.data, "2026-07-18", "tired", "有点累", "2026-07-18T12:00:00.000Z");
    expect(edited.data.pet.xp).toBe(30);
    expect(edited.isFirstToday).toBe(false);
    expect(edited.didLevelUp).toBe(false);
    expect(edited.data.records).toHaveLength(1);
    expect(edited.data.records[0]).toMatchObject({
      mood: "tired",
      note: "有点累",
      createdAt: "2026-07-18T08:00:00.000Z",
      updatedAt: "2026-07-18T12:00:00.000Z",
    });
  });

  it("跨天记录正常增加经验，同一天反复修改始终只计算一次", () => {
    const dayOne = upsertMoodRecord(initialData, "2026-12-31", "calm", "", "2026-12-31T08:00:00.000Z");
    const editedOnce = upsertMoodRecord(dayOne.data, "2026-12-31", "sad", "修改一次", "2026-12-31T10:00:00.000Z");
    const editedTwice = upsertMoodRecord(editedOnce.data, "2026-12-31", "tired", "修改两次", "2026-12-31T12:00:00.000Z");
    const nextYear = upsertMoodRecord(editedTwice.data, "2027-01-01", "happy", "新年", "2027-01-01T08:00:00.000Z");

    expect(editedTwice.data.pet.xp).toBe(30);
    expect(nextYear.data.pet.xp).toBe(40);
    expect(nextYear.data.records).toHaveLength(2);
  });
});
