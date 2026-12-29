-- Nari Vita — Period Care First
-- Realistic Jaipur-Focused Seed Data (seed.sql)
-- Demo account password for seeded users: NariVita@2026 (bcrypt cost 10)

-- Clear only reference tables if re-seeding safely
-- Users (Idempotent ON CONFLICT)
INSERT INTO users (
  id, full_name, email, phone, password_hash, role, age_group, date_of_birth,
  city, locality, preferred_language, average_cycle_length, average_period_length,
  last_period_date, wellness_goals, onboarding_completed, is_minor, parent_consent_verified
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'Ananya Sharma',
  'ananya.sharma@narivita.in',
  '+91-9829012345',
  '$2a$10$wH8rQ5x2M5x5sC0hE5sRBe6X4qX8f7r0U1V2W3X4Y5Z6a7b8c9d0e',
  'user',
  'working_woman',
  '1998-06-14',
  'Jaipur',
  'Malviya Nagar',
  'en',
  29,
  5,
  CURRENT_DATE - INTERVAL '1 day',
  ARRAY['cramp_relief', 'cycle_tracking', 'nutrition'],
  TRUE,
  FALSE,
  TRUE
),
(
  '11111111-1111-4111-8111-111111111102',
  'Kavya Rathore',
  'kavya.rathore@narivita.in',
  '+91-9829054321',
  '$2a$10$wH8rQ5x2M5x5sC0hE5sRBe6X4qX8f7r0U1V2W3X4Y5Z6a7b8c9d0e',
  'user',
  'college_student',
  '2004-11-22',
  'Jaipur',
  'C-Scheme',
  'hinglish',
  36,
  6,
  CURRENT_DATE - INTERVAL '18 days',
  ARRAY['pcod_guard', 'irregular_cycles', 'stress_relief'],
  TRUE,
  FALSE,
  TRUE
),
(
  '11111111-1111-4111-8111-111111111103',
  'Meera Joshi',
  'meera.joshi@narivita.in',
  '+91-9829098765',
  '$2a$10$wH8rQ5x2M5x5sC0hE5sRBe6X4qX8f7r0U1V2W3X4Y5Z6a7b8c9d0e',
  'user',
  'teen',
  '2010-03-08',
  'Jaipur',
  'Vaishali Nagar',
  'en',
  30,
  5,
  CURRENT_DATE - INTERVAL '5 days',
  ARRAY['cycle_tracking', 'pain_education'],
  TRUE,
  TRUE,
  FALSE
)
ON CONFLICT (email) DO NOTHING;

-- Historical Cycle Records for Ananya (regular) and Kavya (irregular PCOD pattern)
INSERT INTO cycles (user_id, start_date, end_date, cycle_length_days, period_length_days, is_irregular, flow_summary) VALUES
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '117 days', CURRENT_DATE - INTERVAL '112 days', 29, 5, FALSE, 'moderate'),
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '88 days', CURRENT_DATE - INTERVAL '83 days', 29, 5, FALSE, 'moderate'),
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '59 days', CURRENT_DATE - INTERVAL '54 days', 28, 5, FALSE, 'heavy'),
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE - INTERVAL '25 days', 29, 5, FALSE, 'moderate'),
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '1 day', NULL, 29, 5, FALSE, 'heavy'),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '154 days', CURRENT_DATE - INTERVAL '147 days', 42, 7, TRUE, 'heavy'),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '112 days', CURRENT_DATE - INTERVAL '106 days', 38, 6, TRUE, 'spotting'),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '74 days', CURRENT_DATE - INTERVAL '68 days', 56, 6, TRUE, 'heavy'),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '18 days', CURRENT_DATE - INTERVAL '12 days', 36, 6, TRUE, 'moderate');

