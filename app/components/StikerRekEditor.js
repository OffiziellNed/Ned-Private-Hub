'use client';

// ============================================================
// Editor Sticker Rekening WhatsApp
// - Template: Model 3 in 1 (logo bank + nomor rekening + nama)
// - Objek bisa dipilih, digeser (drag), diubah ukurannya
// - Saat digeser, objek otomatis "nempel" ke tengah
// - Hasil disimpan sebagai PNG transparan
// ============================================================
import { useState, useEffect, useRef, useCallback } from 'react';

const W = 1200;
const H = 780;
const CX = W / 2;
const CY = H / 2;

const TEMPLATES = [{ id: '3in1', name: 'Model 3 in 1' }];

const FONTS = [
  { id: 'achtung', name: 'ACHTUNG! POLIZEI', family: 'AchtungPolizei', url: '/fonts/AchtungPolizei.otf' },
  { id: 'poppins', name: 'Poppins SemiBold', family: 'PoppinsSemiBoldHub', url: '/Poppins-SemiBold.ttf' },
  { id: 'arialblack', name: 'Arial Black', family: '"Arial Black", Arial, sans-serif', url: null },
];

// Warna bawaan tiap bank (bisa diubah lagi di editor)
const BANKS = [
  { id: 'BNI', name: 'BNI', logo: '/bank/BNI.png', logoH: 135, outer: '#1f6b86', accent: '#f15a23', fill: '#f4f8f8', number: '#0f6a87', nameColor: '#0f6a87' },
  { id: 'MANDIRI', name: 'Mandiri', logo: '/bank/MANDIRI.png', logoH: 120, outer: '#0b3d78', accent: '#ffffff', fill: '#eef5fb', number: '#0b3a6e', nameColor: '#0b3a6e' },
  { id: 'BSI', name: 'BSI', logo: '/bank/BSI.png', logoH: 175, outer: '#00a39d', accent: '#f7b731', fill: '#fffdf2', number: '#00a39d', nameColor: '#00a39d' },
];

const SNAP = 14; // jarak (px) supaya objek nempel ke garis tengah

function defaultLayout(bank) {
  return {
    logo: { x: CX, y: 215, size: bank.logoH },
    nomor: { x: CX, y: 430, size: 118 },
    nama: { x: CX, y: 580, size: 82 },
  };
}

