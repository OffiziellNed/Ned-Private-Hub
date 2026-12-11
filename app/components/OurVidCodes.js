'use client';

// Kelola kode aktivasi aplikasi OurVid.
// Data lewat server Hub (/api/hub-db) seperti menu lain, jadi hanya bisa dibuka setelah PIN benar.
// Catatan: Hub memakai Tailwind 2 dari CDN (tanpa warna amber/slate, nilai [..], dsb),
// jadi tampilan menu ini memakai CSS sendiri (kelas berawalan "ov-") di bawah.
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = typeof window !== 'undefined'
  ? createClient(`${window.location.origin}/api/hub-db/`, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_hub', {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;

const DURASI = [
  { label: '30 hari', days: 30 },
  { label: '3 bulan', days: 90 },
  { label: '6 bulan', days: 180 },
];

const JUMLAH_HP = [1, 2, 3];

const fmtTanggal = (iso) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

const durasiLabel = (days) => {
  if (days == null) return 'seumur hidup';
  if (days === 365) return '1 tahun';
  if (days >= 60 && days % 30 === 0) return `${days / 30} bulan`;
  return `${days} hari`;
};

function status(c) {
  if (c.revoked) return { text: 'Dicabut', tone: 'red' };
  if (c.expires_at && new Date(c.expires_at) <= new Date()) return { text: `Habis ${fmtTanggal(c.expires_at)}`, tone: 'amber' };
  if (!c.activated_at) return { text: `Belum dipakai${c.expires_at ? ` • s/d ${fmtTanggal(c.expires_at)}` : ''}`, tone: 'gray' };
  if (!c.expires_at) return { text: 'Aktif • seumur hidup', tone: 'green' };
  return { text: `Aktif s/d ${fmtTanggal(c.expires_at)}`, tone: 'green' };
}

function pesanWA(c) {
  return [
    'Halo! Terima kasih sudah membeli OurVid 🙏',
    '',
    `Kode aktivasi: ${c.code}`,
    c.expires_at
      ? `Masa aktif: ${durasiLabel(c.duration_days)} (sampai ${fmtTanggal(c.expires_at)})`
      : `Masa aktif: ${durasiLabel(c.duration_days)}`,
    `Bisa dipakai di ${c.max_devices} HP.`,
    '',
    'Cara pakai: buka OurVid, tap Download (atau ikon bintang), masukkan kode, lalu tekan Aktifkan.',
    'Jangan bagikan kode ini ke orang lain ya.',
  ].join('\n');
}

const Centang = ({ className = 'ov-check' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

const CSS = `
.ov-wrap{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:24px;color:#c9d1d9}
.ov-card{background:#161b22;border:1px solid #30363d;border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:18px}
.ov-h3{margin:0;font-size:18px;font-weight:700;color:#f0f6fc}
.ov-field{display:flex;flex-direction:column;gap:8px}
.ov-label{font-size:14px;color:#8b949e}
.ov-hint{font-size:12px;color:#6e7681}
.ov-input{width:100%;box-sizing:border-box;padding:12px 16px;border-radius:12px;border:1px solid #30363d;background:#0d1117;color:#c9d1d9;font-size:15px;outline:none}
.ov-input::placeholder{color:#484f58}
.ov-input:focus{border-color:#F7D876 !important;box-shadow:0 0 0 3px rgba(247,216,118,.15)}
.ov-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ov-opt{position:relative;padding:13px 8px;border-radius:12px;border:1px solid #30363d;background:#0d1117;color:#c9d1d9;font-size:15px;font-weight:600;cursor:pointer;transition:transform .12s,background .15s,border-color .15s,box-shadow .15s;-webkit-tap-highlight-color:transparent}
.ov-opt:hover{border-color:#6e7681}
.ov-opt:active{transform:scale(.95)}
.ov-opt.on{background:#F7D876;border-color:#F7D876;color:#3F4126;box-shadow:0 0 0 3px rgba(247,216,118,.25),0 6px 18px rgba(247,216,118,.18)}
.ov-check{position:absolute;top:6px;right:7px;width:14px;height:14px}
.ov-btn{border:none;border-radius:12px;padding:14px 16px;font-size:16px;font-weight:700;cursor:pointer;transition:transform .12s,background .15s,opacity .15s;-webkit-tap-highlight-color:transparent;width:100%}
.ov-btn:active{transform:scale(.98)}
.ov-btn:disabled{opacity:.6;cursor:default}
.ov-primary{background:#F7D876;color:#3F4126}
.ov-primary:hover{background:#fbe39a}
.ov-outline{background:transparent;color:#F7D876;border:1px solid rgba(247,216,118,.6);font-weight:600}
.ov-outline:hover{background:rgba(247,216,118,.08)}
.ov-ghost{background:transparent;color:#8b949e;font-weight:500;font-size:14px;padding:10px}
.ov-ghost:hover{color:#f0f6fc}
.ov-error{padding:12px 16px;border-radius:12px;background:rgba(248,81,73,.1);border:1px solid rgba(248,81,73,.4);color:#ff7b72;font-size:14px}
.ov-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.ov-summary{font-size:14px;color:#8b949e}
.ov-summary b{color:#3fb950;font-weight:600}
.ov-tools{display:flex;gap:8px}
.ov-search{padding:9px 12px;border-radius:10px;border:1px solid #30363d;background:#161b22;color:#c9d1d9;font-size:14px;outline:none;min-width:0}
.ov-sm{padding:7px 12px;border-radius:9px;border:1px solid #30363d;background:#21262d;color:#c9d1d9;font-size:13px;cursor:pointer;transition:background .15s,transform .12s}
.ov-sm:hover{background:#30363d}
.ov-sm:active{transform:scale(.96)}
.ov-sm.warn{color:#F7D876}
.ov-sm.danger{color:#ff7b72}
.ov-sm.danger:hover{background:rgba(248,81,73,.15)}
.ov-item{background:#161b22;border:1px solid #30363d;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px}
.ov-item-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.ov-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:2px;font-weight:700}
.ov-item-code{font-size:17px;color:#f0f6fc}
.ov-meta{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;color:#8b949e}
.ov-meta span b{color:#f0f6fc;font-weight:500}
.ov-hp{font-size:14px;color:#8b949e}
.ov-hp ul{margin:4px 0 0 18px;padding:0;list-style:disc}
.ov-actions{display:flex;flex-wrap:wrap;gap:8px}
.ov-badge{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid}
.ov-badge.green{background:rgba(63,185,80,.12);color:#56d364;border-color:rgba(63,185,80,.35)}
.ov-badge.amber{background:rgba(247,216,118,.12);color:#F7D876;border-color:rgba(247,216,118,.35)}
.ov-badge.red{background:rgba(248,81,73,.12);color:#ff7b72;border-color:rgba(248,81,73,.35)}
.ov-badge.gray{background:rgba(139,148,158,.12);color:#c9d1d9;border-color:rgba(139,148,158,.35)}
.ov-empty{font-size:14px;color:#6e7681;text-align:center;padding:24px 0}
.ov-backdrop{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(1,4,9,.78);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:ovFade .15s ease-out}
.ov-modal{width:100%;max-width:420px;box-sizing:border-box;background:#161b22;border:1px solid #30363d;border-radius:24px;padding:24px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.6);animation:ovPop .18s ease-out}
.ov-ok{width:56px;height:56px;border-radius:50%;background:#F7D876;color:#3F4126;display:flex;align-items:center;justify-content:center}
.ov-ok svg{width:28px;height:28px}
.ov-modal-title{margin:0;font-size:20px;font-weight:700;color:#f0f6fc}
.ov-modal-sub{margin:4px 0 0;font-size:14px;color:#8b949e}
.ov-codebox{width:100%;box-sizing:border-box;padding:16px 10px;border-radius:16px;background:#0d1117;border:1px solid rgba(247,216,118,.45);color:#F7D876;font-size:24px;word-break:break-all;user-select:all}
.ov-stats{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ov-stat{padding:10px;border-radius:12px;background:#0d1117;border:1px solid #30363d}
.ov-stat small{display:block;font-size:12px;color:#6e7681}
.ov-stat strong{display:block;font-size:15px;color:#f0f6fc;margin-top:2px}
.ov-modal-btns{width:100%;display:flex;flex-direction:column;gap:8px}
@keyframes ovFade{from{opacity:0}to{opacity:1}}
@keyframes ovPop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@media (max-width:520px){.ov-card{padding:18px}.ov-codebox{font-size:20px}.ov-tools{width:100%}.ov-search{flex:1}}
`;

export default function OurVidCodes() {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buyer, setBuyer] = useState('');
  const [note, setNote] = useState('');
  const [durasi, setDurasi] = useState(30);
  const [maxHp, setMaxHp] = useState(2);
  const [saving, setSaving] = useState(false);
  const [baru, setBaru] = useState(null);
  const [copied, setCopied] = useState('');
  const [cari, setCari] = useState('');

  async function load() {
    if (!supabase) return;
    setLoading(true);
    const { data, error: e } = await supabase
      .from('ourvid_codes')
      .select('*, ourvid_activations(id, device_name, first_seen, last_seen)')
      .order('id', { ascending: false });
    if (e) setError('Gagal memuat kode: ' + e.message);
    else { setCodes(data || []); setError(''); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  // Tutup popup dengan tombol Esc
  useEffect(() => {
    if (!baru) return;
    const onKey = (e) => { if (e.key === 'Escape') setBaru(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [baru]);

  async function buatKode(ev) {
    ev.preventDefault();
    if (!supabase || saving) return;
    setSaving(true);
    setError('');
    const { data, error: e } = await supabase
      .from('ourvid_codes')
      .insert({ buyer: buyer.trim() || null, note: note.trim() || null, duration_days: durasi, max_devices: maxHp })
      .select('*, ourvid_activations(id, device_name, first_seen, last_seen)')
      .single();
    setSaving(false);
    if (e) { setError('Gagal membuat kode: ' + e.message); return; }
    setBaru(data);
    setBuyer('');
    setNote('');
    setCodes((prev) => [data, ...prev]);
  }

  async function salin(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      window.prompt('Salin manual:', text);
    }
  }

  async function toggleCabut(c) {
    const yakin = c.revoked
      ? window.confirm(`Aktifkan lagi kode ${c.code}?`)
      : window.confirm(`Cabut kode ${c.code}? Aplikasi pembeli akan terkunci saat cek berikutnya.`);
    if (!yakin) return;
    const { error: e } = await supabase.from('ourvid_codes').update({ revoked: !c.revoked }).eq('id', c.id);
    if (e) setError('Gagal mengubah kode: ' + e.message);
    else load();
  }

  async function resetHp(c) {
    if (!window.confirm(`Hapus semua HP yang terdaftar di kode ${c.code}? Pembeli bisa mengaktifkan ulang di HP barunya.`)) return;
    const { error: e } = await supabase.from('ourvid_activations').delete().eq('code_id', c.id);
    if (e) setError('Gagal reset HP: ' + e.message);
    else load();
  }

  async function hapus(c) {
    if (!window.confirm(`Hapus kode ${c.code} selamanya? Ini tidak bisa dibatalkan.`)) return;
    const { error: e } = await supabase.from('ourvid_codes').delete().eq('id', c.id);
    if (e) setError('Gagal menghapus kode: ' + e.message);
    else { setCodes((prev) => prev.filter((x) => x.id !== c.id)); if (baru?.id === c.id) setBaru(null); }
  }

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return codes;
    return codes.filter((c) => [c.code, c.buyer, c.note].some((v) => (v || '').toLowerCase().includes(q)));
  }, [codes, cari]);

  const ringkas = useMemo(() => ({
    total: codes.length,
    aktif: codes.filter((c) => status(c).tone === 'green').length,
    belum: codes.filter((c) => !c.activated_at && !c.revoked).length,
  }), [codes]);

  return (
    <div className="ov-wrap">
      <style>{CSS}</style>

      {error && <div className="ov-error">{error}</div>}

      {/* BUAT KODE */}
      <form onSubmit={buatKode} className="ov-card">
        <h3 className="ov-h3">Buat kode baru</h3>

        <label className="ov-field">
          <span className="ov-label">Nama / kontak pembeli</span>
          <input className="ov-input" value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="mis. Budi • 0812xxxx" />
        </label>

        <div className="ov-field">
          <span className="ov-label">Masa aktif</span>
          <div className="ov-grid3" role="radiogroup" aria-label="Masa aktif">
            {DURASI.map((d) => (
              <button type="button" key={d.label} role="radio" aria-checked={durasi === d.days}
                onClick={() => setDurasi(d.days)} className={`ov-opt${durasi === d.days ? ' on' : ''}`}>
                {d.label}
                {durasi === d.days && <Centang />}
              </button>
            ))}
          </div>
          <span className="ov-hint">Dihitung sejak kode dibuat (sekarang), memakai jam server.</span>
        </div>

        <div className="ov-field">
          <span className="ov-label">Maks. HP</span>
          <div className="ov-grid3" role="radiogroup" aria-label="Maksimal HP">
            {JUMLAH_HP.map((n) => (
              <button type="button" key={n} role="radio" aria-checked={maxHp === n}
                onClick={() => setMaxHp(n)} className={`ov-opt${maxHp === n ? ' on' : ''}`}>
                {n} HP
                {maxHp === n && <Centang />}
              </button>
            ))}
          </div>
        </div>

        <label className="ov-field">
          <span className="ov-label">Catatan (opsional)</span>
          <input className="ov-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="mis. bayar via QRIS" />
        </label>

        <button type="submit" disabled={saving} className="ov-btn ov-primary">
          {saving ? 'Membuat kode…' : 'Buat kode'}
        </button>
      </form>

      {/* DAFTAR KODE */}
      <div className="ov-field" style={{ gap: 12 }}>
        <div className="ov-bar">
          <div className="ov-summary">
            {ringkas.total} kode • <b>{ringkas.aktif} aktif</b> • {ringkas.belum} belum dipakai
          </div>
          <div className="ov-tools">
            <input className="ov-search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari kode / pembeli" />
            <button type="button" onClick={load} className="ov-sm">Muat ulang</button>
          </div>
        </div>

        {loading && <div className="ov-empty">Memuat kode…</div>}
        {!loading && tampil.length === 0 && <div className="ov-empty">Belum ada kode.</div>}

        {tampil.map((c) => {
          const st = status(c);
          const hp = c.ourvid_activations || [];
          return (
            <div key={c.id} className="ov-item">
              <div className="ov-item-top">
                <span className="ov-mono ov-item-code">{c.code}</span>
                <span className={`ov-badge ${st.tone}`}>{st.text}</span>
              </div>
              <div className="ov-meta">
                <span>Pembeli: <b>{c.buyer || '-'}</b></span>
                <span>Paket: <b>{durasiLabel(c.duration_days)}</b></span>
                <span>Dibuat: {fmtTanggal(c.created_at)}</span>
                {c.note && <span>Catatan: {c.note}</span>}
              </div>
              <div className="ov-hp">
                HP terdaftar: <b style={{ color: '#f0f6fc' }}>{hp.length}/{c.max_devices}</b>
                {hp.length > 0 && (
                  <ul>
                    {hp.map((h) => (
                      <li key={h.id}>{h.device_name || 'HP tanpa nama'} • terakhir cek {fmtTanggal(h.last_seen)}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="ov-actions">
                <button type="button" onClick={() => salin(c.code, `k${c.id}`)} className="ov-sm">
                  {copied === `k${c.id}` ? 'Tersalin ✓' : 'Salin kode'}
                </button>
                <button type="button" onClick={() => salin(pesanWA(c), `w${c.id}`)} className="ov-sm">
                  {copied === `w${c.id}` ? 'Tersalin ✓' : 'Salin pesan WA'}
                </button>
                {hp.length > 0 && (
                  <button type="button" onClick={() => resetHp(c)} className="ov-sm">Reset HP</button>
                )}
                <button type="button" onClick={() => toggleCabut(c)} className="ov-sm warn">
                  {c.revoked ? 'Aktifkan lagi' : 'Cabut kode'}
                </button>
                <button type="button" onClick={() => hapus(c)} className="ov-sm danger">Hapus</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* BOARD KODE BARU */}
      {baru && (
        <div className="ov-backdrop" onClick={() => setBaru(null)} role="dialog" aria-modal="true" aria-label="Kode baru">
          <div className="ov-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ov-ok"><Centang className="" /></div>
            <div>
              <h3 className="ov-modal-title">Kode berhasil dibuat</h3>
              {baru.buyer && <p className="ov-modal-sub">untuk {baru.buyer}</p>}
            </div>
            <div className="ov-codebox ov-mono">{baru.code}</div>
            <div className="ov-stats">
              <div className="ov-stat"><small>Paket</small><strong>{durasiLabel(baru.duration_days)}</strong></div>
              <div className="ov-stat"><small>Maks. HP</small><strong>{baru.max_devices} HP</strong></div>
            </div>
            {baru.expires_at && <p className="ov-hint" style={{ margin: 0 }}>Berlaku sampai {fmtTanggal(baru.expires_at)}</p>}
            <div className="ov-modal-btns">
              <button type="button" onClick={() => salin(baru.code, 'baru-kode')} className="ov-btn ov-primary">
                {copied === 'baru-kode' ? 'Tersalin ✓' : 'Salin kode'}
              </button>
              <button type="button" onClick={() => salin(pesanWA(baru), 'baru-wa')} className="ov-btn ov-outline">
                {copied === 'baru-wa' ? 'Tersalin ✓' : 'Salin pesan untuk WA'}
              </button>
              <button type="button" onClick={() => setBaru(null)} className="ov-btn ov-ghost">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