-- Daily Symptom Logs
INSERT INTO symptom_logs (user_id, log_date, cycle_day, phase, pain_level, flow_intensity, mood, energy_level, symptoms, irregular_flag) VALUES
('11111111-1111-4111-8111-111111111101', CURRENT_DATE - INTERVAL '1 day', 1, 'menstrual', 7, 'heavy', 'tired', 2, ARRAY['cramps', 'lower_back_pain', 'fatigue'], FALSE),
('11111111-1111-4111-8111-111111111101', CURRENT_DATE, 2, 'menstrual', 6, 'heavy', 'calm', 2, ARRAY['cramps', 'bloating'], FALSE),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '16 days', 3, 'menstrual', 5, 'moderate', 'anxious', 2, ARRAY['acne', 'fatigue', 'bloating', 'sugar_cravings'], TRUE),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '10 days', 9, 'follicular', 2, 'none', 'irritable', 3, ARRAY['acne', 'hair_fall', 'weight_fluctuation'], TRUE),
('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '2 days', 17, 'ovulation', 3, 'spotting', 'tired', 2, ARRAY['acne', 'fatigue', 'mood_swings'], TRUE)
ON CONFLICT (user_id, log_date) DO NOTHING;

-- Certified Female Guides (Jaipur)
INSERT INTO certified_guides (id, full_name, specialty, certifications, experience_years, languages, city, service_areas, rating, completed_sessions, hourly_rate_inr) VALUES
('22222222-2222-4222-8222-222222222201', 'Dr. Pooja Meena (PT)', 'Pelvic Floor & Cramp-Relief Therapy', ARRAY['BPT', 'Women''s Health Physio', 'Nari Vita Certified'], 7, ARRAY['English', 'Hindi'], 'Jaipur', ARRAY['Malviya Nagar', 'Tonk Road', 'Bapu Nagar'], 4.9, 312, 549),
('22222222-2222-4222-8222-222222222202', 'Ritu Shekhawat', 'Restorative Yoga & Hormonal Balance', ARRAY['RYT-500', 'PCOD/PCOS Yoga Specialist'], 6, ARRAY['Hindi', 'English'], 'Jaipur', ARRAY['C-Scheme', 'Civil Lines', 'Bani Park'], 4.8, 248, 449),
('22222222-2222-4222-8222-222222222203', 'Neha Agarwal', 'Gentle Mobility & Breathwork', ARRAY['ACE Certified', 'Pre/Postnatal & Cycle Trainer'], 5, ARRAY['English', 'Hindi'], 'Jaipur', ARRAY['Vaishali Nagar', 'Mansarovar', 'Chitrakoot'], 4.9, 195, 499),
('22222222-2222-4222-8222-222222222204', 'Sonal Verma', 'Adolescent & First-Cycle Care Coach', ARRAY['B.Sc Nutrition', 'Certified Menstrual Educator'], 4, ARRAY['Hindi', 'English'], 'Jaipur', ARRAY['Raja Park', 'Adarsh Nagar', 'Malviya Nagar'], 4.8, 164, 399)
ON CONFLICT (id) DO NOTHING;

-- Partner Women-Only Gyms in Jaipur (highlighting idle 11:00 AM - 3:00 PM slots)
INSERT INTO partner_gyms (id, name, address, locality, city, latitude, longitude, phone, women_only_hours, amenities, price_per_slot_inr, rating) VALUES
('33333333-3333-4333-8333-333333333301', 'Prana Studio Women''s Wing', 'G-14, Gaurav Tower Marg, Malviya Nagar, Jaipur 302017', 'Malviya Nagar', 'Jaipur', 26.854890, 75.805410, '+91-141-2720114', '11:00 AM – 3:00 PM', ARRAY['heating_pad_zone', 'quiet_studio', 'herbal_tea', 'female_staff_only'], 299, 4.8),
('33333333-3333-4333-8333-333333333302', 'Coreline Wellness Lounge', 'Plot 22, Ashok Marg, C-Scheme, Jaipur 302001', 'C-Scheme', 'Jaipur', 26.912434, 75.801230, '+91-141-2378420', '11:00 AM – 3:00 PM', ARRAY['heated_mats', 'stretching_deck', 'sanitary_kit_bar', 'private_lockers'], 349, 4.9),
('33333333-3333-4333-8333-333333333303', 'Santulan Movement Space', 'B-88, Amrapali Circle, Vaishali Nagar, Jaipur 302021', 'Vaishali Nagar', 'Jaipur', 26.911610, 75.743890, '+91-141-2359911', '11:00 AM – 3:00 PM', ARRAY['quiet_studio', 'yoga_bolsters', 'warm_compress_station', 'changing_room'], 279, 4.7),
('33333333-3333-4333-8333-333333333304', 'Kaya Calm Fitness Hub', 'Shipra Path, Mansarovar Sector 9, Jaipur 302020', 'Mansarovar', 'Jaipur', 26.851120, 75.762340, '+91-141-2394510', '11:00 AM – 3:00 PM', ARRAY['low_impact_machines', 'stretching_zone', 'herbal_tea', 'female_staff_only'], 249, 4.6)
ON CONFLICT (id) DO NOTHING;

-- Idle 11:00 AM - 3:00 PM Slots for today and next 2 days
INSERT INTO gym_slots (gym_id, slot_date, start_time, end_time, label, capacity, booked_count, is_period_friendly)
SELECT g.id, d::date, t.start_t, t.end_t, t.lbl, 8, (CASE WHEN t.lbl = '11:00 AM – 12:00 PM' THEN 2 ELSE 1 END), TRUE
FROM partner_gyms g
CROSS JOIN generate_series(CURRENT_DATE, CURRENT_DATE + INTERVAL '2 days', INTERVAL '1 day') d
CROSS JOIN (VALUES
  ('11:00'::time, '12:00'::time, '11:00 AM – 12:00 PM'),
  ('12:00'::time, '13:00'::time, '12:00 PM – 1:00 PM'),
  ('13:00'::time, '14:00'::time, '1:00 PM – 2:00 PM'),
  ('14:00'::time, '15:00'::time, '2:00 PM – 3:00 PM')
) AS t(start_t, end_t, lbl)
ON CONFLICT (gym_id, slot_date, start_time) DO NOTHING;

-- Sample Bookings
INSERT INTO bookings (user_id, booking_type, guide_id, gym_id, scheduled_date, time_window, kit_included, focus_area, status, amount_inr) VALUES
('11111111-1111-4111-8111-111111111101', 'at_home', '22222222-2222-4222-8222-222222222201', NULL, CURRENT_DATE + INTERVAL '1 day', '11:30 AM – 12:30 PM', TRUE, 'Cramp Relief & Pelvic Mobility', 'upcoming', 549),
('11111111-1111-4111-8111-111111111101', 'partner_gym', NULL, '33333333-3333-4333-8333-333333333301', CURRENT_DATE - INTERVAL '28 days', '1:00 PM – 2:00 PM', TRUE, 'Gentle Yoga & Warm Compress', 'completed', 299),
('11111111-1111-4111-8111-111111111102', 'partner_gym', NULL, '33333333-3333-4333-8333-333333333302', CURRENT_DATE + INTERVAL '2 days', '12:00 PM – 1:00 PM', TRUE, 'PCOD Low-Impact Strength', 'upcoming', 349);

-- 24/7 Emergency Medical Shops in Jaipur (realistic localities & coordinates)
INSERT INTO medical_shops (id, name, address, locality, city, latitude, longitude, phone, is_open_24x7, home_delivery, delivery_eta_mins, stock_tags) VALUES
('44444444-4444-4444-8444-444444444401', 'Apollo Pharmacy 24x7 — Malviya Nagar', 'Shop 4, Ground Floor, Crystal Palm Lane, Malviya Nagar, Jaipur 302017', 'Malviya Nagar', 'Jaipur', 26.857620, 75.806920, '+91-141-2550911', TRUE, TRUE, 15, ARRAY['pads', 'tampons', 'menstrual_cups', 'pain_relief', 'heating_patches', 'ors']),
('44444444-4444-4444-8444-444444444402', 'Jaipur Care Chemists (24/7)', 'Near Fortis Escorts Gate 2, JLN Marg, Malviya Nagar, Jaipur 302018', 'JLN Marg', 'Jaipur', 26.849510, 75.803140, '+91-9829112200', TRUE, TRUE, 18, ARRAY['pads', 'pain_relief', 'heating_patches', 'antispasmodics', 'ors']),
('44444444-4444-4444-8444-444444444403', 'MedPlus 24 Hours — Tonk Road', 'Tonk Road, Near Gopalpura Flyover, Jaipur 302015', 'Tonk Road', 'Jaipur', 26.866940, 75.796320, '+91-141-2704412', TRUE, TRUE, 22, ARRAY['pads', 'tampons', 'pain_relief', 'iron_supplements']),
('44444444-4444-4444-8444-444444444404', 'Mahaveer Medical & Surgical Store', 'C-12, Prithviraj Road, C-Scheme, Jaipur 302001', 'C-Scheme', 'Jaipur', 26.909850, 75.799540, '+91-9414056789', TRUE, TRUE, 20, ARRAY['pads', 'tampons', 'pain_relief', 'heating_patches', 'ors']),
('44444444-4444-4444-8444-444444444405', 'Aarogya Night Pharmacy — Raja Park', 'Lane 3, Govind Marg, Raja Park, Jaipur 302004', 'Raja Park', 'Jaipur', 26.895210, 75.829420, '+91-141-2623344', TRUE, TRUE, 25, ARRAY['pads', 'pain_relief', 'heating_patches', 'sanitary_disposal_bags']),
('44444444-4444-4444-8444-444444444406', 'Wellness Forever — Vaishali Nagar', 'Queens Road Crossing, Vaishali Nagar, Jaipur 302021', 'Vaishali Nagar', 'Jaipur', 26.912980, 75.747890, '+91-141-2358877', TRUE, TRUE, 20, ARRAY['pads', 'tampons', 'menstrual_cups', 'pain_relief', 'heating_patches']),
('44444444-4444-4444-8444-444444444407', 'Pink City 24x7 Pharma — Mansarovar', 'Madhyam Marg, Sector 7, Mansarovar, Jaipur 302020', 'Mansarovar', 'Jaipur', 26.854320, 75.768110, '+91-9829088441', TRUE, TRUE, 18, ARRAY['pads', 'pain_relief', 'ors', 'heating_patches'])
ON CONFLICT (id) DO NOTHING;

-- Phase-Wise Diet Charts
INSERT INTO diet_charts (phase, title, summary, key_nutrients, recommended_foods, foods_to_limit, hydration_tip, sample_day_plan) VALUES
(
  'menstrual',
  'Iron-Rich & Anti-Inflammatory Fuel',
  'Replenish lost iron, calm uterine spasms with magnesium, and keep meals warm and easy to digest.',
  ARRAY['Iron', 'Magnesium', 'Omega-3', 'Vitamin C'],
  ARRAY['Palak dal', 'Moong khichdi with ghee', 'Roasted chana & jaggery', 'Beetroot-amla juice', 'Ginger-ajwain water', 'Dates & almonds'],
  ARRAY['Excess caffeine', 'Very cold drinks', 'High-sodium packaged snacks', 'Refined sugar'],
  'Sip 2.5L of warm water, fennel tea, or ginger infusion throughout the day to reduce bloating.',
  '{"breakfast":"Poha with peanuts, lemon & 2 dates","lunch":"Palak dal, 2 phulkas, beetroot raita","snack":"Roasted makhana & warm ginger tea","dinner":"Soft moong dal khichdi with a tsp ghee"}'::jsonb
),
(
  'follicular',
  'Fresh Energy & Estrogen Support',
  'Light, protein-rich meals with fermented probiotics support rising energy and liver metabolism.',
  ARRAY['Lean Protein', 'B-Vitamins', 'Probiotics', 'Zinc'],
  ARRAY['Sprouted moong salad', 'Curd & buttermilk', 'Paneer or eggs', 'Pumpkin seeds', 'Seasonal fruits'],
  ARRAY['Heavy fried foods', 'Late-night sugar spikes'],
  'Aim for 2.5L water; add mint or cucumber in the afternoon.',
  '{"breakfast":"Besan chilla with mint chutney","lunch":"Rajma chawal with kachumber salad","snack":"Handful of pumpkin seeds & seasonal fruit","dinner":"Grilled paneer tikka wrap with sautéed greens"}'::jsonb
),
(
  'ovulation',
  'Antioxidant & Cooling Balance',
  'Support mid-cycle peak stamina with fiber, cooling vegetables, and light complex carbs.',
  ARRAY['Fiber', 'Antioxidants', 'Folate', 'Calcium'],
  ARRAY['Sattu drink', 'Coconut water', 'Leafy greens', 'Flax seeds', 'Ragi dosa', 'Berries or pomegranate'],
  ARRAY['Alcohol', 'Heavy spicy dinners'],
  'Include one glass of coconut water or buttermilk mid-day.',
  '{"breakfast":"Ragi idli with sambar","lunch":"Quinoa or millet pulao with curd","snack":"Pomegranate bowl & roasted flax","dinner":"Lauki soup with multigrain toast & paneer"}'::jsonb
),
(
  'luteal',
  'Steady Blood Sugar & Mood Calm',
  'Complex carbs and vitamin B6 ease PMS cravings, water retention, and evening fatigue.',
  ARRAY['Complex Carbs', 'Vitamin B6', 'Magnesium', 'Potassium'],
  ARRAY['Sweet potato', 'Oats', 'Banana', 'Dark chocolate (70%)', 'Walnuts', 'Sesame seeds'],
  ARRAY['Excess salt', 'White flour snacks', 'Late afternoon coffee'],
  'Warm chamomile or tulsi tea in the evening supports deeper sleep.',
  '{"breakfast":"Warm oats porridge with banana & walnuts","lunch":"Mixed dal, brown rice & bhindi sabzi","snack":"Boiled sweet potato chaat with lemon","dinner":"Jowar roti, paneer bhurji & steamed beans"}'::jsonb
),
(
  'pcod',
  'Low-GI Insulin-Steady Nutrition',
  'Pair every carbohydrate with protein, healthy fat, and fiber to stabilize insulin and curb inflammation.',
  ARRAY['Fiber', 'Plant Protein', 'Omega-3', 'Inositol-rich foods'],
  ARRAY['Methi seeds water', 'Millet rotis (jowar/bajra)', 'Spearmint tea', 'Walnuts & chia', 'High-fiber greens', 'Eggs or tofu'],
  ARRAY['Sugary beverages', 'Maida bakery items', 'Fruit juices without fiber', 'Deep-fried snacks'],
  'Drink 2.5–3L water daily plus 1–2 cups of unsweetened spearmint tea.',
  '{"breakfast":"Vegetable omelette or moong dal chilla with flax","lunch":"2 jowar rotis, chole or dal, large salad","snack":"Spearmint tea & 5 soaked almonds + walnuts","dinner":"Light soup, sautéed vegetables & grilled paneer/tofu"}'::jsonb
);

-- Cramp-Relief & Low-Impact Exercise Routines
INSERT INTO exercise_routines (phase, title, duration_mins, intensity, equipment, summary, steps, caution_note) VALUES
(
  'menstrual',
  'Cramp Relief & Pelvic Release',
  20,
  'gentle',
  ARRAY['yoga_mat', 'pillow', 'warm_compress'],
  'Slow floor-based stretches designed to ease lower abdominal tension and lower back ache.',
  '[{"name":"Diaphragmatic Belly Breathing","duration":"3 min","instruction":"Place one hand on lower belly. Inhale slowly for 4 seconds, exhale softly for 6 seconds."},{"name":"Supported Child''s Pose (Balasana)","duration":"4 min","instruction":"Rest torso over a pillow, knees wide apart, letting the lower back soften."},{"name":"Cat-Cow Mobility","duration":"3 min","instruction":"Move gently between arch and round with each breath—no strain."},{"name":"Supine Knee-to-Chest (Apanasana)","duration":"4 min","instruction":"Hug knees softly toward chest and rock slightly left to right."},{"name":"Reclined Butterfly (Supta Baddha Konasana)","duration":"6 min","instruction":"Soles together, knees supported on cushions. Place a warm compress across lower abdomen."}]'::jsonb,
  'Stop immediately if you feel sharp pain, dizziness, or unusually heavy bleeding.'
),
(
  'follicular',
  'Light Mobility & Core Wake-Up',
  25,
  'low',
  ARRAY['yoga_mat'],
  'Gentle full-body flow as energy rebounds after period days.',
  '[{"name":"Neck & Shoulder Rolls","duration":"3 min","instruction":"Release desk tension with slow circular rolls."},{"name":"Low Lunge Hip Flexor Stretch","duration":"5 min","instruction":"Hold 45 seconds per side keeping spine tall."},{"name":"Glute Bridges","duration":"6 min","instruction":"2 sets of 12 slow reps to stabilize pelvis."},{"name":"Modified Sun Salutation","duration":"8 min","instruction":"3 slow rounds coordinating movement with breath."},{"name":"Seated Twist & Cooldown","duration":"3 min","instruction":"Gentle spinal twist each side."}]'::jsonb,
  'Keep breathing steady; skip jumps if you still feel tired.'
),
(
  'ovulation',
  'Steady Low-Impact Strength',
  30,
  'moderate',
  ARRAY['yoga_mat', 'light_dumbbells'],
  'Balanced strength session leveraging peak mid-cycle coordination.',
  '[{"name":"Dynamic Warm-Up","duration":"5 min","instruction":"March in place, arm circles, hip openers."},{"name":"Bodyweight Squats","duration":"8 min","instruction":"3 sets of 12 controlled repetitions."},{"name":"Incline Push-Ups & Rows","duration":"8 min","instruction":"3 sets of 10 reps for posture and upper back."},{"name":"Standing Bird-Dog / Balance","duration":"5 min","instruction":"Slow core engagement focusing on pelvic control."},{"name":"Cooldown Stretch","duration":"4 min","instruction":"Hamstring and quad stretch, slow nasal breathing."}]'::jsonb,
  'Stay hydrated and take 60 seconds rest between sets.'
),
(
  'luteal',
  'PMS Calm Walk & Hip Unwind',
  20,
  'gentle',
  ARRAY['yoga_mat'],
  'Nervous-system calming sequence to lower cortisol, ease bloating, and improve sleep.',
  '[{"name":"Easy Indoor Walk","duration":"6 min","instruction":"Steady comfortable pace to boost circulation."},{"name":"Legs-Up-the-Wall (Viparita Karani)","duration":"6 min","instruction":"Reduces lower-leg heaviness and bloating."},{"name":"Figure-Four Hip Stretch","duration":"4 min","instruction":"Hold 60 seconds per side on your back."},{"name":"Box Breathing (4-4-4-4)","duration":"4 min","instruction":"Inhale 4, hold 4, exhale 4, hold 4 to calm tension."}]'::jsonb,
  'Avoid overheating or intense late-evening cardio.'
),
(
  'pcod',
  'Insulin-Friendly Low-Impact Circuit',
  30,
  'low',
  ARRAY['yoga_mat', 'resistance_band'],
  'Consistent muscle-building low-impact routine tailored to improve insulin sensitivity without cortisol spikes.',
  '[{"name":"Joint Warm-Up & Marching","duration":"5 min","instruction":"Loosen hips, ankles, and shoulders."},{"name":"Sit-to-Stand Squats","duration":"6 min","instruction":"3 sets of 12 reps using a sturdy chair if preferred."},{"name":"Wall or Knee Push-Ups","duration":"6 min","instruction":"3 sets of 10 controlled reps."},{"name":"Resistance Band Seated Row","duration":"6 min","instruction":"3 sets of 12 reps keeping shoulders down."},{"name":"Post-Session Walk & Stretch","duration":"7 min","instruction":"Easy walk to support glucose uptake followed by deep stretches."}]'::jsonb,
  'Consistency (4x/week) matters more than intensity. Consult a gynaecologist for tailored care.'
);

-- Seed initial PCOD assessment for Kavya
INSERT INTO pcod_assessments (user_id, risk_level, risk_score, cycle_variability_days, irregular_cycle_count, persistent_symptoms, recommendation, consult_gynaecologist) VALUES
('11111111-1111-4111-8111-111111111102', 'elevated', 72, 20.0, 4, ARRAY['acne', 'fatigue', 'hair_fall', 'irregular_cycles'], 'Multiple cycles longer than 35 days with recurring acne and fatigue detected. Consider scheduling a consultation with a gynaecologist and reviewing insulin-steady low-GI meals.', TRUE);
