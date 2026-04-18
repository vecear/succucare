-- ============================================================
-- Succucare — 初始 Schema + RLS
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- HOUSEHOLDS（家庭群組）
-- ============================================================
CREATE TABLE households (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  owner_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE household_members (
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (household_id, user_id)
);

CREATE TABLE household_invites (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  code         TEXT NOT NULL UNIQUE,
  expires_at   TIMESTAMPTZ NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- PLANT SPECIES（植物百科）
-- ============================================================
CREATE TABLE plant_species (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scientific_name           TEXT,
  common_names              TEXT[] NOT NULL DEFAULT '{}',
  family                    TEXT,
  default_watering_days     INT NOT NULL DEFAULT 7,
  default_fertilizing_days  INT,
  light_need                TEXT CHECK (light_need IN ('low', 'medium', 'high')),
  difficulty                SMALLINT CHECK (difficulty BETWEEN 1 AND 5),
  description               TEXT,
  source                    TEXT NOT NULL DEFAULT 'builtin' CHECK (source IN ('builtin', 'trefle', 'user')),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- LOCATIONS & TAGS
-- ============================================================
CREATE TABLE locations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  environment  TEXT NOT NULL DEFAULT 'indoor' CHECK (environment IN ('indoor', 'outdoor', 'balcony')),
  light_level  TEXT CHECK (light_level IN ('low', 'medium', 'high'))
);

CREATE TABLE tags (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  color        TEXT NOT NULL DEFAULT '#16a34a'
);

-- ============================================================
-- PLANTS（植物實例）
-- ============================================================
CREATE TABLE plants (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id                UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  species_id                  UUID REFERENCES plant_species(id) ON DELETE SET NULL,
  nickname                    TEXT NOT NULL,
  photo_url                   TEXT,
  location_id                 UUID REFERENCES locations(id) ON DELETE SET NULL,
  watering_interval_days      INT NOT NULL DEFAULT 7,
  fertilizing_interval_days   INT,
  current_watering_offset_days INT NOT NULL DEFAULT 0,
  status                      TEXT NOT NULL DEFAULT 'alive' CHECK (status IN ('alive', 'dormant', 'deceased')),
  purchased_at                DATE,
  notes                       TEXT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE plant_tags (
  plant_id UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  tag_id   UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (plant_id, tag_id)
);

-- ============================================================
-- CARE LOGS（照護記錄）
-- ============================================================
CREATE TABLE watering_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id     UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  watered_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  amount_ml    INT,
  soil_dryness TEXT CHECK (soil_dryness IN ('dry', 'moist', 'wet')),
  note         TEXT,
  by_user_id   UUID NOT NULL REFERENCES auth.users(id)
);

CREATE TABLE fertilizing_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id        UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  fertilized_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  fertilizer_type TEXT,
  amount          TEXT,
  note            TEXT,
  by_user_id      UUID NOT NULL REFERENCES auth.users(id)
);

CREATE TABLE growth_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id    UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  height_cm   NUMERIC(6,1),
  leaf_count  INT,
  photo_urls  TEXT[] NOT NULL DEFAULT '{}',
  note        TEXT,
  by_user_id  UUID NOT NULL REFERENCES auth.users(id)
);

CREATE TABLE pest_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id    UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  pest_type   TEXT NOT NULL,
  severity    TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high')),
  treatment   TEXT,
  resolved_at TIMESTAMPTZ,
  photo_urls  TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE repotting_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id    UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  repotted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  pot_size_cm INT,
  soil_mix    TEXT,
  reason      TEXT
);

CREATE TABLE propagation_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_plant_id UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  method          TEXT NOT NULL CHECK (method IN ('cutting', 'division', 'seed')),
  started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  success         BOOLEAN,
  child_plant_id  UUID REFERENCES plants(id) ON DELETE SET NULL
);

-- ============================================================
-- PURCHASE & EXPENSES
-- ============================================================
CREATE TABLE purchase_info (
  plant_id          UUID PRIMARY KEY REFERENCES plants(id) ON DELETE CASCADE,
  purchased_at      DATE,
  source            TEXT,
  price             NUMERIC(10,2),
  seller_note       TEXT,
  original_photo_url TEXT
);

CREATE TABLE expenses (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  plant_id     UUID REFERENCES plants(id) ON DELETE SET NULL,
  category     TEXT NOT NULL CHECK (category IN ('plant', 'fertilizer', 'pot', 'tool', 'other')),
  amount       NUMERIC(10,2) NOT NULL,
  paid_at      DATE NOT NULL DEFAULT CURRENT_DATE,
  note         TEXT
);

