import dotenv from 'dotenv';
dotenv.config();

const parseOrigins = (raw) => {
  if (!raw) return ['http://localhost:5173', 'http://localhost:4173'];
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL),
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-nari-vita-secret-change-in-production-min-32-chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dataEncryptionKey: process.env.DATA_ENCRYPTION_KEY || '',
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  llmApiKey: process.env.LLM_API_KEY || '',
  llmModel: process.env.LLM_MODEL || 'gemini-2.0-flash',
};
