import { afterEach, describe, expect, it, vi } from "vitest";
import type { AppData } from "../types";
import { loadAppData, parseAppData, saveAppData } from "./storage";

const validData: AppData = {
  pet: { name: "芽芽", xp: 20, createdAt: "2026-07-01T08:00:00.000Z", style: "leaf" },
  records: [
    {
      date: "2026-07-18",
      mood: "calm",
      note: "慢慢来",
      createdAt: "2026-07-18T08:00:00.000Z",
      updatedAt: "2026-07-18T08:00:00.000Z",
    },
  ],
};

describe("本地数据恢复", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("损坏或缺失的数据不会抛出错误", () => {
    expect(parseAppData(null)).toBeNull();
    expect(parseAppData("{bad json")).toBeNull();
    expect(parseAppData(JSON.stringify({ records: [] }))).toBeNull();
  });

  it("序列化再读取时保留完整数据", () => {
    expect(parseAppData(JSON.stringify(validData))).toEqual(validData);
  });

  it("旧版存档或未知外观会安全迁移为青芽", () => {
    const { style: _style, ...legacyPet } = validData.pet;
    expect(parseAppData(JSON.stringify({ ...validData, pet: legacyPet }))?.pet.style).toBe("leaf");
    expect(parseAppData(JSON.stringify({ ...validData, pet: { ...legacyPet, style: "unknown" } }))?.pet.style).toBe("leaf");
  });

  it("过滤损坏记录和不存在的日期", () => {
    const damaged = {
      ...validData,
      records: [
        ...validData.records,
        { ...validData.records[0], date: "2026-02-30" },
        { ...validData.records[0], date: "2026-07-19", mood: "angry" },
        null,
      ],
    };
    expect(parseAppData(JSON.stringify(damaged))?.records).toEqual(validData.records);
  });

  it("重复日期保留更新时间较新的记录", () => {
    const duplicate = {
      ...validData,
      records: [
        { ...validData.records[0], mood: "sad", updatedAt: "2026-07-18T12:00:00.000Z" },
        validData.records[0],
      ],
    };
    expect(parseAppData(JSON.stringify(duplicate))?.records[0].mood).toBe("sad");
  });

  it("浏览器存储读取异常时安全回退", () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => { throw new Error("storage blocked"); } },
    });
    expect(loadAppData()).toBeNull();
  });

  it("浏览器存储写入异常时返回失败而不抛错", () => {
    vi.stubGlobal("window", {
      localStorage: { setItem: () => { throw new Error("quota exceeded"); } },
    });
    expect(saveAppData(validData)).toBe(false);
  });
});
