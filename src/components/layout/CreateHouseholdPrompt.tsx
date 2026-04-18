"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Users } from "lucide-react";

export default function CreateHouseholdPrompt({ userId }: { userId: string }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: householdRaw, error } = await (supabase as any)
      .from("households")
      .insert({ name: name.trim(), owner_id: userId })
      .select("id")
      .single();

    const household = householdRaw as { id: string } | null;
    if (!error && household) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from("household_members").insert({
        household_id: household.id, user_id: userId, role: "owner"
      });
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm text-center space-y-6">
        <div className="w-16 h-16 bg-[var(--accent)] rounded-2xl flex items-center justify-center mx-auto">
          <Users className="w-8 h-8 text-[var(--primary)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">建立你的植物家庭</h2>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">為你的植物群組取一個名字</p>
        </div>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：陽台花園、客廳植物"
            className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full py-2.5 bg-[var(--primary)] text-white rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "建立中…" : "建立群組"}
          </button>
        </form>
        <p className="text-xs text-[var(--muted-foreground)]">
          已有邀請碼？<a href="/join" className="text-[var(--primary)] underline">加入現有群組</a>
        </p>
      </div>
    </div>
  );
}
