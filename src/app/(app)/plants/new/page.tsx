import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import NewPlantForm from "@/components/plants/NewPlantForm";
import type { MembershipRow } from "@/types/queries";

export default async function NewPlantPage() {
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
  const [{ data: speciesRaw }, { data: locationsRaw }] = await Promise.all([
    (supabase as any).from("plant_species").select("id, common_names, scientific_name, default_watering_days, default_fertilizing_days").order("common_names"),
    (supabase as any).from("locations").select("id, name, environment").eq("household_id", membership.household_id),
  ]);

  const species = (speciesRaw ?? []) as Array<{ id: string; common_names: string[]; scientific_name: string | null; default_watering_days: number; default_fertilizing_days: number | null }>;
  const locations = (locationsRaw ?? []) as Array<{ id: string; name: string; environment: string }>;

  return (
    <div className="p-4 md:p-8 max-w-xl pb-20 md:pb-8">
      <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">新增植物</h1>
      <NewPlantForm
        householdId={membership.household_id}
        species={species}
        locations={locations}
      />
    </div>
  );
}
