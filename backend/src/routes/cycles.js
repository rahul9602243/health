import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { encryptField, decryptField } from '../utils/crypto.js';
import { calculateCycleState } from '../utils/cycleMath.js';

const router = Router();

const symptomLogSchema = z.object({
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  painLevel: z.number().int().min(0).max(10),
  flowIntensity: z.enum(['none', 'spotting', 'light', 'moderate', 'heavy']),
  mood: z.string().max(32).optional(),
  energyLevel: z.number().int().min(1).max(5).default(3),
  symptoms: z.array(z.string()).max(15).default([]),
  irregularFlag: z.boolean().default(false),
  privateNotes: z.string().max(1000).optional(),
});

const cycleSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  cycleLengthDays: z.number().int().min(15).max(90).optional(),
  periodLengthDays: z.number().int().min(1).max(15).optional(),
  flowSummary: z.enum(['spotting', 'light', 'moderate', 'heavy']).default('moderate'),
  notes: z.string().max(600).optional(),
});

// Public reference endpoints for diet charts & exercise routines
router.get('/guidance/diet', async (req, res, next) => {
  try {
    const phase = req.query.phase;
    const { rows } = phase
      ? await query('SELECT * FROM diet_charts WHERE phase = $1', [phase])
      : await query('SELECT * FROM diet_charts ORDER BY phase');
    return res.json({ diets: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/guidance/routines', async (req, res, next) => {
  try {
    const phase = req.query.phase;
    const { rows } = phase
      ? await query('SELECT * FROM exercise_routines WHERE phase = $1', [phase])
      : await query('SELECT * FROM exercise_routines ORDER BY phase');
    return res.json({ routines: rows });
  } catch (err) {
    next(err);
  }
});

// Authenticated phase-aware home dashboard
router.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const { rows: userRows } = await query(
      `SELECT id, full_name, age_group, city, locality, average_cycle_length,
              average_period_length, last_period_date, wellness_goals, is_minor, parent_consent_verified
       FROM users WHERE id = $1`,
      [req.user.sub]
    );
    if (userRows.length === 0) return res.status(404).json({ error: 'User not found' });

    const u = userRows[0];
    const cycleState = calculateCycleState(
      u.last_period_date,
      u.average_cycle_length,
      u.average_period_length
    );

    const [dietRes, routineRes, logsRes, bookingsRes] = await Promise.all([
      query('SELECT * FROM diet_charts WHERE phase = $1 LIMIT 1', [cycleState.phase]),
      query('SELECT * FROM exercise_routines WHERE phase = $1 LIMIT 1', [cycleState.phase]),
      query(
        `SELECT id, log_date, cycle_day, phase, pain_level, flow_intensity, mood, energy_level,
                symptoms, irregular_flag, sensitive_payload_enc
         FROM symptom_logs WHERE user_id = $1 ORDER BY log_date DESC LIMIT 30`,
        [req.user.sub]
      ),
      query(
        `SELECT b.*, g.full_name AS guide_name, pg.name AS gym_name, pg.locality AS gym_locality
         FROM bookings b
         LEFT JOIN certified_guides g ON b.guide_id = g.id
         LEFT JOIN partner_gyms pg ON b.gym_id = pg.id
         WHERE b.user_id = $1 AND b.status = 'upcoming'
         ORDER BY b.scheduled_date ASC LIMIT 3`,
        [req.user.sub]
      ),
    ]);

    const recentLogs = logsRes.rows.map((r) => ({
      id: r.id,
      logDate: r.log_date,
      cycleDay: r.cycle_day,
      phase: r.phase,
      painLevel: r.pain_level,
      flowIntensity: r.flow_intensity,
      mood: r.mood,
      energyLevel: r.energy_level,
      symptoms: r.symptoms || [],
      irregularFlag: r.irregular_flag,
      privateNotes: r.sensitive_payload_enc ? decryptField(r.sensitive_payload_enc, true)?.notes : null,
    }));

    return res.json({
      profile: u,
      cycleState,
      todayDiet: dietRes.rows[0] || null,
      todayRoutine: routineRes.rows[0] || null,
      recentLogs,
      upcomingBookings: bookingsRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT * FROM cycles WHERE user_id = $1 ORDER BY start_date DESC LIMIT 24',
      [req.user.sub]
    );
    return res.json({
      cycles: rows.map((c) => ({
        ...c,
        notes: c.notes_enc ? decryptField(c.notes_enc) : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = cycleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cycle data', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const isIrregular = d.cycleLengthDays ? d.cycleLengthDays < 21 || d.cycleLengthDays > 35 : false;
    const notesEnc = d.notes ? encryptField(d.notes) : null;

    const { rows } = await query(
      `INSERT INTO cycles (user_id, start_date, end_date, cycle_length_days, period_length_days, is_irregular, flow_summary, notes_enc)
       VALUES ($1,$2::date,$3::date,$4,$5,$6,$7,$8)
       RETURNING *`,
      [req.user.sub, d.startDate, d.endDate || null, d.cycleLengthDays || null, d.periodLengthDays || null, isIrregular, d.flowSummary, notesEnc]
    );

    await query(
      'UPDATE users SET last_period_date = GREATEST(COALESCE(last_period_date, $1::date), $1::date), updated_at = NOW() WHERE id = $2',
      [d.startDate, req.user.sub]
    );

    return res.status(201).json({ cycle: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.get('/symptoms', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT * FROM symptom_logs WHERE user_id = $1 ORDER BY log_date DESC LIMIT 90',
      [req.user.sub]
    );
    return res.json({
      logs: rows.map((r) => ({
        id: r.id,
        logDate: r.log_date,
        cycleDay: r.cycle_day,
        phase: r.phase,
        painLevel: r.pain_level,
        flowIntensity: r.flow_intensity,
        mood: r.mood,
        energyLevel: r.energy_level,
        symptoms: r.symptoms || [],
        irregularFlag: r.irregular_flag,
        privateNotes: r.sensitive_payload_enc ? decryptField(r.sensitive_payload_enc, true)?.notes : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/symptoms', requireAuth, async (req, res, next) => {
  try {
    const parsed = symptomLogSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid symptom log', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const { rows: uRows } = await query(
      'SELECT last_period_date, average_cycle_length, average_period_length FROM users WHERE id = $1',
      [req.user.sub]
    );
    const cycleState = calculateCycleState(
      uRows[0]?.last_period_date,
      uRows[0]?.average_cycle_length || 28,
      uRows[0]?.average_period_length || 5
    );

    const payloadEnc = encryptField({ notes: d.privateNotes || '', loggedAt: new Date().toISOString() });

    const { rows } = await query(
      `INSERT INTO symptom_logs (
        user_id, log_date, cycle_day, phase, pain_level, flow_intensity, mood,
        energy_level, symptoms, irregular_flag, sensitive_payload_enc
      ) VALUES ($1,$2::date,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (user_id, log_date) DO UPDATE SET
        pain_level = EXCLUDED.pain_level,
        flow_intensity = EXCLUDED.flow_intensity,
        mood = EXCLUDED.mood,
        energy_level = EXCLUDED.energy_level,
        symptoms = EXCLUDED.symptoms,
        irregular_flag = EXCLUDED.irregular_flag,
        sensitive_payload_enc = EXCLUDED.sensitive_payload_enc,
        updated_at = NOW()
      RETURNING *`,
      [
        req.user.sub,
        d.logDate,
        cycleState.cycleDay,
        cycleState.phase,
        d.painLevel,
        d.flowIntensity,
        d.mood || 'calm',
        d.energyLevel,
        d.symptoms,
        d.irregularFlag,
        payloadEnc,
      ]
    );

    return res.status(201).json({
      log: {
        ...rows[0],
        privateNotes: d.privateNotes || null,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
