// 複合查詢回傳型別（Supabase join 查詢不能從 Database 泛型自動推斷，需要手動定義）

export type PlantWithLogs = {
  id: string;
  nickname: string;
  photo_url: string | null;
  status: "alive" | "dormant" | "deceased";
  watering_interval_days: number;
  fertilizing_interval_days: number | null;
  current_watering_offset_days: number;
  purchased_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  household_id: string;
  species_id: string | null;
  location_id: string | null;
  location: { name: string; environment: string } | null;
  species: { common_names: string[]; scientific_name: string | null } | null;
  purchase_info: { purchased_at: string | null; source: string | null; price: number | null; seller_note: string | null; original_photo_url: string | null } | null;
  watering_logs: WateringLogRow[];
};

export type PlantCard = Pick<PlantWithLogs,
  "id" | "nickname" | "photo_url" | "status" |
  "watering_interval_days" | "current_watering_offset_days" | "location"
> & { watering_logs: WateringLogRow[] };

export type WateringLogRow = {
  id: string;
  plant_id: string;
  watered_at: string;
  amount_ml: number | null;
  soil_dryness: "dry" | "moist" | "wet" | null;
  note: string | null;
  by_user_id: string;
};

export type FertilizingLogRow = {
  id: string;
  plant_id: string;
  fertilized_at: string;
  fertilizer_type: string | null;
  amount: string | null;
  note: string | null;
  by_user_id: string;
};

export type GrowthRecordRow = {
  id: string;
  plant_id: string;
  recorded_at: string;
  height_cm: number | null;
  leaf_count: number | null;
  photo_urls: string[];
  note: string | null;
  by_user_id: string;
};

export type PestRecordRow = {
  id: string;
  plant_id: string;
  observed_at: string;
  pest_type: string;
  severity: "low" | "medium" | "high";
  treatment: string | null;
  resolved_at: string | null;
  photo_urls: string[];
};

export type RepottingLogRow = {
  id: string;
  plant_id: string;
  repotted_at: string;
  pot_size_cm: number | null;
  soil_mix: string | null;
  reason: string | null;
};

export type MembershipRow = {
  household_id: string;
  role: "owner" | "admin" | "member";
};

export type HouseholdMemberRow = {
  user_id: string;
  role: "owner" | "admin" | "member";
  joined_at: string;
};

export type NotificationChannelRow = {
  kind: "web_push" | "line" | "telegram";
  enabled: boolean;
  identifier: string;
};
