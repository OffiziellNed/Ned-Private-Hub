'use client';

// ============================================================
// Editor Sticker Rekening WhatsApp
// - Template "Model 3 in 1": gambar dasar berisi 4 kolom
//   (3 rekening: logo bank + nomor, 1 nama pemilik)
// - Warna nomor rekening otomatis ikut warna bank-nya
// - Objek bisa dipilih, digeser, diubah ukurannya, otomatis nempel ke tengah
// - Hasil disimpan sebagai PNG transparan (resolusi asli template)
// ============================================================
import { useState, useEffect, useRef } from 'react';

const TEMPLATES = [
  {
    id: '3in1',
    name: 'Model 3 in 1',
    base: '/stiker/model-3in1.webp',
    w: 3125,
    h: 3125,
    // Posisi tengah tiap kolom (dibatasi garis putus-putus)
    rows: [
      { logoY: 300, nomorY: 585 },
      { logoY: 1075, nomorY: 1375 },
      { logoY: 1905, nomorY: 2205 },
    ],
    namaY: 2770,
    textMaxW: 2250,
  },
];

const FONTS = [
  { id: 'achtung', name: 'ACHTUNG! POLIZEI', family: 'AchtungPolizei', url: '/fonts/AchtungPolizei.otf' },
  { id: 'poppins', name: 'Poppins SemiBold', family: 'PoppinsSemiBoldHub', url: '/Poppins-SemiBold.ttf' },
  { id: 'arialblack', name: 'Arial Black', family: '"Arial Black", Arial, sans-serif', url: null },
];

// Warna diambil dari warna utama logo masing-masing bank
const BANKS = [
  { id: 'BNI', name: 'BNI', logo: '/bank/BNI.png', color: '#006584', logoScale: 1 },
  { id: 'MANDIRI', name: 'Mandiri', logo: '/bank/MANDIRI.png', color: '#003d79', logoScale: 1 },
  { id: 'BSI', name: 'BSI', logo: '/bank/BSI.png', color: '#00a39d', logoScale: 1.45 },
];
const bankOf = (id) => BANKS.find((b) => b.id === id);

const SNAP = 30;
const WARNA_STANDAR = '#808080'; // RGB 128, 128, 128
const DEFAULT_SIZE = { logo: 210, nomor: 260, nama: 210 };
const LABELS = { logo0: 'Logo 1', nomor0: 'Nomor 1', logo1: 'Logo 2', nomor1: 'Nomor 2', logo2: 'Logo 3', nomor2: 'Nomor 3', nama: 'Nama' };

function defaultLayout(t) {
  const l = {};
  t.rows.forEach((r, i) => {
    l[`logo${i}`] = { x: t.w / 2, y: r.logoY };
    l[`nomor${i}`] = { x: t.w / 2, y: r.nomorY };
  });
  l.nama = { x: t.w / 2, y: t.namaY };
  return l;
}

const fontFamilyOf = (id) => {
  const f = FONTS.find((x) => x.id === id) || FONTS[0];
  return f.url ? `"${f.family}"` : f.family;
};
const groupOf = (key) => (key.startsWith('logo') ? 'logo' : key.startsWith('nomor') ? 'nomor' : 'nama');

