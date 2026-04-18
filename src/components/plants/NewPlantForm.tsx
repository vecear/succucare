"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Upload } from "lucide-react";
import Image from "next/image";

type Species = { id: string; common_names: string[]; scientific_name: string | null; default_watering_days: number; default_fertilizing_days: number | null };
type Location = { id: string; name: string; environment: string };

export default function NewPlantForm({
  householdId, species, locations
}: {
  householdId: string; species: Species[]; locations: Location[];
}) {
  const [nickname, setNickname] = useState("");
  const [selectedSpeciesId, setSelectedSpeciesId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [wateringDays, setWateringDays] = useState(7);
  const [fertilizingDays, setFertilizingDays] = useState<number | "">("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [purchasedAt, setPurchasedAt] = useState("");
  const [purchaseSource, setPurchaseSource] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const supabase = createClient();

  function handleSpeciesChange(id: string) {
    setSelectedSpeciesId(id);
    const sp = species.find(s => s.id === id);
    if (sp) {
      setWateringDays(sp.default_watering_days);
      setFertilizingDays(sp.default_fertilizing_days ?? "");
    }
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    let photoUrl: string | null = null;

    if (photoFile) {
      const ext = photoFile.name.split(".").pop();
      const path = `plants/${householdId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("plant-photos")
        .upload(path, photoFile, { upsert: false });
      if (!uploadError) {
        const { data } = supabase.storage.from("plant-photos").getPublicUrl(path);
        photoUrl = data.publicUrl;
      }
    }

    const { data: plant, error } = await supabase
      .from("plants")
      .insert({
        household_id: householdId,
        nickname: nickname.trim(),
        species_id: selectedSpeciesId || null,
        location_id: locationId || null,
        photo_url: photoUrl,
        watering_interval_days: wateringDays,
        fertilizing_interval_days: fertilizingDays !== "" ? Number(fertilizingDays) : null,
        purchased_at: purchasedAt || null,
        notes: notes || null,
      })
      .select("id")
      .single();

    if (!error && plant) {
      if (purchasedAt || purchaseSource || price !== "") {
        await supabase.from("purchase_info").insert({
          plant_id: plant.id,
          purchased_at: purchasedAt || null,
          source: purchaseSource || null,
          price: price !== "" ? Number(price) : null,
        });
      }
      router.push(`/plants/${plant.id}`);
    }
    setLoading(false);
  }

  const inputCls = "w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]";
  const labelCls = "block text-sm font-medium text-[var(--foreground)] mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 照片上傳 */}
      <div>
        <label className={labelCls}>植物照片（選填）</label>
        <div
          onClick={() => fileRef.current?.click()}
          className="relative w-full aspect-video rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--secondary)] flex items-center justify-center cursor-pointer hover:border-[var(--ring)] transition-colors overflow-hidden"
        >
          {photoPreview ? (
            <Image src={photoPreview} alt="預覽" fill className="object-cover" />
          ) : (
            <div className="text-center text-[var(--muted-foreground)]">
              <Upload className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">點擊上傳照片</p>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
      </div>

      {/* 暱稱 */}
      <div>
        <label htmlFor="nickname" className={labelCls}>植物暱稱 <span className="text-[var(--destructive)]">*</span></label>
        <input id="nickname" type="text" required value={nickname} onChange={e => setNickname(e.target.value)} placeholder="例如：我的小仙人掌" className={inputCls} />
      </div>

      {/* 品種 */}
      <div>
        <label htmlFor="species" className={labelCls}>品種（選填）</label>
        <select id="species" value={selectedSpeciesId} onChange={e => handleSpeciesChange(e.target.value)} className={inputCls}>
          <option value="">-- 不選品種 --</option>
          {species.map(s => (
            <option key={s.id} value={s.id}>{s.common_names[0]}{s.scientific_name ? ` (${s.scientific_name})` : ""}</option>
          ))}
        </select>
      </div>

      {/* 澆水週期 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="watering" className={labelCls}>澆水週期（天）</label>
          <input id="watering" type="number" min={1} max={365} required value={wateringDays} onChange={e => setWateringDays(Number(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label htmlFor="fertilizing" className={labelCls}>施肥週期（天，選填）</label>
          <input id="fertilizing" type="number" min={1} max={365} value={fertilizingDays} onChange={e => setFertilizingDays(e.target.value ? Number(e.target.value) : "")} placeholder="例如：30" className={inputCls} />
        </div>
      </div>

      {/* 位置 */}
      {locations.length > 0 && (
        <div>
          <label htmlFor="location" className={labelCls}>擺放位置（選填）</label>
          <select id="location" value={locationId} onChange={e => setLocationId(e.target.value)} className={inputCls}>
            <option value="">-- 未指定 --</option>
            {locations.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* 購買資料 */}
      <details className="group">
        <summary className="text-sm font-medium text-[var(--muted-foreground)] cursor-pointer select-none group-open:text-[var(--foreground)]">
          購買資料（選填）
        </summary>
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="purchasedAt" className={labelCls}>購買日期</label>
              <input id="purchasedAt" type="date" value={purchasedAt} onChange={e => setPurchasedAt(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="price" className={labelCls}>價格（元）</label>
              <input id="price" type="number" min={0} value={price} onChange={e => setPrice(e.target.value ? Number(e.target.value) : "")} placeholder="0" className={inputCls} />
            </div>
          </div>
          <div>
            <label htmlFor="purchaseSource" className={labelCls}>購買來源</label>
            <input id="purchaseSource" type="text" value={purchaseSource} onChange={e => setPurchaseSource(e.target.value)} placeholder="例如：花市、網路商店名稱" className={inputCls} />
          </div>
        </div>
      </details>

      {/* 備註 */}
      <div>
        <label htmlFor="notes" className={labelCls}>備註（選填）</label>
        <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="任何關於這盆植物的補充資訊…" className={inputCls + " resize-none"} />
      </div>

      <button
        type="submit"
        disabled={loading || !nickname.trim()}
        className="w-full py-3 bg-[var(--primary)] text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {loading ? "儲存中…" : "新增植物"}
      </button>
    </form>
  );
}
