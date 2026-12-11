'use client';

// Kelola kode aktivasi aplikasi OurVid.
// Data lewat server Hub (/api/hub-db) seperti menu lain, jadi hanya bisa dibuka setelah PIN benar.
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

// Tombol pilihan: gelap seperti menu lain, yang dipilih kuning + centang + sedikit membesar
const pilihanCls = (aktif) =>
  `relative px-3 py-3 rounded-xl border text-sm font-semibold transition-all duration-150 active:scale-95 ${aktif
    ? 'bg-amber-400 text-[#3F4126] border-amber-300 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/20 scale-[1.02]'
    : 'bg-[#0B0F19] text-slate-300 border-slate-700 hover:border-slate-500 hover:bg-slate-900'}`;

const Centang = () => (
  <svg className="absolute top-1.5 right-1.5 w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
);

function status(c) {
  if (c.revoked) return { text: 'Dicabut', cls: 'bg-red-500/15 text-red-300 border-red-500/30' };
  if (c.expires_at && new Date(c.expires_at) <= new Date())
    return { text: `Habis ${fmtTanggal(c.expires_at)}`, cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
  if (!c.activated_at)
    return { text: `Belum dipakai${c.expires_at ? ` • s/d ${fmtTanggal(c.expires_at)}` : ''}`, cls: 'bg-slate-500/15 text-slate-300 border-slate-500/30' };
  if (!c.expires_at) return { text: 'Aktif • seumur hidup', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
  return { text: `Aktif s/d ${fmtTanggal(c.expires_at)}`, cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
}

function pesanWA(c) {
  return [
    'Halo! Terima kasih sudah membeli OurVid 🙏',
    '',
    `Kode aktivasi: ${c.code}`,
    c.expires_at ? `Masa aktif: ${durasiLabel(c.duration_days)} (sampai ${fmtTanggal(c.expires_at)})` : `Masa aktif: ${durasiLabel(c.duration_days)}`,
    `Bisa dipakai di ${c.max_devices} HP.`,
    '',
    'Cara pakai: buka OurVid, masukkan kode di layar "Aktivasi OurVid", lalu tekan Aktifkan.',
    'Jangan bagikan kode ini ke orang lain ya.',
  ].join('\n');
}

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
    return codes.filter((c) =>
      [c.code, c.buyer, c.note].some((v) => (v || '').toLowerCase().includes(q)));
  }, [codes, cari]);

  const ringkas = useMemo(() => ({
    total: codes.length,
    aktif: codes.filter((c) => status(c).text.startsWith('Aktif')).length,
    belum: codes.filter((c) => !c.activated_at && !c.revoked).length,
  }), [codes]);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
      )}

      {/* BUAT KODE */}
      <form onSubmit={buatKode} className="p-5 sm:p-6 rounded-2xl bg-[#111827] border border-slate-700/60 flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-slate-100">Buat kode baru</h3>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-400">Nama / kontak pembeli</span>
          <input value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="mis. Budi • 0812xxxx"
            className="px-4 py-3 rounded-xl bg-[#0B0F19] border border-slate-700 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400" />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-400">Masa aktif</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Masa aktif">
            {DURASI.map((d) => (
              <button type="button" key={d.label} role="radio" aria-checked={durasi === d.days}
                onClick={() => setDurasi(d.days)} className={pilihanCls(durasi === d.days)}>
                {d.label}
                {durasi === d.days && <Centang />}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">Dihitung sejak kode dibuat (sekarang), memakai jam server.</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-400">Maks. HP</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Maksimal HP">
            {JUMLAH_HP.map((n) => (
              <button type="button" key={n} role="radio" aria-checked={maxHp === n}
                onClick={() => setMaxHp(n)} className={pilihanCls(maxHp === n)}>
                {n} HP
                {maxHp === n && <Centang />}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-400">Catatan (opsional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="mis. bayar via QRIS"
            className="px-4 py-3 rounded-xl bg-[#0B0F19] border border-slate-700 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400" />
        </label>

        <button type="submit" disabled={saving}
          className="py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] disabled:opacity-60 text-[#3F4126] font-bold text-base transition-all">
          {saving ? 'Membuat kode…' : 'Buat kode'}
        </button>

      </form>

      {/* BOARD KODE BARU */}
      {baru && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setBaru(null)} role="dialog" aria-modal="true" aria-label="Kode baru">
          <div onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#111827] border border-slate-700 shadow-2xl p-6 flex flex-col items-center gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-amber-400 flex items-center justify-center text-[#3F4126]">
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100">Kode berhasil dibuat</h3>
              {baru.buyer && <p className="text-sm text-slate-400 mt-1">untuk {baru.buyer}</p>}
            </div>
            <div className="w-full py-4 px-3 rounded-2xl bg-[#0B0F19] border border-amber-400/40">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-amber-300 select-all break-all">{baru.code}</span>
            </div>
            <div className="w-full grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-[#0B0F19] border border-slate-700 py-2.5">
                <div className="text-slate-500 text-xs">Paket</div>
                <div className="text-slate-100 font-semibold">{durasiLabel(baru.duration_days)}</div>
              </div>
              <div className="rounded-xl bg-[#0B0F19] border border-slate-700 py-2.5">
                <div className="text-slate-500 text-xs">Maks. HP</div>
                <div className="text-slate-100 font-semibold">{baru.max_devices} HP</div>
              </div>
            </div>
            {baru.expires_at && (
              <p className="text-xs text-slate-400">Berlaku sampai {fmtTanggal(baru.expires_at)}</p>
            )}
            <div className="w-full flex flex-col gap-2">
              <button type="button" onClick={() => salin(baru.code, 'baru-kode')}
                className="py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-[#3F4126] font-bold transition-all">
                {copied === 'baru-kode' ? 'Tersalin ✓' : 'Salin kode'}
              </button>
              <button type="button" onClick={() => salin(pesanWA(baru), 'baru-wa')}
                className="py-3 rounded-xl border border-amber-400/60 text-amber-300 font-semibold hover:bg-amber-400/10 active:scale-[0.98] transition-all">
                {copied === 'baru-wa' ? 'Tersalin ✓' : 'Salin pesan untuk WA'}
              </button>
              <button type="button" onClick={() => setBaru(null)}
                className="py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DAFTAR KODE */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="text-sm text-slate-400">
            {ringkas.total} kode • <span className="text-emerald-300">{ringkas.aktif} aktif</span> • {ringkas.belum} belum dipakai
          </div>
          <div className="flex gap-2">
            <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari kode / pembeli"
              className="px-3 py-2 rounded-lg bg-[#111827] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400" />
            <button onClick={load} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-300">Muat ulang</button>
          </div>
        </div>

        {loading && <div className="text-sm text-slate-500 py-6 text-center">Memuat kode…</div>}
        {!loading && tampil.length === 0 && (
          <div className="text-sm text-slate-500 py-6 text-center">Belum ada kode.</div>
        )}

        {tampil.map((c) => {
          const st = status(c);
          const hp = c.ourvid_activations || [];
          return (
            <div key={c.id} className="p-4 rounded-2xl bg-[#111827] border border-slate-700/60 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <span className="font-mono text-lg font-bold tracking-wider text-slate-100">{c.code}</span>
                <span className={`px-2.5 py-1 rounded-full border text-xs font-medium ${st.cls}`}>{st.text}</span>
              </div>
              <div className="text-sm text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                <span>Pembeli: <span className="text-slate-200">{c.buyer || '-'}</span></span>
                <span>Paket: {durasiLabel(c.duration_days)}</span>
                <span>Dibuat: {fmtTanggal(c.created_at)}</span>
                {c.note && <span>Catatan: {c.note}</span>}
              </div>
              <div className="text-sm text-slate-400">
                HP terdaftar: <span className="text-slate-200">{hp.length}/{c.max_devices}</span>
                {hp.length > 0 && (
                  <ul className="mt-1 ml-4 list-disc text-slate-400">
                    {hp.map((h) => (
                      <li key={h.id}>{h.device_name || 'HP tanpa nama'} • terakhir cek {fmtTanggal(h.last_seen)}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => salin(c.code, `k${c.id}`)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                  {copied === `k${c.id}` ? 'Tersalin ✓' : 'Salin kode'}
                </button>
                <button onClick={() => salin(pesanWA(c), `w${c.id}`)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                  {copied === `w${c.id}` ? 'Tersalin ✓' : 'Salin pesan WA'}
                </button>
                {hp.length > 0 && (
                  <button onClick={() => resetHp(c)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">Reset HP</button>
                )}
                <button onClick={() => toggleCabut(c)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-amber-300">
                  {c.revoked ? 'Aktifkan lagi' : 'Cabut kode'}
                </button>
                <button onClick={() => hapus(c)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/60 text-xs text-red-300">Hapus</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
