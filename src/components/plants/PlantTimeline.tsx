"use client";

import Image from "next/image";
import { Droplets, Sprout, Activity, Bug, Flower2 } from "lucide-react";
import { formatRelativeDate, formatDate } from "@/lib/utils";

type TimelineEvent = {
  id: string;
  type: "water" | "fertilize" | "growth" | "pest" | "repot";
  date: string;
  label: string;
  note?: string | null;
  photos?: string[];
  extra?: string;
};

const icons = {
  water:     { icon: Droplets, color: "text-blue-500",   bg: "bg-blue-50 dark:bg-blue-950" },
  fertilize: { icon: Sprout,   color: "text-green-500",  bg: "bg-green-50 dark:bg-green-950" },
  growth:    { icon: Activity, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950" },
  pest:      { icon: Bug,      color: "text-red-500",    bg: "bg-red-50 dark:bg-red-950" },
  repot:     { icon: Flower2,  color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950" },
};

export default function PlantTimeline({
  wateringLogs, fertilizingLogs, growthRecords, pestRecords, repottingLogs
}: {
  wateringLogs: Array<{ id: string; watered_at: string; soil_dryness: string | null; amount_ml: number | null; note: string | null }>;
  fertilizingLogs: Array<{ id: string; fertilized_at: string; fertilizer_type: string | null; amount: string | null; note: string | null }>;
  growthRecords: Array<{ id: string; recorded_at: string; height_cm: number | null; leaf_count: number | null; photo_urls: string[]; note: string | null }>;
  pestRecords: Array<{ id: string; observed_at: string; pest_type: string; severity: string; treatment: string | null; resolved_at: string | null }>;
  repottingLogs: Array<{ id: string; repotted_at: string; pot_size_cm: number | null; soil_mix: string | null; reason: string | null }>;
}) {
  const events: TimelineEvent[] = [
    ...wateringLogs.map(l => ({
      id: l.id, type: "water" as const, date: l.watered_at,
      label: `澆水${l.amount_ml ? `（${l.amount_ml} ml）` : ""}`,
      note: l.note, extra: l.soil_dryness ? `土壤：${{ dry: "乾燥", moist: "微濕", wet: "潮濕" }[l.soil_dryness as "dry" | "moist" | "wet"] ?? ""}` : undefined,
    })),
    ...fertilizingLogs.map(l => ({
      id: l.id, type: "fertilize" as const, date: l.fertilized_at,
      label: `施肥${l.fertilizer_type ? `（${l.fertilizer_type}）` : ""}`,
      note: l.note, extra: l.amount ?? undefined,
    })),
    ...growthRecords.map(l => ({
      id: l.id, type: "growth" as const, date: l.recorded_at,
      label: "生長記錄",
      note: l.note,
      extra: [l.height_cm && `高度 ${l.height_cm} cm`, l.leaf_count && `葉數 ${l.leaf_count} 片`].filter(Boolean).join("、"),
      photos: l.photo_urls,
    })),
    ...pestRecords.map(l => ({
      id: l.id, type: "pest" as const, date: l.observed_at,
      label: `病蟲害：${l.pest_type}`,
      note: l.treatment, extra: `嚴重程度：${{ low: "低", medium: "中", high: "高" }[l.severity] ?? l.severity}${l.resolved_at ? "（已解決）" : "（未解決）"}`,
    })),
    ...repottingLogs.map(l => ({
      id: l.id, type: "repot" as const, date: l.repotted_at,
      label: `換盆${l.pot_size_cm ? `（${l.pot_size_cm} cm）` : ""}`,
      note: l.reason, extra: l.soil_mix ?? undefined,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  if (!events.length) {
    return (
      <div className="text-center py-10 text-[var(--muted-foreground)]">
        <p className="text-sm">還沒有任何紀錄</p>
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-sm font-semibold text-[var(--foreground)] mb-4">照護時間軸</h2>
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-[var(--border)]" />
        <div className="space-y-4">
          {events.map((event) => {
            const { icon: Icon, color, bg } = icons[event.type];
            return (
              <div key={event.id} className="flex gap-4">
                <div className={`relative z-10 w-10 h-10 rounded-full ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-baseline gap-2">
                    <p className="font-medium text-sm text-[var(--foreground)]">{event.label}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{formatRelativeDate(event.date)}</p>
                  </div>
                  {event.extra && <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{event.extra}</p>}
                  {event.note && <p className="text-sm text-[var(--foreground)] mt-1 bg-[var(--secondary)] rounded-lg px-3 py-2">{event.note}</p>}
                  {event.photos && event.photos.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {event.photos.map((url, i) => (
                        <Image key={i} src={url} alt="生長照片" width={80} height={80} className="w-20 h-20 rounded-lg object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
