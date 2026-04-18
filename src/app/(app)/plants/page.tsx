import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Plus, Leaf } from "lucide-react";
import { daysUntilWatering } from "@/lib/watering-engine";
import { cn } from "@/lib/utils";
import type { MembershipRow, PlantCard, WateringLogRow } from "@/types/queries";

export default async function PlantsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membershipRaw } = await supabase
    .from("household_members")
    .select("household_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .single();

  const membership = membershipRaw as MembershipRow | null;
  if (!membership) redirect("/");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: plantsRaw } = await (supabase as any)
    .from("plants")
    .select(`
      id, nickname, photo_url, status, watering_interval_days, current_watering_offset_days,
      location:locations(name, environment),
      watering_logs(id, watered_at, amount_ml, soil_dryness, note, by_user_id, plant_id)
    `)
    .eq("household_id", membership.household_id)
    .order("created_at");

  const plants = (plantsRaw ?? []) as PlantCard[];

  return (
    <div className="p-4 md:p-8 max-w-5xl pb-20 md:pb-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[var(--foreground)]">我的植物</h1>
        <Link
          href="/plants/new"
          className="flex items-center gap-1.5 px-3 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> 新增植物
        </Link>
      </div>

      {!plants.length ? (
        <div className="text-center py-20 text-[var(--muted-foreground)]">
          <Leaf className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>還沒有植物</p>
          <Link href="/plants/new" className="mt-4 inline-block text-[var(--primary)] text-sm underline">新增第一盆</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {plants.map((plant) => {
            const logs = [...(plant.watering_logs ?? [])].sort((a, b) => b.watered_at.localeCompare(a.watered_at));
            const last = (logs[0] ?? null) as WateringLogRow | null;
            const days = daysUntilWatering(plant, last);
            const isOverdue = days < 0;
            const isDue = days === 0;

            return (
              <Link
                key={plant.id}
                href={`/plants/${plant.id}`}
                className={cn(
                  "bg-[var(--card)] border rounded-xl overflow-hidden hover:shadow-md transition-shadow",
                  isOverdue ? "border-red-300 dark:border-red-800" :
                  isDue ? "border-[var(--ring)]" :
                  "border-[var(--border)]"
                )}
              >
                <div className="aspect-square relative bg-[var(--secondary)]">
                  {plant.photo_url ? (
                    <Image src={plant.photo_url} alt={plant.nickname} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🌱</div>
                  )}
                  {plant.status !== "alive" && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-xs font-medium bg-black/60 px-2 py-1 rounded-full">
                        {plant.status === "dormant" ? "休眠中" : "已離世"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm text-[var(--foreground)] truncate">{plant.nickname}</p>
                  <p className={cn("text-xs mt-0.5", isOverdue ? "text-red-500" : isDue ? "text-[var(--primary)]" : "text-[var(--muted-foreground)]")}>
                    {isOverdue ? `逾期 ${-days} 天` : isDue ? "今天要澆水" : `${days} 天後澆水`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
