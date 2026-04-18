import { describe, it, expect } from "vitest";
import {
  nextWateringDate, isWateringDue, isWateringOverdue,
  suggestDeferDays, deferWatering, resetWateringOffset, daysUntilWatering
} from "./watering-engine";

const makePlant = (interval: number, offset = 0) => ({
  watering_interval_days: interval,
  current_watering_offset_days: offset,
});

const makeLog = (daysAgo: number, dryness: "dry" | "moist" | "wet" | null = null) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return { watered_at: d.toISOString(), soil_dryness: dryness };
};

describe("nextWateringDate", () => {
  it("7 天週期、3 天前澆水 → 4 天後", () => {
    const next = nextWateringDate(makePlant(7), makeLog(3));
    const days = daysUntilWatering(makePlant(7), makeLog(3));
    expect(days).toBe(4);
  });

  it("有 offset 時加上 offset", () => {
    const days = daysUntilWatering(makePlant(7, 2), makeLog(3));
    expect(days).toBe(6);
  });

  it("沒有上次記錄時從今天起算", () => {
    const days = daysUntilWatering(makePlant(7), null);
    expect(days).toBe(7);
  });
});

describe("isWateringDue / isWateringOverdue", () => {
  it("週期 7 天、7 天前澆水 → due", () => {
    expect(isWateringDue(makePlant(7), makeLog(7))).toBe(true);
  });

  it("週期 7 天、8 天前澆水 → overdue", () => {
    expect(isWateringOverdue(makePlant(7), makeLog(8))).toBe(true);
  });

  it("週期 7 天、6 天前澆水 → 未到期", () => {
    expect(isWateringDue(makePlant(7), makeLog(6))).toBe(false);
    expect(isWateringOverdue(makePlant(7), makeLog(6))).toBe(false);
  });
});

describe("suggestDeferDays", () => {
  it("wet → 3", () => expect(suggestDeferDays("wet")).toBe(3));
  it("moist → 1", () => expect(suggestDeferDays("moist")).toBe(1));
  it("dry → 0", () => expect(suggestDeferDays("dry")).toBe(0));
  it("null → 0", () => expect(suggestDeferDays(null)).toBe(0));
});

describe("deferWatering / resetWateringOffset", () => {
  it("deferWatering 累加 offset", () => {
    expect(deferWatering(2, 3)).toBe(5);
  });

  it("resetWateringOffset 歸零", () => {
    expect(resetWateringOffset()).toBe(0);
  });
});
