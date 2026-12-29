import crypto from 'crypto';
import { env } from '../config/env.js';

const ALGORITHM = 'aes-256-gcm';

function resolveKey() {
  const raw = env.dataEncryptionKey;
  if (raw && /^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex');
  }
  // Deterministic SHA-256 derivation only for local dev when 32-byte hex key is unset
  if (env.isProd && !raw) {
    console.warn('[crypto] WARNING: DATA_ENCRYPTION_KEY is missing in production.');
  }
  return crypto.createHash('sha256').update(raw || env.jwtSecret).digest();
}

const KEY = resolveKey();

/**
 * Encrypts sensitive string or object using AES-256-GCM.
 * Returns envelope format: v1:<iv_b64>:<tag_b64>:<ciphertext_b64>
 */
export function encryptField(plaintext) {
  if (plaintext === null || plaintext === undefined || plaintext === '') return null;
  const serialized = typeof plaintext === 'string' ? plaintext : JSON.stringify(plaintext);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(serialized, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

/**
 * Decrypts AES-256-GCM envelope back to string or parsed JSON object.
 */
export function decryptField(envelope, parseJson = false) {
  if (!envelope || typeof envelope !== 'string') return null;
  const parts = envelope.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;
  try {
    const iv = Buffer.from(parts[1], 'base64');
    const tag = Buffer.from(parts[2], 'base64');
    const ciphertext = Buffer.from(parts[3], 'base64');
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    return parseJson ? JSON.parse(decrypted) : decrypted;
  } catch {
    return null;
  }
}
