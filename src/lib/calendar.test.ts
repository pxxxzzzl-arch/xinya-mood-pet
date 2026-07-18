import { describe, expect, it } from "vitest";
import { buildCalendar, shiftCalendarMonth } from "./calendar";

describe("日历网格", () => {
  it("以周一为首列，并正确生成 2026 年 7 月", () => {
    const cells = buildCalendar(2026, 6);
    expect(cells.slice(0, 3)).toEqual([null, null, 1]);
    expect(cells.filter((day) => day !== null)).toHaveLength(31);
    expect(cells.length % 7).toBe(0);
  });

  it("正确处理闰年和非闰年二月", () => {
    expect(buildCalendar(2024, 1).filter(Boolean)).toHaveLength(29);
    expect(buildCalendar(2025, 1).filter(Boolean)).toHaveLength(28);
  });

  it("月份切换可以跨年", () => {
    expect(shiftCalendarMonth(2025, 11, 1)).toEqual({ year: 2026, month: 0 });
    expect(shiftCalendarMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });
});
