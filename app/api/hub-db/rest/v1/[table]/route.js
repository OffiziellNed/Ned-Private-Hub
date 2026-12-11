import { isUnlocked } from '../../../../../../lib/hub';

// Jembatan ke Supabase: browser tidak pernah bicara langsung ke database.
// Hanya tabel di bawah ini yang boleh, dan hanya setelah PIN benar.
export const dynamic = 'force-dynamic';

const TABLES = new Set(['angsuran_rumah', 'transaksi_keuangan', 'prompts_gallery', 'gemini_gallery', 'chatgpt_gallery', 'ourvid_codes', 'ourvid_activations']);
const PASS_HEADERS = ['accept', 'content-type', 'prefer', 'range', 'range-unit', 'accept-profile', 'content-profile'];

async function forward(req, ctx) {
  const { table } = await ctx.params;
  if (!TABLES.has(table)) return new Response(JSON.stringify({ message: 'Tabel tidak diizinkan' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  if (!isUnlocked(req)) return new Response(JSON.stringify({ message: 'PIN dibutuhkan' }), { status: 401, headers: { 'Content-Type': 'application/json' } });

  const base = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const hubKey = process.env.HUB_DB_KEY || '';
  if (!base || !anon || !hubKey) return new Response(JSON.stringify({ message: 'Server belum diatur' }), { status: 500, headers: { 'Content-Type': 'application/json' } });

  const url = new URL(req.url);
  const headers = { apikey: anon, 'x-hub-key': hubKey };
  if (!anon.startsWith('sb_')) headers.Authorization = `Bearer ${anon}`;
  for (const h of PASS_HEADERS) { const v = req.headers.get(h); if (v) headers[h] = v; }

  const init = { method: req.method, headers, cache: 'no-store' };
  if (!['GET', 'HEAD'].includes(req.method)) init.body = await req.text();
  const res = await fetch(`${base}/rest/v1/${table}${url.search}`, init);

  const out = new Headers({ 'Cache-Control': 'no-store' });
  for (const h of ['content-type', 'content-range', 'preference-applied']) { const v = res.headers.get(h); if (v) out.set(h, v); }
  const noBody = req.method === 'HEAD' || [204, 205, 304].includes(res.status);
  return new Response(noBody ? null : await res.text(), { status: res.status, headers: out });
}

export const GET = forward;
export const HEAD = forward;
export const POST = forward;
export const PATCH = forward;
export const PUT = forward;
export const DELETE = forward;
