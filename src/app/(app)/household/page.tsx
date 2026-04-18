import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import HouseholdManager from "@/components/HouseholdManager";
import type { MembershipRow, HouseholdMemberRow } from "@/types/queries";

export default async function HouseholdPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membershipRaw } = await supabase
    .from("household_members")
    .select("role, household_id")
    .eq("user_id", user.id)
    .single();

  const membership = membershipRaw as MembershipRow | null;
  if (!membership) redirect("/");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: householdRaw } = await (supabase as any)
    .from("households")
    .select("id, name")
    .eq("id", membership.household_id)
    .single();

  const household = (householdRaw ?? { id: "", name: "" }) as { id: string; name: string };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: membersRaw } = await (supabase as any)
    .from("household_members")
    .select("user_id, role, joined_at")
    .eq("household_id", membership.household_id);

  const members = (membersRaw ?? []) as HouseholdMemberRow[];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: invitesRaw } = await (supabase as any)
    .from("household_invites")
    .select("code, expires_at")
    .eq("household_id", membership.household_id)
    .gte("expires_at", new Date().toISOString());

  const invites = (invitesRaw ?? []) as Array<{ code: string; expires_at: string }>;

  return (
    <div className="p-4 md:p-8 max-w-xl pb-20 md:pb-8">
      <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">家庭群組</h1>
      <HouseholdManager
        household={household}
        members={members}
        invites={invites}
        currentUserId={user.id}
        currentRole={membership.role}
      />
    </div>
  );
}
