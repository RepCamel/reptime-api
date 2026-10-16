import {appVersion} from '../../../scripts/app-version';

const trimSlash = (s: string) => s.replace(/\/$/, '');

function positive(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw == null || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be a positive number`);
  return n;
}

function readEnv() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    isProduction,
    port: positive('PORT', 3200),
    host: process.env.HOST ?? (isProduction ? '0.0.0.0' : '127.0.0.1'),
    corsOrigin: process.env.CORS_ORIGIN ?? '*',
    sourceUrl: trimSlash(process.env.SOURCE_URL ?? 'https://reptime.help'),
    cacheTtlMs: positive('CACHE_TTL_SECONDS', 900) * 1000,
    fetchTimeoutMs: positive('FETCH_TIMEOUT_MS', 10_000),
  };
}

export const env = readEnv();
export const APP_VERSION = appVersion(new URL('../../..', import.meta.url).pathname, process.env.APP_VERSION);
