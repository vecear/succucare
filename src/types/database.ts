export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type Database = {
  public: {
    Tables: {
      households: {
        Row: { id: string; name: string; owner_id: string; created_at: string };
        Insert: { id?: string; name: string; owner_id: string; created_at?: string };
        Update: { name?: string };
      };
      household_members: {
        Row: { household_id: string; user_id: string; role: "owner" | "admin" | "member"; joined_at: string };
        Insert: { household_id: string; user_id: string; role?: "owner" | "admin" | "member"; joined_at?: string };
        Update: { role?: "owner" | "admin" | "member" };
      };
      household_invites: {
        Row: { id: string; household_id: string; code: string; expires_at: string; created_at: string };
        Insert: { id?: string; household_id: string; code: string; expires_at: string; created_at?: string };
        Update: never;
      };
      plant_species: {
        Row: {
          id: string; scientific_name: string | null; common_names: string[]; family: string | null;
          default_watering_days: number; default_fertilizing_days: number | null;
          light_need: "low" | "medium" | "high" | null; difficulty: 1 | 2 | 3 | 4 | 5 | null;
          description: string | null; source: "builtin" | "trefle" | "user"; created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["plant_species"]["Row"], "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Database["public"]["Tables"]["plant_species"]["Row"], "id" | "created_at">>;
      };
      plants: {
        Row: {
          id: string; household_id: string; species_id: string | null; nickname: string;
          photo_url: string | null; location_id: string | null;
          watering_interval_days: number; fertilizing_interval_days: number | null;
          current_watering_offset_days: number; status: "alive" | "dormant" | "deceased";
          purchased_at: string | null; notes: string | null; created_at: string; updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["plants"]["Row"], "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<Database["public"]["Tables"]["plants"]["Row"], "id" | "household_id" | "created_at" | "updated_at">>;
      };
      locations: {
        Row: { id: string; household_id: string; name: string; environment: "indoor" | "outdoor" | "balcony"; light_level: "low" | "medium" | "high" | null };
        Insert: Omit<Database["public"]["Tables"]["locations"]["Row"], "id"> & { id?: string };
        Update: Partial<Omit<Database["public"]["Tables"]["locations"]["Row"], "id" | "household_id">>;
      };
      tags: {
        Row: { id: string; household_id: string; name: string; color: string };
        Insert: Omit<Database["public"]["Tables"]["tags"]["Row"], "id"> & { id?: string };
        Update: Partial<Omit<Database["public"]["Tables"]["tags"]["Row"], "id" | "household_id">>;
      };
      plant_tags: {
        Row: { plant_id: string; tag_id: string };
        Insert: { plant_id: string; tag_id: string };
        Update: never;
      };
      watering_logs: {
        Row: {
          id: string; plant_id: string; watered_at: string; amount_ml: number | null;
          soil_dryness: "dry" | "moist" | "wet" | null; note: string | null; by_user_id: string;
        };
        Insert: Omit<Database["public"]["Tables"]["watering_logs"]["Row"], "id"> & { id?: string };
        Update: never;
      };
      fertilizing_logs: {
        Row: {
          id: string; plant_id: string; fertilized_at: string; fertilizer_type: string | null;
          amount: string | null; note: string | null; by_user_id: string;
        };
        Insert: Omit<Database["public"]["Tables"]["fertilizing_logs"]["Row"], "id"> & { id?: string };
        Update: never;
      };
      growth_records: {
        Row: {
          id: string; plant_id: string; recorded_at: string; height_cm: number | null;
          leaf_count: number | null; photo_urls: string[]; note: string | null; by_user_id: string;
        };
        Insert: Omit<Database["public"]["Tables"]["growth_records"]["Row"], "id"> & { id?: string };
        Update: never;
      };
      pest_records: {
        Row: {
          id: string; plant_id: string; observed_at: string; pest_type: string;
          severity: "low" | "medium" | "high"; treatment: string | null;
          resolved_at: string | null; photo_urls: string[];
        };
        Insert: Omit<Database["public"]["Tables"]["pest_records"]["Row"], "id"> & { id?: string };
        Update: { treatment?: string; resolved_at?: string };
      };
      repotting_logs: {
        Row: { id: string; plant_id: string; repotted_at: string; pot_size_cm: number | null; soil_mix: string | null; reason: string | null };
        Insert: Omit<Database["public"]["Tables"]["repotting_logs"]["Row"], "id"> & { id?: string };
        Update: never;
      };
      propagation_logs: {
        Row: { id: string; parent_plant_id: string; method: "cutting" | "division" | "seed"; started_at: string; success: boolean | null; child_plant_id: string | null };
        Insert: Omit<Database["public"]["Tables"]["propagation_logs"]["Row"], "id"> & { id?: string };
        Update: { success?: boolean; child_plant_id?: string };
      };
      purchase_info: {
        Row: { plant_id: string; purchased_at: string | null; source: string | null; price: number | null; seller_note: string | null; original_photo_url: string | null };
        Insert: Database["public"]["Tables"]["purchase_info"]["Row"];
        Update: Partial<Omit<Database["public"]["Tables"]["purchase_info"]["Row"], "plant_id">>;
      };
      expenses: {
        Row: { id: string; household_id: string; plant_id: string | null; category: "plant" | "fertilizer" | "pot" | "tool" | "other"; amount: number; paid_at: string; note: string | null };
        Insert: Omit<Database["public"]["Tables"]["expenses"]["Row"], "id"> & { id?: string };
        Update: Partial<Omit<Database["public"]["Tables"]["expenses"]["Row"], "id" | "household_id">>;
      };
      tasks: {
        Row: { id: string; plant_id: string; kind: "water" | "fertilize" | "repot"; due_date: string; completed_at: string | null; snoozed_until: string | null; notified_at: string | null };
        Insert: Omit<Database["public"]["Tables"]["tasks"]["Row"], "id"> & { id?: string };
        Update: { completed_at?: string; snoozed_until?: string; notified_at?: string };
      };
      notification_channels: {
        Row: { id: string; user_id: string; kind: "web_push" | "line" | "telegram"; identifier: string; enabled: boolean; vapid_subscription_json: Json | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["notification_channels"]["Row"], "id" | "created_at"> & { id?: string };
        Update: { enabled?: boolean; identifier?: string; vapid_subscription_json?: Json };
      };
      reminder_settings: {
        Row: { user_id: string; daily_summary_time: string; enable_overdue_warning: boolean; weather_aware: boolean };
        Insert: Database["public"]["Tables"]["reminder_settings"]["Row"];
        Update: Partial<Omit<Database["public"]["Tables"]["reminder_settings"]["Row"], "user_id">>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type InsertTables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type UpdateTables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