export default function StikerRekEditor() {
  const canvasRef = useRef(null);
  const imgCache = useRef({});
  const boxes = useRef({});
  const drag = useRef(null);

  const [templateId, setTemplateId] = useState('3in1');
  const tpl = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const W = tpl.w;
  const H = tpl.h;

  const [fontId, setFontId] = useState('achtung');
  const [rek, setRek] = useState([
    { bank: 'BNI', nomor: '0218.3549.86' },
    { bank: 'MANDIRI', nomor: '1850.0065.67751' },
    { bank: 'BSI', nomor: '7307.1346.88' },
  ]);
  const [nama, setNama] = useState('NOVILIS APRIANI');
  const [namaWarna, setNamaWarna] = useState('bank0'); // bank0 / bank1 / bank2 / custom
  const [namaCustom, setNamaCustom] = useState('#333333');
  const [ukuran, setUkuran] = useState(DEFAULT_SIZE);
  const [sizeKhusus, setSizeKhusus] = useState({}); // ukuran khusus per objek
  const [layout, setLayout] = useState(() => defaultLayout(TEMPLATES[0]));
  const [autoFit, setAutoFit] = useState(true);
  const [selected, setSelected] = useState(null);
  const [guides, setGuides] = useState({ v: false, h: false });
  const [, setTick] = useState(0);

  // Muat font
  useEffect(() => {
    FONTS.filter((f) => f.url).forEach((f) => {
      if (typeof FontFace === 'undefined') return;
      const ff = new FontFace(f.family, `url(${f.url})`);
      ff.load().then((loaded) => { document.fonts.add(loaded); setTick((t) => t + 1); }).catch(() => {});
    });
  }, []);

  // Muat gambar (template + logo bank)
  useEffect(() => {
    [...TEMPLATES.map((t) => t.base), ...BANKS.map((b) => b.logo)].forEach((src) => {
      if (imgCache.current[src]) return;
      const img = new Image();
      img.onload = () => setTick((t) => t + 1);
      img.src = src;
      imgCache.current[src] = img;
    });
  }, []);

  const warnaNama = () => {
    if (namaWarna === 'custom') return namaCustom;
    if (namaWarna === 'standar') return WARNA_STANDAR;
    const i = Number(namaWarna.replace('bank', ''));
    return bankOf(rek[i]?.bank)?.color || namaCustom;
  };
  const sizeOf = (key) => sizeKhusus[key] ?? ukuran[groupOf(key)];

  const draw = (ctx, showUi) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const ready = (img) => img && img.complete && img.naturalWidth;
    const base = imgCache.current[tpl.base];
    if (ready(base)) ctx.drawImage(base, 0, 0, W, H);

    const family = fontFamilyOf(fontId);
    const newBoxes = {};

    const drawText = (key, text, color) => {
      if (!text) return;
      let size = sizeOf(key);
      ctx.font = `${size}px ${family}`;
      let tw = ctx.measureText(text).width;
      if (autoFit && tw > tpl.textMaxW) {
        size = size * (tpl.textMaxW / tw);
        ctx.font = `${size}px ${family}`;
        tw = ctx.measureText(text).width;
      }
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, layout[key].x, layout[key].y);
      newBoxes[key] = { x: layout[key].x - tw / 2, y: layout[key].y - size * 0.55, w: tw, h: size * 1.1 };
    };

    rek.forEach((r, i) => {
      const b = bankOf(r.bank);
      if (!b) return; // kolom tidak dipakai
      const img = imgCache.current[b.logo];
      const lk = `logo${i}`;
      if (ready(img)) {
        const h = sizeOf(lk) * b.logoScale;
        const w = (img.naturalWidth / img.naturalHeight) * h;
        const x = layout[lk].x - w / 2;
        const y = layout[lk].y - h / 2;
        ctx.drawImage(img, x, y, w, h);
        newBoxes[lk] = { x, y, w, h };
      }
      drawText(`nomor${i}`, r.nomor, b.color);
    });
    drawText('nama', nama, warnaNama());

    if (showUi) {
      boxes.current = newBoxes;
      const sel = selected && newBoxes[selected];
      if (sel) {
        ctx.setLineDash([24, 18]);
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#a855f7';
        ctx.strokeRect(sel.x - 18, sel.y - 18, sel.w + 36, sel.h + 36);
        ctx.setLineDash([]);
      }
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ec4899';
      if (guides.v) { ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); }
      if (guides.h) { ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); }
    }
    ctx.restore();
  };

  // Gambar ulang setiap ada perubahan
  useEffect(() => {
    const c = canvasRef.current;
    if (c) draw(c.getContext('2d'), true);
  });

  // --- Geser objek (mouse / jari) ---
  const toCanvas = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onDown = (e) => {
    const p = toCanvas(e);
    const pad = 30;
    const hit = Object.keys(boxes.current).reverse().find((k) => {
      const bx = boxes.current[k];
      return p.x >= bx.x - pad && p.x <= bx.x + bx.w + pad && p.y >= bx.y - pad && p.y <= bx.y + bx.h + pad;
    });
    if (!hit) { setSelected(null); return; }
    setSelected(hit);
    drag.current = { key: hit, dx: p.x - layout[hit].x, dy: p.y - layout[hit].y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const p = toCanvas(e);
    const { key, dx, dy } = drag.current;
    let x = p.x - dx;
    let y = p.y - dy;
    const v = Math.abs(x - W / 2) < SNAP;
    const h = Math.abs(y - H / 2) < SNAP;
    if (v) x = W / 2;
    if (h) y = H / 2;
    setGuides({ v, h });
    setLayout((l) => ({ ...l, [key]: { x: Math.round(x), y: Math.round(y) } }));
  };
  const onUp = () => { drag.current = null; setGuides({ v: false, h: false }); };

  const tengahkanSemua = () => setLayout((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, { ...v, x: W / 2 }])));
  const reset = () => { setLayout(defaultLayout(tpl)); setSizeKhusus({}); setUkuran(DEFAULT_SIZE); };
  const geserLogo = (i, dy) => {
    const key = `logo${i}`;
    setSelected(key);
    setLayout((l) => ({ ...l, [key]: { ...l[key], y: l[key].y + dy } }));
  };
  const setRekField =(i, field, value) => setRek((list) => list.map((r, j) => (j === i ? { ...r, [field]: value } : r)));
  const setUkuranGrup = (k, v) => {
    setUkuran((u) => ({ ...u, [k]: v }));
    setSizeKhusus((o) => Object.fromEntries(Object.entries(o).filter(([key]) => groupOf(key) !== k)));
  };

  const simpanPng = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d'), false);
    const safe = (s) => s.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.download = `Stiker-3in1-${safe(nama) || 'rekening'}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const inputCls = 'w-full min-w-0 border border-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-orange-500';
  const inputStyle = { backgroundColor: '#0B0F19', color: '#e2e8f0' };
  const label = 'text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5 block';
  const card = 'bg-[#111827] border border-slate-800 rounded-2xl p-4';
  const btn = 'py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200';

  return (
    <div className="flex flex-col lg:flex-row gap-5 w-full max-w-6xl mx-auto">
      {/* KANVAS */}
      <div className="flex-1 min-w-0 lg:max-w-[600px]">
        <div className="rounded-2xl border border-slate-800 p-3 sm:p-5" style={{ backgroundColor: '#0B0F19', backgroundImage: 'linear-gradient(45deg,#111827 25%,transparent 25%),linear-gradient(-45deg,#111827 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#111827 75%),linear-gradient(-45deg,transparent 75%,#111827 75%)', backgroundSize: '24px 24px', backgroundPosition: '0 0,0 12px,12px -12px,-12px 0' }}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="w-full h-auto cursor-move select-none"
            style={{ touchAction: 'none' }}
          />
        </div>
        <p className="text-[11px] text-slate-500 mt-2 text-center">Klik objek untuk memilih, geser untuk memindah. Objek otomatis nempel ke tengah (garis pink).</p>
        <button onClick={simpanPng} className="mt-4 w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold transition-colors flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" /></svg>
          Simpan PNG
        </button>
      </div>

      {/* PANEL PENGATURAN */}
      <div className="w-full lg:flex-1 min-w-0 flex flex-col gap-4">
        <div className={card}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>Template</span>
              <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} className={inputCls} style={inputStyle}>
                {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <span className={label}>Font</span>
              <select value={fontId} onChange={(e) => setFontId(e.target.value)} className={inputCls} style={inputStyle}>
                {FONTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className={card}>
          <span className={label}>Data Rekening (warna font ikut bank)</span>
          {rek.map((r, i) => (
            <div key={i} className="flex gap-2 mb-2 items-center">
              <span className="w-4 h-4 rounded-full shrink-0 border border-slate-600" style={{ backgroundColor: bankOf(r.bank)?.color || 'transparent' }} />
              <select value={r.bank} onChange={(e) => setRekField(i, 'bank', e.target.value)} className="w-28 shrink-0 border border-slate-700 text-sm rounded-lg px-2 py-2.5 outline-none focus:border-orange-500" style={inputStyle}>
                {BANKS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                <option value="">Kosong</option>
              </select>
              <input value={r.nomor} onChange={(e) => setRekField(i, 'nomor', e.target.value)} placeholder={`Nomor rekening ${i + 1}`} className={inputCls} style={inputStyle} />
            </div>
          ))}
          <span className={`${label} mt-4`}>Nama Pemilik Rekening</span>
          <input value={nama} onChange={(e) => setNama(e.target.value.toUpperCase())} placeholder="NAMA PEMILIK" className={inputCls} style={inputStyle} />
          <div className="flex gap-2 mt-2 items-center">
            <span className="text-xs text-slate-400 shrink-0">Warna nama</span>
            <select value={namaWarna} onChange={(e) => setNamaWarna(e.target.value)} className="flex-1 min-w-0 border border-slate-700 text-xs rounded-lg px-2 py-2 outline-none" style={inputStyle}>
              {rek.map((r, i) => <option key={i} value={`bank${i}`}>Ikut bank {i + 1}{bankOf(r.bank) ? ` (${bankOf(r.bank).name})` : ''}</option>)}
              <option value="standar">Standar (RGB 128, 128, 128)</option>
              <option value="custom">Bebas pilih warna</option>
            </select>
            {namaWarna === 'custom' && <input type="color" value={namaCustom} onChange={(e) => setNamaCustom(e.target.value)} className="w-10 h-8 rounded border border-slate-700 bg-transparent cursor-pointer" />}
          </div>
          <div className="flex gap-2 mt-2">
            <button onClick={() => setNamaWarna('standar')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-colors ${namaWarna === 'standar' ? 'border-orange-500 bg-orange-500/15 text-orange-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
              <span className="w-4 h-4 rounded-full border border-slate-500" style={{ backgroundColor: WARNA_STANDAR }} />
              Standar
            </button>
            <label className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${namaWarna === 'custom' ? 'border-orange-500 bg-orange-500/15 text-orange-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
              <span className="w-4 h-4 rounded-full border border-slate-500" style={{ background: namaWarna === 'custom' ? namaCustom : 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }} />
              Bebas pilih
              <input type="color" value={namaCustom} onChange={(e) => { setNamaCustom(e.target.value); setNamaWarna('custom'); }} onClick={() => setNamaWarna('custom')} className="sr-only" />
            </label>
          </div>
          <label className="flex items-center gap-2 mt-3 text-xs text-slate-400">
            <input type="checkbox" checked={autoFit} onChange={(e) => setAutoFit(e.target.checked)} />
            Teks otomatis mengecil kalau terlalu panjang
          </label>
        </div>

        <div className={card}>
          <span className={label}>Posisi Logo (Atas ↕ Bawah)</span>
          {tpl.rows.map((r, i) => {
            const key = `logo${i}`;
            const geser = layout[key].y - r.logoY;
            const aktif = !!bankOf(rek[i]?.bank);
            return (
              <div key={key} className={`mb-3 ${aktif ? '' : 'opacity-40 pointer-events-none'}`}>
                <div className="flex items-center justify-between text-sm text-slate-300 mb-1">
                  <span>Logo {i + 1}{bankOf(rek[i]?.bank) ? ` (${bankOf(rek[i].bank).name})` : ''}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => geserLogo(i, -10)} className="w-8 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200" title="Naik">▲</button>
                    <button onClick={() => geserLogo(i, 10)} className="w-8 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200" title="Turun">▼</button>
                    <button onClick={() => setLayout((l) => ({ ...l, [key]: { ...l[key], y: r.logoY } }))} className="px-2 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300">Reset</button>
                  </div>
                </div>
                <input type="range" min={-300} max={300} value={geser} onChange={(e) => { setSelected(key); setLayout((l) => ({ ...l, [key]: { ...l[key], y: r.logoY + Number(e.target.value) } })); }} className="w-full accent-orange-500" />
              </div>
            );
          })}
        </div>

        <div className={card}>
          <span className={label}>Ukuran Objek</span>
          {[['logo', 'Semua logo', 80, 450], ['nomor', 'Semua nomor', 80, 420], ['nama', 'Nama', 60, 360]].map(([k, t, mn, mx]) => (
            <div key={k} className="mb-2">
              <div className="flex justify-between text-sm text-slate-300"><span>{t}</span><span className="text-slate-500 text-xs">{ukuran[k]}</span></div>
              <input type="range" min={mn} max={mx} value={ukuran[k]} onChange={(e) => setUkuranGrup(k, Number(e.target.value))} className="w-full accent-orange-500" />
            </div>
          ))}

          {selected && (
            <div className="mt-2 p-3 rounded-lg bg-purple-500/10 ring-1 ring-purple-500/40">
              <div className="flex justify-between items-center text-sm text-purple-200 mb-1">
                <span>Dipilih: {LABELS[selected]}</span>
                <span className="text-xs">{Math.round(sizeOf(selected))}</span>
              </div>
              <input type="range" min={60} max={450} value={sizeOf(selected)} onChange={(e) => setSizeKhusus({ ...sizeKhusus, [selected]: Number(e.target.value) })} className="w-full accent-purple-500" />
              <button onClick={() => setLayout((l) => ({ ...l, [selected]: { ...l[selected], x: W / 2 } }))} className={`${btn} w-full mt-2`}>Tengahkan objek ini</button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-3">
            <button onClick={tengahkanSemua} className={btn}>Tengahkan Semua</button>
            <button onClick={reset} className={btn}>Reset Posisi & Ukuran</button>
          </div>
        </div>
      </div>
    </div>
  );
}
