import type { Tables } from "@/types/database";

type Plant = Pick<Tables<"plants">, "watering_interval_days" | "current_watering_offset_days">;
type WateringLog = Pick<Tables<"watering_logs">, "watered_at" | "soil_dryness">;

/** 計算下次澆水日期 */
export function nextWateringDate(plant: Plant, lastLog: WateringLog | null): Date {
  const base = lastLog ? new Date(lastLog.watered_at) : new Date();
  const totalDays = plant.watering_interval_days + plant.current_watering_offset_days;
  const next = new Date(base);
  next.setDate(next.getDate() + totalDays);
  return next;
}

/** 判斷是否到期（包含今天） */
export function isWateringDue(plant: Plant, lastLog: WateringLog | null, today = new Date()): boolean {
  const next = nextWateringDate(plant, lastLog);
  return stripTime(next) <= stripTime(today);
}

/** 判斷是否逾期（昨天或更早） */
export function isWateringOverdue(plant: Plant, lastLog: WateringLog | null, today = new Date()): boolean {
  const next = nextWateringDate(plant, lastLog);
  return stripTime(next) < stripTime(today);
}

/** 根據土壤濕度建議延後天數 */
export function suggestDeferDays(soilDryness: WateringLog["soil_dryness"]): number {
  switch (soilDryness) {
    case "wet":   return 3;
    case "moist": return 1;
    case "dry":   return 0;
    default:      return 0;
  }
}

/** 延後澆水週期，回傳新的 offset */
export function deferWatering(currentOffset: number, days: number): number {
  return currentOffset + days;
}

/** 澆水後重置 offset */
export function resetWateringOffset(): number {
  return 0;
}

/** 距離下次澆水的天數（負數表示逾期） */
export function daysUntilWatering(plant: Plant, lastLog: WateringLog | null, today = new Date()): number {
  const next = nextWateringDate(plant, lastLog);
  const diff = stripTime(next).getTime() - stripTime(today).getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
