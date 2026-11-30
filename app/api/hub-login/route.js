import { safeEqual, makeSession, sessionCookie, isLocked, noteFail, clearFails } from '../../../lib/hub';

export const dynamic = 'force-dynamic';

const json = (body, status, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (isLocked(ip)) return json({ ok: false, error: 'locked' }, 429);
  const pinAsli = process.env.HUB_PIN || '';
  if (!pinAsli || !process.env.HUB_DB_KEY) return json({ ok: false, error: 'not-configured' }, 500);
  let body = {};
  try { body = await req.json(); } catch {}
  if (!safeEqual(String(body.pin || ''), pinAsli)) {
    noteFail(ip);
    await new Promise(r => setTimeout(r, 400));
    return json({ ok: false }, 401);
  }
  clearFails(ip);
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(makeSession()) });
}
