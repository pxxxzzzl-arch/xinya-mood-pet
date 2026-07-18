import { describe, expect, it } from "vitest";
import type { MoodRecord } from "../types";
import { calculateStreak, getCompanionDay, getLevel, getLevelProgress, shiftLocalDate, toLocalDateKey } from "./date";

const makeRecord = (date: string): MoodRecord => ({
  date,
  mood: "calm",
  note: "",
  createdAt: `${date}T08:00:00.000Z`,
  updatedAt: `${date}T08:00:00.000Z`,
});

describe("成长规则", () => {
  it.each([
    [0, 1],
    [29, 1],
    [30, 2],
    [69, 2],
    [70, 3],
    [139, 3],
    [140, 4],
    [299, 4],
    [300, 5],
  ])("%i XP 对应 %i 级", (xp, level) => {
    expect(getLevel(xp)).toBe(level);
  });

  it("在满级时保持完整进度", () => {
    expect(getLevelProgress(320)).toEqual({ percent: 100, current: 320, needed: null });
  });

  it.each([
    [0, 0],
    [29, 96.67],
    [30, 0],
    [69, 97.5],
    [70, 0],
    [139, 98.57],
    [140, 0],
    [299, 99.38],
  ])("%i XP 的等级内进度正确", (xp, percent) => {
    expect(getLevelProgress(xp).percent).toBeCloseTo(percent, 2);
  });
});

describe("连续记录", () => {
  const today = "2026-07-18";

  it("第一次记录为 1 天", () => {
    expect(calculateStreak([makeRecord(today)], today)).toBe(1);
  });

  it("连续日期会累加", () => {
    expect(
      calculateStreak(
        [makeRecord("2026-07-16"), makeRecord("2026-07-17"), makeRecord(today)],
        today,
      ),
    ).toBe(3);
  });

  it("断一天后从 1 开始", () => {
    expect(calculateStreak([makeRecord("2026-07-15"), makeRecord(today)], today)).toBe(1);
  });

  it("当天尚未记录时保留截至昨天的连续天数", () => {
    expect(
      calculateStreak([makeRecord("2026-07-16"), makeRecord("2026-07-17")], today),
    ).toBe(2);
  });

  it("连续记录可以跨月和跨年", () => {
    expect(calculateStreak([
      makeRecord("2025-12-30"),
      makeRecord("2025-12-31"),
      makeRecord("2026-01-01"),
    ], "2026-01-01")).toBe(3);
  });

  it("昨天断签时当前连续天数归零", () => {
    expect(calculateStreak([makeRecord("2026-07-16")], today)).toBe(0);
  });
});

describe("本地日期", () => {
  it("按本地年月日生成键", () => {
    expect(toLocalDateKey(new Date(2026, 0, 2, 23, 59))).toBe("2026-01-02");
  });

  it("本地日期位移可以正确跨月、闰日和跨年", () => {
    expect(shiftLocalDate("2024-02-28", 1)).toBe("2024-02-29");
    expect(shiftLocalDate("2024-02-29", 1)).toBe("2024-03-01");
    expect(shiftLocalDate("2025-12-31", 1)).toBe("2026-01-01");
  });

  it("陪伴天数按本地日历日计算", () => {
    const created = new Date(2026, 6, 17, 23, 55).toISOString();
    expect(getCompanionDay(created, new Date(2026, 6, 18, 0, 5))).toBe(2);
  });
});
