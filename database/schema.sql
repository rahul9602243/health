-- Nari Vita — Period Care First
-- PostgreSQL Production Schema (schema.sql)
-- Requires PostgreSQL 14+

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users & Privacy-First Profiles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'guide', 'admin')),
  age_group VARCHAR(32) NOT NULL DEFAULT 'working_woman'
    CHECK (age_group IN ('teen', 'college_student', 'working_woman')),
  date_of_birth DATE,
  city VARCHAR(80) NOT NULL DEFAULT 'Jaipur',
  locality VARCHAR(120),
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'hinglish')),
  average_cycle_length INT NOT NULL DEFAULT 28 CHECK (average_cycle_length BETWEEN 18 AND 60),
  average_period_length INT NOT NULL DEFAULT 5 CHECK (average_period_length BETWEEN 2 AND 12),
  last_period_date DATE,
  wellness_goals TEXT[] DEFAULT ARRAY['cramp_relief', 'cycle_tracking'],
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  -- Encrypted sensitive clinical notes (AES-256-GCM JSON envelope)
  medical_notes_enc TEXT,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  parent_consent_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_city ON users(city);

-- 2. Parent Consent Records (Mandatory for teen users under 18 before location/booking)
CREATE TABLE IF NOT EXISTS parent_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  guardian_name VARCHAR(120) NOT NULL,
  guardian_relationship VARCHAR(40) NOT NULL,
  guardian_phone VARCHAR(20) NOT NULL,
  guardian_email VARCHAR(255) NOT NULL,
  consent_scope TEXT[] NOT NULL DEFAULT ARRAY['location_sos', 'session_booking', 'health_tracking'],
  consent_granted BOOLEAN NOT NULL DEFAULT TRUE,
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address VARCHAR(64),
  UNIQUE (user_id)
);

-- 3. Cycle Records (Encrypted sensitive health metadata)
CREATE TABLE IF NOT EXISTS cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE,
  cycle_length_days INT CHECK (cycle_length_days BETWEEN 15 AND 90),
  period_length_days INT CHECK (period_length_days BETWEEN 1 AND 15),
  is_irregular BOOLEAN NOT NULL DEFAULT FALSE,
  flow_summary VARCHAR(20) CHECK (flow_summary IN ('spotting', 'light', 'moderate', 'heavy')),
  notes_enc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cycles_user_start ON cycles(user_id, start_date DESC);

-- 4. Daily Symptom Logs (Sensitive values encrypted at rest alongside indexed analytics flags)
CREATE TABLE IF NOT EXISTS symptom_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  cycle_day INT CHECK (cycle_day BETWEEN 1 AND 90),
  phase VARCHAR(24) CHECK (phase IN ('menstrual', 'follicular', 'ovulation', 'luteal')),
  pain_level INT NOT NULL DEFAULT 0 CHECK (pain_level BETWEEN 0 AND 10),
  flow_intensity VARCHAR(20) DEFAULT 'none' CHECK (flow_intensity IN ('none', 'spotting', 'light', 'moderate', 'heavy')),
  mood VARCHAR(32),
  energy_level INT DEFAULT 3 CHECK (energy_level BETWEEN 1 AND 5),
  symptoms TEXT[] DEFAULT ARRAY[]::TEXT[],
  irregular_flag BOOLEAN NOT NULL DEFAULT FALSE,
  -- AES-256-GCM encrypted payload containing private journal notes & granular symptom details
  sensitive_payload_enc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, log_date)
);

CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_date ON symptom_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_irregular ON symptom_logs(user_id, irregular_flag);

-- 5. Certified Female Guides (for At-Home Period-Day Sessions)
CREATE TABLE IF NOT EXISTS certified_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  certifications TEXT[] NOT NULL,
  experience_years INT NOT NULL DEFAULT 3,
  languages TEXT[] NOT NULL DEFAULT ARRAY['English', 'Hindi'],
  city VARCHAR(80) NOT NULL DEFAULT 'Jaipur',
  service_areas TEXT[] NOT NULL,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
  completed_sessions INT NOT NULL DEFAULT 0,
  hourly_rate_inr INT NOT NULL DEFAULT 499,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Partner Women-Only Gyms (Idle 11:00 AM - 3:00 PM Slots)
CREATE TABLE IF NOT EXISTS partner_gyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  locality VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Jaipur',
  latitude NUMERIC(9,6) NOT NULL,
  longitude NUMERIC(9,6) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  women_only_hours VARCHAR(60) NOT NULL DEFAULT '11:00 AM – 3:00 PM',
  amenities TEXT[] NOT NULL DEFAULT ARRAY['heating_pad_zone', 'quiet_studio', 'changing_room', 'warm_tea'],
  price_per_slot_inr INT NOT NULL DEFAULT 299,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.7,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Gym Time Slots
CREATE TABLE IF NOT EXISTS gym_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES partner_gyms(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  label VARCHAR(40) NOT NULL,
  capacity INT NOT NULL DEFAULT 8,
  booked_count INT NOT NULL DEFAULT 0,
  is_period_friendly BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (gym_id, slot_date, start_time)
);