-- ============================================================
-- TASKS & NOTIFICATIONS
-- ============================================================
CREATE TABLE tasks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id     UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  kind         TEXT NOT NULL CHECK (kind IN ('water', 'fertilize', 'repot')),
  due_date     DATE NOT NULL,
  completed_at TIMESTAMPTZ,
  snoozed_until DATE,
  notified_at  TIMESTAMPTZ
);

CREATE TABLE notification_channels (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind                     TEXT NOT NULL CHECK (kind IN ('web_push', 'line', 'telegram')),
  identifier               TEXT NOT NULL,
  enabled                  BOOLEAN NOT NULL DEFAULT true,
  vapid_subscription_json  JSONB,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind)
);

CREATE TABLE reminder_settings (
  user_id                 UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  daily_summary_time      TIME NOT NULL DEFAULT '08:00',
  enable_overdue_warning  BOOLEAN NOT NULL DEFAULT true,
  weather_aware           BOOLEAN NOT NULL DEFAULT false
);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER plants_updated_at
  BEFORE UPDATE ON plants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE plant_species ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE plant_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE watering_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE fertilizing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE growth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE pest_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE repotting_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE propagation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminder_settings ENABLE ROW LEVEL SECURITY;

-- 共用 helper：判斷使用者是否為某 household 成員
CREATE OR REPLACE FUNCTION is_household_member(hid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM household_members
    WHERE household_id = hid AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION is_household_owner_or_admin(hid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM household_members
    WHERE household_id = hid AND user_id = auth.uid() AND role IN ('owner', 'admin')
  );
$$;

-- households
CREATE POLICY "households_select" ON households FOR SELECT USING (is_household_member(id));
CREATE POLICY "households_insert" ON households FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "households_update" ON households FOR UPDATE USING (is_household_owner_or_admin(id));
CREATE POLICY "households_delete" ON households FOR DELETE USING (owner_id = auth.uid());

-- household_members
CREATE POLICY "members_select" ON household_members FOR SELECT USING (is_household_member(household_id));
CREATE POLICY "members_insert" ON household_members FOR INSERT WITH CHECK (is_household_owner_or_admin(household_id) OR user_id = auth.uid());
CREATE POLICY "members_delete" ON household_members FOR DELETE USING (is_household_owner_or_admin(household_id) OR user_id = auth.uid());
CREATE POLICY "members_update" ON household_members FOR UPDATE USING (is_household_owner_or_admin(household_id));

-- household_invites
CREATE POLICY "invites_select" ON household_invites FOR SELECT USING (is_household_member(household_id));
CREATE POLICY "invites_insert" ON household_invites FOR INSERT WITH CHECK (is_household_owner_or_admin(household_id));
CREATE POLICY "invites_delete" ON household_invites FOR DELETE USING (is_household_owner_or_admin(household_id));

-- plant_species（所有人可讀，管理員才能新增）
CREATE POLICY "species_select" ON plant_species FOR SELECT TO authenticated USING (true);
CREATE POLICY "species_insert" ON plant_species FOR INSERT TO authenticated WITH CHECK (source = 'user');

-- locations, tags（household 成員）
CREATE POLICY "locations_all" ON locations FOR ALL USING (is_household_member(household_id));
CREATE POLICY "tags_all" ON tags FOR ALL USING (is_household_member(household_id));

-- plants（透過 household_id 控制）
CREATE POLICY "plants_all" ON plants FOR ALL USING (is_household_member(household_id));

-- plant_tags（透過 plant 的 household 控制）
CREATE POLICY "plant_tags_all" ON plant_tags FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));

-- care logs（透過 plant 的 household 控制）
CREATE POLICY "watering_all" ON watering_logs FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "fertilizing_all" ON fertilizing_logs FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "growth_all" ON growth_records FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "pest_all" ON pest_records FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "repotting_all" ON repotting_logs FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "propagation_all" ON propagation_logs FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = parent_plant_id AND is_household_member(p.household_id)));
CREATE POLICY "purchase_all" ON purchase_info FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));
CREATE POLICY "expenses_all" ON expenses FOR ALL USING (is_household_member(household_id));
CREATE POLICY "tasks_all" ON tasks FOR ALL
  USING (EXISTS (SELECT 1 FROM plants p WHERE p.id = plant_id AND is_household_member(p.household_id)));

-- notification_channels & reminder_settings（僅自己）
CREATE POLICY "notif_channels_own" ON notification_channels FOR ALL USING (user_id = auth.uid());
CREATE POLICY "reminder_settings_own" ON reminder_settings FOR ALL USING (user_id = auth.uid());
