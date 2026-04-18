"use client";

import { useState } from "react";
import { Droplets, Sprout, Activity, Camera, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Props = { plantId: string; userId: string };

export default function QuickActionsBar({ plantId, userId }: Props) {
  const [open, setOpen] = useState<"water" | "fertilize" | "growth" | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Water form state
  const [soilDryness, setSoilDryness] = useState<"dry" | "moist" | "wet">("dry");
  const [amountMl, setAmountMl] = useState<number | "">("");
  const [waterNote, setWaterNote] = useState("");

  // Fertilize form state
  const [fertType, setFertType] = useState("");
  const [fertAmount, setFertAmount] = useState("");
  const [fertNote, setFertNote] = useState("");

  // Growth form state
  const [heightCm, setHeightCm] = useState<number | "">("");
  const [leafCount, setLeafCount] = useState<number | "">("");
  const [growthNote, setGrowthNote] = useState("");

  async function logWatering() {
    setLoading(true);
    await supabase.from("watering_logs").insert({
      plant_id: plantId, by_user_id: userId,
      watered_at: new Date().toISOString(),
      soil_dryness: soilDryness,
      amount_ml: amountMl !== "" ? Number(amountMl) : null,
      note: waterNote || null,
    });
    await supabase.from("plants").update({ current_watering_offset_days: 0 }).eq("id", plantId);
    setOpen(null);
    router.refresh();
    setLoading(false);
  }

  async function logFertilizing() {
    setLoading(true);
    await supabase.from("fertilizing_logs").insert({
      plant_id: plantId, by_user_id: userId,
      fertilized_at: new Date().toISOString(),
      fertilizer_type: fertType || null,
      amount: fertAmount || null,
      note: fertNote || null,
    });
    setOpen(null);
    router.refresh();
    setLoading(false);
  }

  async function logGrowth() {
    setLoading(true);
    await supabase.from("growth_records").insert({
      plant_id: plantId, by_user_id: userId,
      recorded_at: new Date().toISOString(),
      height_cm: heightCm !== "" ? Number(heightCm) : null,
      leaf_count: leafCount !== "" ? Number(leafCount) : null,
      note: growthNote || null,
      photo_urls: [],
    });
    setOpen(null);
    router.refresh();
    setLoading(false);
  }

  const inputCls = "w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]";

  return (
    <div className="fixed bottom-0 left-0 right-0 md:left-60 bg-[var(--card)] border-t border-[var(--border)] z-20">
      {/* Drawer */}
      {open && (
        <div className="p-4 border-b border-[var(--border)] animate-in slide-in-from-bottom">
          {open === "water" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-sm">記錄澆水</p>
                <button onClick={() => setOpen(null)} className="text-[var(--muted-foreground)]"><ChevronDown className="w-4 h-4" /></button>
              </div>
              <div>
                <label className="text-xs text-[var(--muted-foreground)] mb-1 block">土壤狀態</label>
                <div className="flex gap-2">
                  {(["dry", "moist", "wet"] as const).map(d => (
                    <button key={d} onClick={() => setSoilDryness(d)}
                      className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${soilDryness === d ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)]"}`}>
                      {{ dry: "乾燥", moist: "微濕", wet: "潮濕" }[d]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="用水量（ml，選填）" value={amountMl} onChange={e => setAmountMl(e.target.value ? Number(e.target.value) : "")} className={inputCls} />
                <input type="text" placeholder="備註（選填）" value={waterNote} onChange={e => setWaterNote(e.target.value)} className={inputCls} />
              </div>
              <button onClick={logWatering} disabled={loading} className="w-full py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {loading ? "記錄中…" : "確認澆水"}
              </button>
            </div>
          )}

          {open === "fertilize" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-sm">記錄施肥</p>
                <button onClick={() => setOpen(null)} className="text-[var(--muted-foreground)]"><ChevronDown className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="肥料種類（選填）" value={fertType} onChange={e => setFertType(e.target.value)} className={inputCls} />
                <input type="text" placeholder="用量（選填）" value={fertAmount} onChange={e => setFertAmount(e.target.value)} className={inputCls} />
              </div>
              <input type="text" placeholder="備註（選填）" value={fertNote} onChange={e => setFertNote(e.target.value)} className={inputCls} />
              <button onClick={logFertilizing} disabled={loading} className="w-full py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {loading ? "記錄中…" : "確認施肥"}
              </button>
            </div>
          )}

          {open === "growth" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-sm">記錄生長狀況</p>
                <button onClick={() => setOpen(null)} className="text-[var(--muted-foreground)]"><ChevronDown className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" step="0.1" placeholder="高度（cm，選填）" value={heightCm} onChange={e => setHeightCm(e.target.value ? Number(e.target.value) : "")} className={inputCls} />
                <input type="number" placeholder="葉數（片，選填）" value={leafCount} onChange={e => setLeafCount(e.target.value ? Number(e.target.value) : "")} className={inputCls} />
              </div>
              <input type="text" placeholder="備註（選填）" value={growthNote} onChange={e => setGrowthNote(e.target.value)} className={inputCls} />
              <button onClick={logGrowth} disabled={loading} className="w-full py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">
                {loading ? "記錄中…" : "確認記錄"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex p-3 gap-2">
        <ActionBtn icon={<Droplets className="w-4 h-4" />} label="澆水" color="bg-blue-500" onClick={() => setOpen(open === "water" ? null : "water")} />
        <ActionBtn icon={<Sprout className="w-4 h-4" />} label="施肥" color="bg-green-500" onClick={() => setOpen(open === "fertilize" ? null : "fertilize")} />
        <ActionBtn icon={<Activity className="w-4 h-4" />} label="生長記錄" color="bg-purple-500" onClick={() => setOpen(open === "growth" ? null : "growth")} />
        <ActionBtn icon={<Camera className="w-4 h-4" />} label="照片" color="bg-orange-500" onClick={() => {}} />
      </div>
    </div>
  );
}

function ActionBtn({ icon, label, color, onClick }: { icon: React.ReactNode; label: string; color: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex-1 flex flex-col items-center gap-1 py-2 ${color} text-white rounded-xl text-xs font-medium hover:opacity-90 transition-opacity`}>
      {icon}
      {label}
    </button>
  );
}