// Bentuk sticker: superellipse (kotak bulat menggembung seperti contoh)
function blobPath(ctx, cx, cy, a, b, n) {
  ctx.beginPath();
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const x = cx + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const y = cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const fontFamilyOf = (id) => {
  const f = FONTS.find((x) => x.id === id) || FONTS[0];
  return f.url ? `"${f.family}"` : f.family;
};

export default function StikerRekEditor() {
  const canvasRef = useRef(null);
  const imgCache = useRef({});
  const boxes = useRef({});
  const drag = useRef(null);

  const [template, setTemplate] = useState('3in1');
  const [bankId, setBankId] = useState('BNI');
  const bank = BANKS.find((b) => b.id === bankId) || BANKS[0];
  const [fontId, setFontId] = useState('achtung');
  const [nomor, setNomor] = useState('0218.3549.86');
  const [nama, setNama] = useState('NOVILIS APRIANI');
  const [layout, setLayout] = useState(() => defaultLayout(BANKS[0]));
  const [colors, setColors] = useState({ outer: BANKS[0].outer, accent: BANKS[0].accent, fill: BANKS[0].fill, number: BANKS[0].number, nameColor: BANKS[0].nameColor });
  const [border, setBorder] = useState({ outer: 46, accent: 14, round: 3.4 });
  const [autoFit, setAutoFit] = useState(true);
  const [selected, setSelected] = useState('nomor');
  const [guides, setGuides] = useState({ v: false, h: false });
  const [, setTick] = useState(0); // paksa gambar ulang saat font/gambar selesai dimuat

  // Muat font
  useEffect(() => {
    FONTS.filter((f) => f.url).forEach((f) => {
      if (typeof FontFace === 'undefined') return;
      const ff = new FontFace(f.family, `url(${f.url})`);
      ff.load().then((loaded) => { document.fonts.add(loaded); setTick((t) => t + 1); }).catch(() => {});
    });
  }, []);

  // Muat logo bank
  useEffect(() => {
    BANKS.forEach((b) => {
      if (imgCache.current[b.id]) return;
      const img = new Image();
      img.onload = () => setTick((t) => t + 1);
      img.src = b.logo;
      imgCache.current[b.id] = img;
    });
  }, []);

  // Ganti bank -> warna & ukuran logo ikut bawaan bank
  const pilihBank = (id) => {
    const b = BANKS.find((x) => x.id === id);
    setBankId(id);
    setColors({ outer: b.outer, accent: b.accent, fill: b.fill, number: b.number, nameColor: b.nameColor });
    setLayout((l) => ({ ...l, logo: { ...l.logo, size: b.logoH } }));
  };

  const draw = useCallback((ctx, scale, showUi) => {
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // --- Bentuk sticker (3 lapis) ---
    const a = W / 2 - 14;
    const b = H / 2 - 14;
    const n = border.round;
    blobPath(ctx, CX, CY, a, b, n);
    ctx.fillStyle = colors.outer;
    ctx.fill();
    blobPath(ctx, CX, CY, a - border.outer, b - border.outer, n);
    ctx.fillStyle = colors.accent;
    ctx.fill();
    const ia = a - border.outer - border.accent;
    const ib = b - border.outer - border.accent;
    blobPath(ctx, CX, CY, ia, ib, n);
    ctx.fillStyle = colors.fill;
    ctx.fill();

    const maxTextW = ia * 2 * 0.9;
    const newBoxes = {};

    // --- Logo ---
    const img = imgCache.current[bankId];
    if (img && img.complete && img.naturalWidth) {
      const h = layout.logo.size;
      const w = (img.naturalWidth / img.naturalHeight) * h;
      const x = layout.logo.x - w / 2;
      const y = layout.logo.y - h / 2;
      ctx.drawImage(img, x, y, w, h);
      newBoxes.logo = { x, y, w, h };
    }

    // --- Teks ---
    const family = fontFamilyOf(fontId);
    const drawText = (key, text, color) => {
      if (!text) return;
      let size = layout[key].size;
      ctx.font = `${size}px ${family}`;
      let tw = ctx.measureText(text).width;
      if (autoFit && tw > maxTextW) {
        size = size * (maxTextW / tw);
        ctx.font = `${size}px ${family}`;
        tw = ctx.measureText(text).width;
      }
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, layout[key].x, layout[key].y);
      newBoxes[key] = { x: layout[key].x - tw / 2, y: layout[key].y - size * 0.55, w: tw, h: size * 1.1 };
    };
    drawText('nomor', nomor, colors.number);
    drawText('nama', nama, colors.nameColor);

    // --- Tampilan bantu (tidak ikut tersimpan) ---
    if (showUi) {
      boxes.current = newBoxes;
      const sel = newBoxes[selected];
      if (sel) {
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#a855f7';
        ctx.strokeRect(sel.x - 8, sel.y - 8, sel.w + 16, sel.h + 16);
        ctx.setLineDash([]);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ec4899';
      if (guides.v) { ctx.beginPath(); ctx.moveTo(CX, 0); ctx.lineTo(CX, H); ctx.stroke(); }
      if (guides.h) { ctx.beginPath(); ctx.moveTo(0, CY); ctx.lineTo(W, CY); ctx.stroke(); }
    }
    ctx.restore();
  }, [border, colors, layout, bankId, fontId, nomor, nama, autoFit, selected, guides]);

  // Gambar ulang setiap ada perubahan
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    draw(c.getContext('2d'), 1, true);
  });

  // --- Geser objek pakai mouse / jari ---
  const toCanvas = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onDown = (e) => {
    const p = toCanvas(e);
    const order = ['nama', 'nomor', 'logo'];
    const hit = order.find((k) => {
      const bx = boxes.current[k];
      return bx && p.x >= bx.x - 12 && p.x <= bx.x + bx.w + 12 && p.y >= bx.y - 12 && p.y <= bx.y + bx.h + 12;
    });
    if (!hit) return;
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
    const v = Math.abs(x - CX) < SNAP;
    const h = Math.abs(y - CY) < SNAP;
    if (v) x = CX;
    if (h) y = CY;
    setGuides({ v, h });
    setLayout((l) => ({ ...l, [key]: { ...l[key], x: Math.round(x), y: Math.round(y) } }));
  };
  const onUp = () => { drag.current = null; setGuides({ v: false, h: false }); };

  const setSize = (key, size) => setLayout((l) => ({ ...l, [key]: { ...l[key], size } }));
  const tengahkan = (key) => setLayout((l) => ({ ...l, [key]: { ...l[key], x: CX } }));
  const tengahkanSemua = () => setLayout((l) => ({ logo: { ...l.logo, x: CX }, nomor: { ...l.nomor, x: CX }, nama: { ...l.nama, x: CX } }));
  const rapikan = () => setLayout(defaultLayout(bank));

  const simpanPng = () => {
    const scale = 2;
    const c = document.createElement('canvas');
    c.width = W * scale;
    c.height = H * scale;
    draw(c.getContext('2d'), scale, false);
    const safe = (s) => s.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.download = `Stiker-${bank.name}-${safe(nama) || 'rekening'}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const OBJ = [
    { key: 'logo', label: 'Logo', min: 40, max: 320 },
    { key: 'nomor', label: 'Nomor', min: 30, max: 220 },
    { key: 'nama', label: 'Nama', min: 20, max: 180 },
  ];
  const inputCls = 'w-full border border-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-orange-500';
  const inputStyle = { backgroundColor: '#0B0F19', color: '#e2e8f0' };
  const label = 'text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5 block';
  const card = 'bg-[#111827] border border-slate-800 rounded-2xl p-4';

  return (
    <div className="flex flex-col lg:flex-row gap-5 w-full max-w-6xl mx-auto">
      {/* KANVAS */}
      <div className="flex-1 min-w-0">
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
      <div className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
        <div className={card}>
          <span className={label}>Template</span>
          <select value={template} onChange={(e) => setTemplate(e.target.value)} className={inputCls} style={inputStyle}>
            {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <span className={`${label} mt-4`}>Bank</span>
          <div className="grid grid-cols-3 gap-2">
            {BANKS.map((b) => (
              <button key={b.id} onClick={() => pilihBank(b.id)} className={`py-2 rounded-lg text-sm font-semibold border transition-colors ${bankId === b.id ? 'border-orange-500 bg-orange-500/15 text-orange-300' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}>{b.name}</button>
            ))}
          </div>
          <span className={`${label} mt-4`}>Font</span>
          <select value={fontId} onChange={(e) => setFontId(e.target.value)} className={inputCls} style={inputStyle}>
            {FONTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>

        <div className={card}>
          <span className={label}>Nomor Rekening</span>
          <input value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="0218.3549.86" className={inputCls} style={inputStyle} />
          <span className={`${label} mt-3`}>Nama</span>
          <input value={nama} onChange={(e) => setNama(e.target.value.toUpperCase())} placeholder="NAMA PEMILIK" className={inputCls} style={inputStyle} />
          <label className="flex items-center gap-2 mt-3 text-xs text-slate-400">
            <input type="checkbox" checked={autoFit} onChange={(e) => setAutoFit(e.target.checked)} />
            Teks otomatis mengecil kalau terlalu panjang
          </label>
        </div>

        <div className={card}>
          <span className={label}>Ukuran Objek</span>
          {OBJ.map((o) => (
            <div key={o.key} className={`mb-3 p-2 rounded-lg ${selected === o.key ? 'bg-purple-500/10 ring-1 ring-purple-500/40' : ''}`}>
              <div className="flex items-center justify-between mb-1">
                <button onClick={() => setSelected(o.key)} className="text-sm text-slate-300 font-medium">{o.label} <span className="text-slate-500 text-xs">{Math.round(layout[o.key].size)}</span></button>
                <button onClick={() => tengahkan(o.key)} className="text-[11px] px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300">Tengahkan</button>
              </div>
              <input type="range" min={o.min} max={o.max} value={layout[o.key].size} onChange={(e) => { setSelected(o.key); setSize(o.key, Number(e.target.value)); }} className="w-full accent-orange-500" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2 mt-1">
            <button onClick={tengahkanSemua} className="py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200">Tengahkan Semua</button>
            <button onClick={rapikan} className="py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200">Reset Posisi</button>
          </div>
        </div>

        <div className={card}>
          <span className={label}>Bingkai & Warna</span>
          {[
            ['outer', 'Bingkai luar'], ['accent', 'Garis dalam'], ['fill', 'Isi'], ['number', 'Nomor'], ['nameColor', 'Nama'],
          ].map(([k, t]) => (
            <div key={k} className="flex items-center justify-between py-1">
              <span className="text-sm text-slate-400">{t}</span>
              <input type="color" value={colors[k]} onChange={(e) => setColors({ ...colors, [k]: e.target.value })} className="w-10 h-7 rounded border border-slate-700 bg-transparent cursor-pointer" />
            </div>
          ))}
          {[
            ['outer', 'Tebal bingkai', 10, 90, 1], ['accent', 'Tebal garis dalam', 0, 40, 1], ['round', 'Bulat ↔ Kotak', 2, 8, 0.1],
          ].map(([k, t, mn, mx, st]) => (
            <div key={k} className="mt-2">
              <span className="text-xs text-slate-500">{t}</span>
              <input type="range" min={mn} max={mx} step={st} value={border[k]} onChange={(e) => setBorder({ ...border, [k]: Number(e.target.value) })} className="w-full accent-orange-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
