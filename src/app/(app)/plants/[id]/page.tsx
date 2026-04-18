import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Droplets, Sprout, Leaf, MapPin } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { daysUntilWatering, isWateringDue } from "@/lib/watering-engine";
import QuickActionsBar from "@/components/plants/QuickActionsBar";
import PlantTimeline from "@/components/plants/PlantTimeline";
import type { PlantWithLogs, WateringLogRow, FertilizingLogRow, GrowthRecordRow, PestRecordRow, RepottingLogRow } from "@/types/queries";

export default async function PlantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: plantRaw } = await (supabase as any)
    .from("plants")
    .select(`
      *,
      location:locations(name, environment),
      species:plant_species(common_names, scientific_name),
      purchase_info(purchased_at, source, price, seller_note, original_photo_url)
    `)
    .eq("id", id)
    .single();

  const plant = plantRaw as PlantWithLogs | null;
  if (!plant) notFound();

  // 驗證是否為該 household 成員
  const { data: memberRaw } = await supabase
    .from("household_members")
    .select("household_id")
    .eq("user_id", user.id)
    .eq("household_id", plant.household_id)
    .single();

  if (!memberRaw) notFound();

  const [
    { data: wateringLogsRaw },
    { data: fertilizingLogsRaw },
    { data: growthRecordsRaw },
    { data: pestRecordsRaw },
    { data: repottingLogsRaw },
  ] = await Promise.all([
    supabase.from("watering_logs" as "watering_logs").select("*").eq("plant_id", id).order("watered_at", { ascending: false }).limit(20),
    supabase.from("fertilizing_logs" as "fertilizing_logs").select("*").eq("plant_id", id).order("fertilized_at", { ascending: false }).limit(10),
    supabase.from("growth_records" as "growth_records").select("*").eq("plant_id", id).order("recorded_at", { ascending: false }).limit(10),
    supabase.from("pest_records" as "pest_records").select("*").eq("plant_id", id).order("observed_at", { ascending: false }).limit(5),
    supabase.from("repotting_logs" as "repotting_logs").select("*").eq("plant_id", id).order("repotted_at", { ascending: false }).limit(5),
  ]);

  const wateringLogs = (wateringLogsRaw ?? []) as WateringLogRow[];
  const fertilizingLogs = (fertilizingLogsRaw ?? []) as FertilizingLogRow[];
  const growthRecords = (growthRecordsRaw ?? []) as GrowthRecordRow[];
  const pestRecords = (pestRecordsRaw ?? []) as PestRecordRow[];
  const repottingLogs = (repottingLogsRaw ?? []) as RepottingLogRow[];

  const lastWatering = wateringLogs[0] ?? null;
  const daysLeft = daysUntilWatering(plant, lastWatering);
  const needsWater = isWateringDue(plant, lastWatering);

  return (
    <div className="pb-24 md:pb-8">
      {/* Header photo */}
      <div className="relative w-full aspect-[4/3] md:aspect-[3/1] bg-[var(--secondary)]">
        {plant.photo_url ? (
          <Image src={plant.photo_url} alt={plant.nickname} fill className="object-cover" priority />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-8xl">🌱</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h1 className="text-2xl font-bold">{plant.nickname}</h1>
          {plant.species && (
            <p className="text-sm opacity-80">{plant.species.common_names[0]}</p>
          )}
        </div>
        <Link href={`/plants/${id}/edit`} className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
          <Pencil className="w-4 h-4 text-white" />
        </Link>
      </div>

      <div className="p-4 md:p-8 max-w-2xl space-y-6">
        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            icon={<Droplets className="w-5 h-5 text-blue-500" />}
            label="下次澆水"
            value={daysLeft < 0 ? `逾期 ${-daysLeft} 天` : daysLeft === 0 ? "今天" : `${daysLeft} 天後`}
            highlight={needsWater}
          />
          <StatCard
            icon={<Sprout className="w-5 h-5 text-green-500" />}
            label="澆水週期"
            value={`每 ${plant.watering_interval_days} 天`}
          />
          <StatCard
            icon={<Leaf className="w-5 h-5 text-emerald-500" />}
            label="加入日期"
            value={formatDate(plant.created_at)}
          />
        </div>

        {/* Info */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-sm">
          {plant.location && (
            <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
              <MapPin className="w-4 h-4" />
              <span>{plant.location.name}</span>
            </div>
          )}
          {plant.purchase_info && (
            <>
              {plant.purchase_info.purchased_at && <p>📅 購買日期：{formatDate(plant.purchase_info.purchased_at)}</p>}
              {plant.purchase_info.source && <p>🏪 購買來源：{plant.purchase_info.source}</p>}
              {plant.purchase_info.price && <p>💰 購買價格：NT${plant.purchase_info.price}</p>}
            </>
          )}
          {plant.notes && <p className="text-[var(--foreground)]">📝 {plant.notes}</p>}
        </div>

        {/* Timeline */}
        <PlantTimeline
          wateringLogs={wateringLogs}
          fertilizingLogs={fertilizingLogs}
          growthRecords={growthRecords}
          pestRecords={pestRecords}
          repottingLogs={repottingLogs}
        />
      </div>

      {/* Quick Actions */}
      <QuickActionsBar plantId={id} userId={user.id} />
    </div>
  );
}

function StatCard({ icon, label, value, highlight = false }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`bg-[var(--card)] border rounded-xl p-3 text-center ${highlight ? "border-[var(--ring)] bg-[var(--accent)]" : "border-[var(--border)]"}`}>
      <div className="flex justify-center mb-1">{icon}</div>
      <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
      <p className={`text-sm font-semibold mt-0.5 ${highlight ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}>{value}</p>
    </div>
  );
}
