import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { encryptField, decryptField } from '../utils/crypto.js';

const router = Router();

const createBookingSchema = z.object({
  bookingType: z.enum(['at_home', 'partner_gym']),
  guideId: z.string().uuid().optional(),
  gymId: z.string().uuid().optional(),
  slotId: z.string().uuid().optional(),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeWindow: z.string().min(3).max(40),
  address: z.string().max(400).optional(),
  focusArea: z.string().max(80).default('Cramp Relief & Mobility'),
  kitIncluded: z.boolean().default(true),
  notes: z.string().max(500).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['upcoming', 'completed', 'cancelled', 'rescheduled']),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeWindow: z.string().min(3).max(40).optional(),
});

// Public catalog: certified female guides in Jaipur
router.get('/guides', async (req, res, next) => {
  try {
    const city = req.query.city || 'Jaipur';
    const { rows } = await query(
      `SELECT id, full_name, specialty, certifications, experience_years, languages,
              city, service_areas, rating, completed_sessions, hourly_rate_inr, is_available
       FROM certified_guides WHERE LOWER(city) = LOWER($1) AND is_available = TRUE
       ORDER BY rating DESC`,
      [city]
    );
    return res.json({ guides: rows });
  } catch (err) {
    next(err);
  }
});

// Public catalog: partner women-only gyms with idle 11:00 AM - 3:00 PM slots
router.get('/gyms', async (req, res, next) => {
  try {
    const city = req.query.city || 'Jaipur';
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    const { rows: gyms } = await query(
      `SELECT * FROM partner_gyms WHERE LOWER(city) = LOWER($1) AND is_active = TRUE ORDER BY rating DESC`,
      [city]
    );

    const { rows: slots } = await query(
      `SELECT id, gym_id, slot_date, start_time, end_time, label, capacity, booked_count, is_period_friendly
       FROM gym_slots WHERE slot_date = $1::date ORDER BY start_time ASC`,
      [date]
    );

    const slotMap = {};
    for (const s of slots) {
      if (!slotMap[s.gym_id]) slotMap[s.gym_id] = [];
      slotMap[s.gym_id].push(s);
    }

    return res.json({
      date,
      gyms: gyms.map((g) => ({
        ...g,
        slots: slotMap[g.id] || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Authenticated: list user's bookings
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT b.*, g.full_name AS guide_name, g.specialty AS guide_specialty,
              pg.name AS gym_name, pg.locality AS gym_locality, pg.address AS gym_address
       FROM bookings b
       LEFT JOIN certified_guides g ON b.guide_id = g.id
       LEFT JOIN partner_gyms pg ON b.gym_id = pg.id
       WHERE b.user_id = $1
       ORDER BY b.scheduled_date DESC, b.created_at DESC`,
      [req.user.sub]
    );
    return res.json({
      bookings: rows.map((r) => ({
        ...r,
        address: r.address_enc ? decryptField(r.address_enc) : null,
        notes: r.notes_enc ? decryptField(r.notes_enc) : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Authenticated: create booking (enforces parent consent for teen users)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { rows: uRows } = await query(
      'SELECT is_minor, parent_consent_verified FROM users WHERE id = $1',
      [req.user.sub]
    );
    if (uRows[0]?.is_minor && !uRows[0]?.parent_consent_verified) {
      return res.status(403).json({
        error: 'Parent or guardian consent is required before booking sessions for teen accounts.',
        code: 'PARENT_CONSENT_REQUIRED',
      });
    }

    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid booking request', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    let amount = 499;

    if (d.bookingType === 'at_home' && d.guideId) {
      const g = await query('SELECT hourly_rate_inr FROM certified_guides WHERE id = $1', [d.guideId]);
      if (g.rows[0]) amount = g.rows[0].hourly_rate_inr;
    } else if (d.bookingType === 'partner_gym' && d.gymId) {
      const g = await query('SELECT price_per_slot_inr FROM partner_gyms WHERE id = $1', [d.gymId]);
      if (g.rows[0]) amount = g.rows[0].price_per_slot_inr;
      if (d.slotId) {
        await query('UPDATE gym_slots SET booked_count = LEAST(capacity, booked_count + 1) WHERE id = $1', [d.slotId]);
      }
    }

    const { rows } = await query(
      `INSERT INTO bookings (
        user_id, booking_type, guide_id, gym_id, slot_id, scheduled_date,
        time_window, address_enc, kit_included, focus_area, amount_inr, notes_enc
      ) VALUES ($1,$2,$3,$4,$5,$6::date,$7,$8,$9,$10,$11,$12)
      RETURNING *`,
      [
        req.user.sub,
        d.bookingType,
        d.guideId || null,
        d.gymId || null,
        d.slotId || null,
        d.scheduledDate,
        d.timeWindow,
        d.address ? encryptField(d.address) : null,
        d.kitIncluded,
        d.focusArea,
        amount,
        d.notes ? encryptField(d.notes) : null,
      ]
    );

    return res.status(201).json({ booking: rows[0] });
  } catch (err) {
    next(err);
  }
});

// Authenticated: cancel / reschedule / complete booking
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status update' });
    }
    const d = parsed.data;
    const { rows } = await query(
      `UPDATE bookings SET
        status = $1,
        scheduled_date = COALESCE($2::date, scheduled_date),
        time_window = COALESCE($3, time_window),
        updated_at = NOW()
      WHERE id = $4 AND user_id = $5
      RETURNING *`,
      [d.status, d.scheduledDate || null, d.timeWindow || null, req.params.id, req.user.sub]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Booking not found' });
    return res.json({ booking: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
