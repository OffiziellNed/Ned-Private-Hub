// ============================================================
// Keamanan Ned Private Hub
// - PIN dicek di server (env HUB_PIN), bukan di kode yang bisa dilihat orang
// - Setelah PIN benar, browser dapat cookie httpOnly bertanda tangan (HUB_DB_KEY)
// - Data Supabase hanya bisa diambil lewat server ini; server menambahkan
//   header x-hub-key yang dicek oleh aturan RLS di database.
// ============================================================
import crypto from 'node:crypto';

export const COOKIE = 'hub_session';
const MAX_AGE = 12 * 60 * 60; // 12 jam

function key() {
  const k = process.env.HUB_DB_KEY || '';
  if (k.length < 16) throw new Error('HUB_DB_KEY belum diatur');
  return k;
}
const sign = (data) => crypto.createHmac('sha256', key()).update(data).digest('base64url');

export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function makeSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function sessionCookie(token) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}

export function isUnlocked(req) {
  const raw = req.headers.get('cookie') || '';
  let token = null;
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === COOKIE) token = part.slice(i + 1).trim();
  }
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  let expected;
  try { expected = sign(payload); } catch { return false; }
  if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')).exp > Date.now(); } catch { return false; }
}

// Rem tebak-tebakan PIN (per server, best effort)
const fails = new Map();
export function isLocked(ip) { const f = fails.get(ip); return !!(f && f.until > Date.now()); }
export function noteFail(ip) {
  const f = fails.get(ip) || { n: 0, until: 0 };
  f.n += 1;
  if (f.n >= 5) { f.until = Date.now() + 15 * 60 * 1000; f.n = 0; }
  fails.set(ip, f);
}
export function clearFails(ip) { fails.delete(ip); }
