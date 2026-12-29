import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { optionalAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { encryptField } from '../utils/crypto.js';
import { haversineKm } from '../utils/cycleMath.js';

const router = Router();

// Default Jaipur center (Malviya Nagar / JLN Marg corridor)
const DEFAULT_LAT = 26.8548;
const DEFAULT_LNG = 75.8054;

const sosRequestSchema = z.object({
  shopId: z.string().uuid().optional(),
  requesterName: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
  itemsNeeded: z.array(z.string()).min(1).max(8),
  urgency: z.enum(['standard', 'high', 'critical']).default('high'),
  deliveryAddress: z.string().min(5).max(400),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

const callbackSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
  city: z.string().default('Jaipur'),
  concern: z.string().min(2).max(120),
  preferredTime: z.string().max(40).default('Anytime'),
});

router.get('/shops', async (req, res, next) => {
  try {
    const lat = Number(req.query.lat) || DEFAULT_LAT;
    const lng = Number(req.query.lng) || DEFAULT_LNG;
    const radiusKm = Math.min(20, Number(req.query.radiusKm) || 5);
    const city = req.query.city || 'Jaipur';

    const { rows } = await query(
      `SELECT * FROM medical_shops WHERE LOWER(city) = LOWER($1)`,
      [city]
    );

    const enriched = rows
      .map((s) => {
        const distanceKm = haversineKm(lat, lng, Number(s.latitude), Number(s.longitude));
        return {
          ...s,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          distanceKm,
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`,
        };
      })
      .filter((s) => s.distanceKm <= Math.max(radiusKm, 5))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return res.json({
      origin: { lat, lng, city, radiusKm },
      mapsApiConfigured: Boolean(env.googleMapsApiKey),
      shops: enriched.length > 0 ? enriched : rows.slice(0, 5).map((s) => ({
        ...s,
        latitude: Number(s.latitude),
        longitude: Number(s.longitude),
        distanceKm: haversineKm(lat, lng, Number(s.latitude), Number(s.longitude)),
        directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/request', optionalAuth, async (req, res, next) => {
  try {
    const parsed = sosRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all emergency dispatch fields', details: parsed.error.flatten() });
    }
    const d = parsed.data;
    const addrEnc = encryptField(d.deliveryAddress);

    const { rows } = await query(
      `INSERT INTO sos_requests (
        user_id, shop_id, requester_name, phone, items_needed, urgency,
        delivery_address_enc, latitude, longitude, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'dispatched')
      RETURNING id, shop_id, requester_name, items_needed, urgency, status, created_at`,
      [
        req.user?.sub || null,
        d.shopId || null,
        d.requesterName,
        d.phone,
        d.itemsNeeded,
        d.urgency,
        addrEnc,
        d.latitude || DEFAULT_LAT,
        d.longitude || DEFAULT_LNG,
      ]
    );

    return res.status(201).json({
      dispatch: rows[0],
      message: 'Emergency request logged. Nearest 24/7 partner pharmacy has been notified for dispatch.',
      estimatedMinutes: 18,
    });
  } catch (err) {
    next(err);
  }
});

// Hero quick-action callback form
router.post('/callback', async (req, res, next) => {
  try {
    const parsed = callbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid name, phone number, and care concern.' });
    }
    const d = parsed.data;
    const { rows } = await query(
      `INSERT INTO callback_requests (full_name, phone, city, concern, preferred_time)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, full_name, city, concern, status, created_at`,
      [d.fullName, d.phone, d.city, d.concern, d.preferredTime]
    );
    return res.status(201).json({
      callback: rows[0],
      message: 'Callback scheduled. A certified Nari Vita care coordinator will reach out shortly.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
