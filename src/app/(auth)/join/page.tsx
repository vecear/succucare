"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Leaf } from "lucide-react";

export default function JoinPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: inviteRaw } = await (supabase as any)
      .from("household_invites")
      .select("household_id, expires_at")
      .eq("code", code.trim().toUpperCase())
      .gte("expires_at", new Date().toISOString())
      .single();

    const invite = inviteRaw as { household_id: string; expires_at: string } | null;
    if (!invite) {
      setError("邀請碼無效或已過期");
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: insertError } = await (supabase as any)
      .from("household_members")
      .insert({ household_id: invite.household_id, user_id: user.id, role: "member" });

    if (insertError) {
      setError(insertError.code === "23505" ? "你已經是這個群組的成員了" : insertError.message);
    } else {
      router.push("/");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[var(--primary)] rounded-2xl flex items-center justify-center mb-4">
            <Leaf className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">加入家庭群組</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">輸入邀請碼開始共同照護</p>
        </div>

        <form onSubmit={handleJoin} className="bg-[var(--card)] rounded-xl shadow-sm border border-[var(--border)] p-6 space-y-4">
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-[var(--foreground)] mb-1">
              邀請碼
            </label>
            <input
              id="code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="例如：ABCD1234"
              maxLength={8}
              className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--background)] text-[var(--foreground)] text-sm text-center tracking-widest font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          {error && <p className="text-[var(--destructive)] text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="w-full py-2.5 bg-[var(--primary)] text-white rounded-lg font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "驗證中…" : "加入群組"}
          </button>
        </form>
      </div>
    </div>
  );
}
