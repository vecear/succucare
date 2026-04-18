"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Droplets, Sprout, Plus, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { cn, formatRelativeDate } from "@/lib/utils";
import { isWateringDue, isWateringOverdue, daysUntilWatering, suggestDeferDays } from "@/lib/watering-engine";
import { createClient } from "@/lib/supabase/client";

type PlantRow = {
  id: string;
  nickname: string;
  photo_url: string | null;
  watering_interval_days: number;
  current_watering_offset_days: number;
  status: string;
  location: { name: string; environment: string } | null;
  watering_logs: { watered_at: string; soil_dryness: string | null }[];
};

function getLastLog(logs: PlantRow["watering_logs"]) {
  if (!logs.length) return null;
  return [...logs].sort((a, b) => b.watered_at.localeCompare(a.watered_at))[0] as { watered_at: string; soil_dryness: "dry" | "moist" | "wet" | null };
}

export default function TodayDashboard({ plants, householdId }: { plants: PlantRow[]; householdId: string }) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const supabase = createClient();

  const { overdue, dueToday, upcoming, upToDate } = useMemo(() => {
    const groups = { overdue: [] as PlantRow[], dueToday: [] as PlantRow[], upcoming: [] as PlantRow[], upToDate: [] as PlantRow[] };
    for (const p of plants) {
      const last = getLastLog(p.watering_logs);
      if (completedIds.has(p.id)) { groups.upToDate.push(p); continue; }
      if (isWateringOverdue(p, last)) groups.overdue.push(p);
      else if (isWateringDue(p, last)) groups.dueToday.push(p);
      else {
        const days = daysUntilWatering(p, last);
        if (days <= 2) groups.upcoming.push(p);
        else groups.upToDate.push(p);
      }
    }
    return groups;
  }, [plants, completedIds]);

  async function handleWater(plant: PlantRow) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("watering_logs").insert({
      plant_id: plant.id, by_user_id: user.id,
      watered_at: new Date().toISOString(), soil_dryness: "dry",
    });
    await supabase.from("plants").update({ current_watering_offset_days: 0 }).eq("id", plant.id);
    setCompletedIds(prev => new Set([...prev, plant.id]));
  }

  async function handleDefer(plant: PlantRow, days: number) {
    const newOffset = plant.current_watering_offset_days + days;
    await supabase.from("plants").update({ current_watering_offset_days: newOffset }).eq("id", plant.id);
    window.location.reload();
  }

  const todayStr = new Date().toLocaleDateString("zh-TW", { month: "long", day: "numeric", weekday: "long" });

  return (
    <div className="p-4 md:p-8 max-w-4xl pb-20 md:pb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">今日任務</h1>
          <p className="text-[var(--muted-foreground)] text-sm">{todayStr}</p>
        </div>
        <Link href="/plants/new" className="flex items-center gap-1.5 px-3 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> 新增植物
        </Link>
      </div>

      {plants.length === 0 && (
        <div className="text-center py-20 text-[var(--muted-foreground)]">
          <Sprout className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>還沒有植物，快去新增第一盆！</p>
        </div>
      )}

      {overdue.length > 0 && (
        <TaskSection title="需要立即澆水" icon={<AlertTriangle className="w-4 h-4 text-red-500" />} plants={overdue} onWater={handleWater} onDefer={handleDefer} variant="overdue" />
      )}
      {dueToday.length > 0 && (
        <TaskSection title="今天要澆水" icon={<Droplets className="w-4 h-4 text-[var(--primary)]" />} plants={dueToday} onWater={handleWater} onDefer={handleDefer} variant="due" />
      )}
      {upcoming.length > 0 && (
        <TaskSection title="即將到期（2 天內）" icon={<Clock className="w-4 h-4 text-yellow-500" />} plants={upcoming} onWater={handleWater} onDefer={handleDefer} variant="upcoming" />
      )}
      {upToDate.length > 0 && (
        <TaskSection title="狀態良好" icon={<CheckCircle className="w-4 h-4 text-[var(--primary)]" />} plants={upToDate} onWater={handleWater} onDefer={handleDefer} variant="good" />
      )}
    </div>
  );
}

function TaskSection({ title, icon, plants, onWater, onDefer, variant }: {
  title: string; icon: React.ReactNode; plants: PlantRow[];
  onWater: (p: PlantRow) => void; onDefer: (p: PlantRow, days: number) => void;
  variant: "overdue" | "due" | "upcoming" | "good";
}) {
  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h2 className="text-sm font-semibold text-[var(--foreground)]">{title}</h2>
        <span className="ml-auto text-xs text-[var(--muted-foreground)]">{plants.length} 盆</span>
      </div>
      <div className="space-y-2">
        {plants.map((plant) => {
          const last = getLastLog(plant.watering_logs);
          const days = daysUntilWatering(plant, last);
          const suggestDays = last ? suggestDeferDays(last.soil_dryness as "dry" | "moist" | "wet" | null) : 0;

          return (
            <div
              key={plant.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border bg-[var(--card)]",
                variant === "overdue" ? "border-red-200 dark:border-red-900" :
                variant === "due" ? "border-[var(--ring)]" :
                "border-[var(--border)]"
              )}
            >
              <Link href={`/plants/${plant.id}`} className="shrink-0">
                {plant.photo_url ? (
                  <Image src={plant.photo_url} alt={plant.nickname} width={48} height={48} className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-[var(--secondary)] flex items-center justify-center text-2xl">🌱</div>
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <Link href={`/plants/${plant.id}`}>
                  <p className="font-medium text-sm text-[var(--foreground)] truncate">{plant.nickname}</p>
                </Link>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {last ? `上次澆水：${formatRelativeDate(last.watered_at)}` : "尚未澆水紀錄"}
                  {days < 0 ? `（逾期 ${-days} 天）` : days === 0 ? "（今天）" : `（${days} 天後）`}
                </p>
              </div>

              {variant !== "good" && (
                <div className="flex gap-1.5 shrink-0">
                  {suggestDays > 0 && (
                    <button
                      onClick={() => onDefer(plant, suggestDays)}
                      className="px-2 py-1 text-xs rounded-md bg-[var(--secondary)] text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                    >
                      延後 {suggestDays} 天
                    </button>
                  )}
                  <button
                    onClick={() => onWater(plant)}
                    className="px-3 py-1 text-xs rounded-md bg-[var(--primary)] text-white hover:opacity-90 transition-opacity flex items-center gap-1"
                  >
                    <Droplets className="w-3 h-3" /> 澆水
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