CREATE INDEX IF NOT EXISTS idx_gym_slots_date ON gym_slots(slot_date, gym_id);

-- 8. Session Bookings (At-Home Guide OR Partner Gym Slot)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booking_type VARCHAR(24) NOT NULL CHECK (booking_type IN ('at_home', 'partner_gym')),
  guide_id UUID REFERENCES certified_guides(id) ON DELETE SET NULL,
  gym_id UUID REFERENCES partner_gyms(id) ON DELETE SET NULL,
  slot_id UUID REFERENCES gym_slots(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  time_window VARCHAR(40) NOT NULL,
  address_enc TEXT,
  kit_included BOOLEAN NOT NULL DEFAULT TRUE,
  focus_area VARCHAR(80) DEFAULT 'Cramp Relief & Mobility',
  status VARCHAR(24) NOT NULL DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'completed', 'cancelled', 'rescheduled')),
  amount_inr INT NOT NULL DEFAULT 499,
  notes_enc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_status ON bookings(user_id, status, scheduled_date);

-- 9. 24/7 Emergency Medical Shops (SOS Radius Search)
CREATE TABLE IF NOT EXISTS medical_shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  locality VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Jaipur',
  latitude NUMERIC(9,6) NOT NULL,
  longitude NUMERIC(9,6) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  is_open_24x7 BOOLEAN NOT NULL DEFAULT TRUE,
  home_delivery BOOLEAN NOT NULL DEFAULT TRUE,
  delivery_eta_mins INT DEFAULT 20,
  stock_tags TEXT[] NOT NULL DEFAULT ARRAY['pads', 'tampons', 'pain_relief', 'heating_patches', 'ors'],
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medical_shops_city ON medical_shops(city);

-- 10. Emergency SOS Dispatch Requests
CREATE TABLE IF NOT EXISTS sos_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  shop_id UUID REFERENCES medical_shops(id) ON DELETE SET NULL,
  requester_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  items_needed TEXT[] NOT NULL,
  urgency VARCHAR(20) NOT NULL DEFAULT 'high' CHECK (urgency IN ('standard', 'high', 'critical')),
  delivery_address_enc TEXT NOT NULL,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  status VARCHAR(24) NOT NULL DEFAULT 'dispatched'
    CHECK (status IN ('dispatched', 'confirmed', 'delivered', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Callback Requests (Hero Quick-Action Card)
CREATE TABLE IF NOT EXISTS callback_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Jaipur',
  concern VARCHAR(120) NOT NULL,
  preferred_time VARCHAR(40) DEFAULT 'Anytime',
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Phase-Wise Diet Charts
CREATE TABLE IF NOT EXISTS diet_charts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase VARCHAR(24) NOT NULL CHECK (phase IN ('menstrual', 'follicular', 'ovulation', 'luteal', 'pcod')),
  title VARCHAR(140) NOT NULL,
  summary TEXT NOT NULL,
  key_nutrients TEXT[] NOT NULL,
  recommended_foods TEXT[] NOT NULL,
  foods_to_limit TEXT[] NOT NULL,
  hydration_tip TEXT NOT NULL,
  sample_day_plan JSONB NOT NULL
);

-- 13. Cramp-Relief & Low-Impact Exercise Routines
CREATE TABLE IF NOT EXISTS exercise_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase VARCHAR(24) NOT NULL CHECK (phase IN ('menstrual', 'follicular', 'ovulation', 'luteal', 'pcod')),
  title VARCHAR(140) NOT NULL,
  duration_mins INT NOT NULL,
  intensity VARCHAR(20) NOT NULL CHECK (intensity IN ('gentle', 'low', 'moderate')),
  equipment TEXT[] DEFAULT ARRAY['yoga_mat'],
  summary TEXT NOT NULL,
  steps JSONB NOT NULL,
  caution_note TEXT
);

-- 14. AI Cycle Care Conversation Logs (Encrypted user/assistant messages)
CREATE TABLE IF NOT EXISTS assistant_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(80) NOT NULL,
  role VARCHAR(16) NOT NULL CHECK (role IN ('user', 'assistant')),
  language VARCHAR(16) DEFAULT 'en',
  content_enc TEXT NOT NULL,
  linked_resource_type VARCHAR(32),
  linked_resource_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assistant_messages_session ON assistant_messages(session_id, created_at ASC);

-- 15. PCOD/PCOS Guard Analysis Snapshots
CREATE TABLE IF NOT EXISTS pcod_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'moderate', 'elevated')),
  risk_score INT NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  cycle_variability_days NUMERIC(5,2),
  irregular_cycle_count INT NOT NULL DEFAULT 0,
  persistent_symptoms TEXT[] DEFAULT ARRAY[]::TEXT[],
  recommendation TEXT NOT NULL,
  consult_gynaecologist BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pcod_user_created ON pcod_assessments(user_id, created_at DESC);
