"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Copy, UserPlus, Users } from "lucide-react";
import { generateInviteCode, formatDate } from "@/lib/utils";

type Member = { user_id: string; role: string; joined_at: string };
type Invite = { code: string; expires_at: string };

export default function HouseholdManager({
  household, members, invites, currentUserId, currentRole
}: {
  household: { id: string; name: string };
  members: Member[];
  invites: Invite[];
  currentUserId: string;
  currentRole: "owner" | "admin" | "member";
}) {
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [newInvite, setNewInvite] = useState<string | null>(null);
  const supabase = createClient();

  async function generateInvite() {
    setGeneratingInvite(true);
    const code = generateInviteCode();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("household_invites").insert({
      household_id: household.id, code, expires_at: expiresAt
    });
    if (!error) setNewInvite(code);
    setGeneratingInvite(false);
  }

  const canInvite = currentRole === "owner" || currentRole === "admin";

  return (
    <div className="space-y-6">
      {/* Household name */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--accent)] rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-[var(--primary)]" />
          </div>
          <div>
            <p className="font-semibold text-[var(--foreground)]">{household.name}</p>
            <p className="text-xs text-[var(--muted-foreground)]">{members.length} 位成員</p>
          </div>
        </div>
      </div>

      {/* Members */}
      <section>
        <h2 className="text-sm font-semibold text-[var(--foreground)] mb-3">成員列表</h2>
        <div className="space-y-2">
          {members.map(m => (
            <div key={m.user_id} className="flex items-center justify-between p-3 bg-[var(--card)] border border-[var(--border)] rounded-xl">
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {m.user_id === currentUserId ? "你" : m.user_id.slice(0, 8) + "…"}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">加入於 {formatDate(m.joined_at)}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${m.role === "owner" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" : m.role === "admin" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" : "bg-[var(--secondary)] text-[var(--muted-foreground)]"}`}>
                {{ owner: "擁有者", admin: "管理員", member: "成員" }[m.role] ?? m.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Invite */}
      {canInvite && (
        <section>
          <h2 className="text-sm font-semibold text-[var(--foreground)] mb-3">邀請成員</h2>

          {newInvite ? (
            <div className="bg-[var(--accent)] border border-[var(--ring)] rounded-xl p-4">
              <p className="text-xs text-[var(--muted-foreground)] mb-1">邀請碼（7 天內有效）</p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-2xl font-bold tracking-widest text-[var(--accent-foreground)]">{newInvite}</p>
                <button onClick={() => navigator.clipboard.writeText(newInvite)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={generateInvite}
              disabled={generatingInvite}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              {generatingInvite ? "產生中…" : "產生邀請碼"}
            </button>
          )}

          {invites.length > 0 && (
            <div className="mt-3 space-y-1">
              <p className="text-xs text-[var(--muted-foreground)]">有效邀請碼</p>
              {invites.map(inv => (
                <div key={inv.code} className="flex items-center justify-between text-xs text-[var(--muted-foreground)] bg-[var(--secondary)] px-3 py-2 rounded-lg">
                  <span className="font-mono font-bold">{inv.code}</span>
                  <span>到期 {formatDate(inv.expires_at)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
