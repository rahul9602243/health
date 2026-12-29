import { Router } from 'express';
import { checkDbHealth } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', async (_req, res) => {
  let db = { connected: false };
  try {
    db = await checkDbHealth();
  } catch (err) {
    db = { connected: false, error: err.message };
  }

  res.status(db.connected || !env.isProd ? 200 : 503).json({
    status: 'ok',
    service: 'nari-vita-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: db,
    features: {
      encryption: Boolean(env.dataEncryptionKey || !env.isProd),
      googleMaps: Boolean(env.googleMapsApiKey),
      llmAssistant: Boolean(env.llmApiKey),
    },
  });
});

export default router;
