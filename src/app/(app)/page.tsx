import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import TodayDashboard from "@/components/plants/TodayDashboard";
import CreateHouseholdPrompt from "@/components/layout/CreateHouseholdPrompt";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 取得使用者所在的家庭群組
  const { data: membershipRaw } = await supabase
    .from("household_members")
    .select("household_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .single();

  const membership = membershipRaw as { household_id: string; role: string } | null;

  if (!membership) {
    return <CreateHouseholdPrompt userId={user.id} />;
  }

  const householdId = membership.household_id;

  // 取得所有活著的植物與最新澆水紀錄
  const { data: plants } = await supabase
    .from("plants")
    .select(`
      id, nickname, photo_url, watering_interval_days, current_watering_offset_days, status,
      location:locations(name, environment),
      watering_logs(watered_at, soil_dryness)
    `)
    .eq("household_id", householdId)
    .eq("status", "alive")
    .order("created_at");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <TodayDashboard plants={(plants ?? []) as any} householdId={householdId} />;
}
