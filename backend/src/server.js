import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import cycleRoutes from './routes/cycles.js';
import bookingRoutes from './routes/bookings.js';
import sosRoutes from './routes/sos.js';
import pcodRoutes from './routes/pcod.js';
import assistantRoutes from './routes/assistant.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Trust proxy headers on Render/Railway/Heroku for HTTPS detection & rate limiting
app.set('trust proxy', 1);

// Enforce HTTPS in production
if (env.isProd) {
  app.use((req, res, next) => {
    const proto = req.headers['x-forwarded-proto'];
    if (proto && proto !== 'https' && req.path !== '/api/health') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    next();
  });
}

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin) || env.allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      if (!env.isProd && origin.startsWith('http://localhost')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.isProd ? 'combined' : 'dev'));

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cycles', cycleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/pcod', pcodRoutes);
app.use('/api/assistant', assistantRoutes);

app.get('/', (_req, res) => {
  res.json({
    service: 'Nari Vita — Period Care First API',
    version: '1.0.0',
    health: '/api/health',
  });
});

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`[nari-vita-api] Running in ${env.nodeEnv} mode on port ${env.port}`);
});
