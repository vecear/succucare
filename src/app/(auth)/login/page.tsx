"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Leaf } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
    else setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[var(--primary)] rounded-2xl flex items-center justify-center mb-4">
            <Leaf className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Succucare</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">植物照護管理系統</p>
        </div>

        {sent ? (
          <div className="bg-[var(--accent)] border border-[var(--ring)] rounded-xl p-6 text-center">
            <p className="font-semibold text-[var(--accent-foreground)]">✉️ 登入連結已寄出</p>
            <p className="text-sm text-[var(--accent-foreground)] mt-2">請檢查 {email} 的收件匣，點擊連結即可登入。</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-[var(--card)] rounded-xl shadow-sm border border-[var(--border)] p-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--foreground)] mb-1">
                電子信箱
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            {error && <p className="text-[var(--destructive)] text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[var(--primary)] text-white rounded-lg font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "寄送中…" : "用 Email 登入"}
            </button>
            <p className="text-xs text-[var(--muted-foreground)] text-center">
              系統會寄一封登入連結到你的信箱，無需密碼。
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
