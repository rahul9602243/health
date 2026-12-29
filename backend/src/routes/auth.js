import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../config/db.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { encryptField, decryptField } from '../utils/crypto.js';

const router = Router();

const signupSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(8).max(20).optional(),
  password: z.string().min(8).max(100),
  ageGroup: z.enum(['teen', 'college_student', 'working_woman']).default('working_woman'),
  city: z.string().min(2).max(80).default('Jaipur'),
  preferredLanguage: z.enum(['en', 'hi', 'hinglish']).default('en'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const onboardingSchema = z.object({
  ageGroup: z.enum(['teen', 'college_student', 'working_woman']),
  dateOfBirth: z.string().optional(),
  city: z.string().default('Jaipur'),
  locality: z.string().max(120).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'hinglish']).default('en'),
  averageCycleLength: z.number().int().min(18).max(60),
  averagePeriodLength: z.number().int().min(2).max(12).default(5),
  lastPeriodDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  wellnessGoals: z.array(z.string()).min(1).max(8),
  medicalNotes: z.string().max(1000).optional(),
});

const parentConsentSchema = z.object({
  guardianName: z.string().min(2).max(120),
  guardianRelationship: z.string().min(2).max(40),
  guardianPhone: z.string().min(8).max(20),
  guardianEmail: z.string().email(),
  consentScope: z
    .array(z.enum(['location_sos', 'session_booking', 'health_tracking']))
    .min(1)
    .default(['location_sos', 'session_booking', 'health_tracking']),
});

function sanitizeUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    ageGroup: row.age_group,
    dateOfBirth: row.date_of_birth,
    city: row.city,
    locality: row.locality,
    preferredLanguage: row.preferred_language,
    averageCycleLength: row.average_cycle_length,
    averagePeriodLength: row.average_period_length,
    lastPeriodDate: row.last_period_date,
    wellnessGoals: row.wellness_goals || [],
    onboardingCompleted: row.onboarding_completed,
    isMinor: row.is_minor,
    parentConsentVerified: row.parent_consent_verified,
    medicalNotes: row.medical_notes_enc ? decryptField(row.medical_notes_enc) : null,
  };
}

router.post('/signup', async (req, res, next) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid signup fields', details: parsed.error.flatten() });
    }
    const { fullName, email, phone, password, ageGroup, city, preferredLanguage } = parsed.data;
    const isMinor = ageGroup === 'teen';

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      `INSERT INTO users (
        full_name, email, phone, password_hash, age_group, city, preferred_language,
        is_minor, parent_consent_verified, onboarding_completed
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,FALSE)
      RETURNING *`,
      [fullName, email.toLowerCase(), phone || null, passwordHash, ageGroup, city, preferredLanguage, isMinor, !isMinor]
    );

    const user = rows[0];
    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const { email, password } = parsed.data;
    const { rows } = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [req.user.sub]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: sanitizeUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.put('/onboarding', requireAuth, async (req, res, next) => {
  try {
    const parsed = onboardingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid onboarding details', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const isMinor = d.ageGroup === 'teen';
    const medicalEnc = d.medicalNotes ? encryptField(d.medicalNotes) : null;

    const { rows } = await query(
      `UPDATE users SET
        age_group = $1,
        date_of_birth = COALESCE($2::date, date_of_birth),
        city = $3,
        locality = COALESCE($4, locality),
        preferred_language = $5,
        average_cycle_length = $6,
        average_period_length = $7,
        last_period_date = $8::date,
        wellness_goals = $9,
        medical_notes_enc = COALESCE($10, medical_notes_enc),
        is_minor = $11,
        onboarding_completed = TRUE,
        updated_at = NOW()
      WHERE id = $12
      RETURNING *`,
      [
        d.ageGroup,
        d.dateOfBirth || null,
        d.city,
        d.locality || null,
        d.preferredLanguage,
        d.averageCycleLength,
        d.averagePeriodLength,
        d.lastPeriodDate,
        d.wellnessGoals,
        medicalEnc,
        isMinor,
        req.user.sub,
      ]
    );

    return res.json({ user: sanitizeUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.post('/parent-consent', requireAuth, async (req, res, next) => {
  try {
    const parsed = parentConsentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid guardian details are required', details: parsed.error.flatten() });
    }
    const d = parsed.data;

    await query(
      `INSERT INTO parent_consents (
        user_id, guardian_name, guardian_relationship, guardian_phone, guardian_email, consent_scope, ip_address
      ) VALUES ($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT (user_id) DO UPDATE SET
        guardian_name = EXCLUDED.guardian_name,
        guardian_relationship = EXCLUDED.guardian_relationship,
        guardian_phone = EXCLUDED.guardian_phone,
        guardian_email = EXCLUDED.guardian_email,
        consent_scope = EXCLUDED.consent_scope,
        consent_granted = TRUE,
        consented_at = NOW()`,
      [req.user.sub, d.guardianName, d.guardianRelationship, d.guardianPhone, d.guardianEmail, d.consentScope, req.ip]
    );

    const { rows } = await query(
      `UPDATE users SET parent_consent_verified = TRUE, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [req.user.sub]
    );

    return res.status(201).json({
      message: 'Parent/guardian consent verified. Location and booking features are now enabled.',
      user: sanitizeUser(rows[0]),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
