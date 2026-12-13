'use client';

// ============================================================
// Editor Sticker Rekening WhatsApp
// - Template "Model 3 in 1": gambar dasar polos + 3 garis putus-putus
//   (3 rekening: logo bank + nomor, 1 nama pemilik)
// - Template "Model A": 1 rekening, bingkai ikut bank yang dipilih
// - Warna nomor rekening otomatis ikut warna bank-nya
// - Tiap logo, nomor, garis, dan nama bisa diatur sendiri-sendiri
// - Objek bisa digeser langsung di gambar, otomatis nempel ke tengah
// - Hasil disimpan sebagai PNG transparan (resolusi asli template)
// ============================================================
import { useState, useEffect, useRef } from 'react';

const TEMPLATES = [
  {
    id: '3in1',
    name: 'Model 3 in 1',
    base: '/stiker/base-polos.webp',
    garis: '/stiker/garis.png',
    w: 3125,
    h: 3125,
    // Titik tengah gambar base (bukan tengah kanvas)
    cx: 1565.5,
    cy: 1558.5,
    // Posisi awal tiap kolom
    rows: [
      { logoY: 270, nomorY: 590, garisY: 780 },
      { logoY: 1065, nomorY: 1385, garisY: 1606 },
      { logoY: 1890, nomorY: 2210, garisY: 2450 },
    ],
    namaY: 2775,
    textMaxW: 2700,
    snap: 30,
    size: { logo0: 210, logo1: 210, logo2: 210, nomor0: 335, nomor1: 335, nomor2: 335, nama: 280 },
    banks: ['BCA', 'BNI', 'BRI', 'MANDIRI', 'BSI'],
  },
  {
    id: 'modelA',
    name: 'Model A',
    // Bingkai beda untuk tiap bank: /stiker/model-a/<ID>.webp
    bases: Object.fromEntries(
      ['DANA', 'PEGADAIAN', 'SHOPEE', 'JENIUS', 'OVO', 'SEABANK', 'BTN', 'PERMATA', 'BANKDKI', 'BNI', 'BSI', 'BRI', 'CIMBNIAGA', 'MANDIRI', 'BCA', 'JAGO']
        .map((id) => [id, `/stiker/model-a/${id}.webp`])
    ),
    // Kanvas tetap 1146x1146; bingkai digambar lebih besar sampai
    // ~12px dari tepi kiri & kanan kanvas (file bingkai 2236x1508)
    w: 1146,
    h: 1146,
    cx: 573,
    cy: 573,
    baseRect: { x: -7.76, y: 180.98, w: 1162.55, h: 784.05 },
    rows: [{ logoY: 409, nomorY: 591 }],
    namaY: 742,
    textMaxW: 915,
    snap: 12,
    size: { logo0: 115, nomor0: 125, nama: 88 },
    banks: ['BCA', 'BNI', 'BRI', 'MANDIRI', 'BSI', 'CIMBNIAGA', 'PERMATA', 'BTN', 'BANKDKI', 'SEABANK', 'JAGO', 'JENIUS', 'DANA', 'OVO', 'SHOPEE', 'PEGADAIAN'],
    // Warna font = warna bingkai luar masing-masing bank
    warna: {
      BCA: '#1861ae', BNI: '#1d6a87', BRI: '#06529c', MANDIRI: '#0e4472', BSI: '#22a49d',
      CIMBNIAGA: '#781215', PERMATA: '#0f4f45', BTN: '#195882', BANKDKI: '#211e1f', SEABANK: '#eb6125', JAGO: '#231d1f', // Jago: font hitam sesuai garis bingkai
      JENIUS: '#09aed8', DANA: '#3986c7', OVO: '#4c3089', SHOPEE: '#ed4d2c', PEGADAIAN: '#20ad4b',
    },
  },
];

const FONTS = [
  { id: 'achtung', name: 'ACHTUNG! POLIZEI', family: 'AchtungPolizei', url: '/fonts/AchtungPolizei.otf' },
  { id: 'poppins', name: 'Poppins SemiBold', family: 'PoppinsSemiBoldHub', url: '/Poppins-SemiBold.ttf' },
  { id: 'arialblack', name: 'Arial Black', family: '"Arial Black", Arial, sans-serif', url: null },
];

// Warna diambil dari warna utama logo masing-masing bank
const BANKS = [
  { id: 'BCA', name: 'BCA', logo: '/bank/BCA.png', color: '#0060af', logoScale: 1 },
  { id: 'BNI', name: 'BNI', logo: '/bank/BNI.png', color: '#006584', logoScale: 1 },
  { id: 'BRI', name: 'BRI', logo: '/bank/BRI.png', color: '#00529c', logoScale: 1 },
  { id: 'MANDIRI', name: 'Mandiri', logo: '/bank/MANDIRI.png', color: '#003d79', logoScale: 1 },
  { id: 'BSI', name: 'BSI', logo: '/bank/BSI.png', color: '#00a39d', logoScale: 1.45 },
  // Logo belum ada (nanti ditambahkan di /public/bank lalu isi "logo")
  { id: 'CIMBNIAGA', name: 'CIMB Niaga', logo: null, color: '#781215', logoScale: 1 },
  { id: 'PERMATA', name: 'Permata', logo: null, color: '#0f4f45', logoScale: 1 },
  { id: 'BTN', name: 'BTN', logo: null, color: '#195882', logoScale: 1 },
  { id: 'BANKDKI', name: 'Bank DKI', logo: null, color: '#211e1f', logoScale: 1 },
  { id: 'SEABANK', name: 'SeaBank', logo: null, color: '#eb6125', logoScale: 1 },
  { id: 'JAGO', name: 'Jago', logo: '/bank/JAGO.png', color: '#231d1f', logoScale: 1.15 },
  { id: 'JENIUS', name: 'Jenius', logo: null, color: '#09aed8', logoScale: 1 },
  { id: 'DANA', name: 'DANA', logo: '/bank/DANA.png', color: '#3986c7', logoScale: 1 },
  { id: 'OVO', name: 'OVO', logo: null, color: '#4c3089', logoScale: 1 },
  { id: 'SHOPEE', name: 'Shopee', logo: null, color: '#ed4d2c', logoScale: 1 },
  { id: 'PEGADAIAN', name: 'Pegadaian', logo: null, color: '#20ad4b', logoScale: 1 },
];
const bankOf = (id) => BANKS.find((b) => b.id === id);

// Nomor rekening: hanya angka, otomatis diberi titik setiap 4 angka (0218.3549.86)
const formatNomor = (v) => String(v).replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1.');

const DOUBLE_TAP_MS = 350;
const handlesOf = (b) => [
  [b.x - 18, b.y - 18], [b.x + b.w + 18, b.y - 18],
  [b.x - 18, b.y + b.h + 18], [b.x + b.w + 18, b.y + b.h + 18],
];
const WARNA_STANDAR = '#808080'; // RGB 128, 128, 128

function defaultLayout(t) {
  const l = {};
  t.rows.forEach((r, i) => {
    l[`logo${i}`] = { x: t.cx, y: r.logoY };
    l[`nomor${i}`] = { x: t.cx, y: r.nomorY };
    if (r.garisY != null) l[`garis${i}`] = { x: t.cx, y: r.garisY };
  });
  l.nama = { x: t.cx, y: t.namaY };
  return l;
}

const fontFamilyOf = (id) => {
  const f = FONTS.find((x) => x.id === id) || FONTS[0];
  return f.url ? `"${f.family}"` : f.family;
};

// Pengatur ukuran: cukup digeser (drag), angkanya tampil di samping
function UkuranSlider({ label, value, onChange, min = 20, max = 1000, onReset }) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-300 tabular-nums w-10 text-right">{Math.round(value)}</span>
          {onReset && <button onClick={onReset} className="px-2 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300">Reset</button>}
        </div>
      </div>
      <input type="range" min={min} max={Math.max(max, value)} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-orange-500" />
    </div>
  );
}

// Pengatur posisi atas-bawah: ▲ ▼, slider, reset
function PosisiAtasBawah({ label, offset, onNudge, onSet, onReset, range = 400 }) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{label}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => onNudge(-10)} className="w-8 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200" title="Naik">▲</button>
          <button onClick={() => onNudge(10)} className="w-8 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200" title="Turun">▼</button>
          <button onClick={onReset} className="px-2 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300">Reset</button>
        </div>
      </div>
      <input type="range" min={-range} max={range} value={Math.max(-range, Math.min(range, offset))} onChange={(e) => onSet(Number(e.target.value))} className="w-full accent-orange-500" />
    </div>
  );
}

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
    { bank: 'MANDIRI', nomor: formatNomor('1850006567751') },
    { bank: 'BSI', nomor: '7307.1346.88' },
  ]);
  const [nama, setNama] = useState('NOVILIS APRIANI');
  const [titikOtomatis, setTitikOtomatis] = useState(true); // titik tiap 4 angka
  // Warna nomor per rekening: 'bank' (ikut bank) / 'standar' / 'custom'
  const [warnaNomor, setWarnaNomor] = useState([{ mode: 'bank', custom: '#333333' }, { mode: 'bank', custom: '#333333' }, { mode: 'bank', custom: '#333333' }]);
  const [namaWarna, setNamaWarna] = useState('bank0'); // bank0 / bank1 / bank2 / standar / custom
  const [namaCustom, setNamaCustom] = useState('#333333');
  const [ukuran, setUkuran] = useState(TEMPLATES[0].size);
  // Rekening yang dipakai template aktif (3 in 1 = 3, Model A = 1)
  const rekAktif = rek.slice(0, tpl.rows.length);
  const warnaBank = (id) => tpl.warna?.[id] || bankOf(id)?.color;
  const warnaNomorOf = (i) => {
    const w = warnaNomor[i] || { mode: 'bank' };
    if (w.mode === 'custom') return w.custom;
    if (w.mode === 'standar') return WARNA_STANDAR;
    return warnaBank(rekAktif[i]?.bank) || WARNA_STANDAR;
  };
  const setWarnaNomorField = (i, field, value) => setWarnaNomor((list) => list.map((w, j) => (j === i ? { ...w, [field]: value } : w)));
  const ubahNomor = (i, v) => setRekField(i, 'nomor', titikOtomatis ? formatNomor(v) : v);
  const gantiTitikOtomatis = (aktif) => {
    setTitikOtomatis(aktif);
    if (aktif) setRek((list) => list.map((r) => ({ ...r, nomor: formatNomor(r.nomor) })));
  };
  const baseSrc = tpl.bases ? tpl.bases[rekAktif[0]?.bank] : tpl.base;
  const ui = W / 3125; // skala garis bantu supaya sama besar di semua template
  const langkah = Math.max(0.2, ui); // tombol ▲▼ geser 10px di 3 in 1, ±4px di Model A

  const gantiTemplate = (id) => {
    const t = TEMPLATES.find((x) => x.id === id) || TEMPLATES[0];
    setTemplateId(t.id);
    setLayout(defaultLayout(t));
    setUkuran(t.size);
    setSelected(null);
    // bank yang tidak tersedia di template baru diganti bank pertama template itu
    setRek((list) => list.map((r, i) => (r.bank === '' && t.rows.length > 1 && i > 0) || t.banks.includes(r.bank) ? r : { ...r, bank: t.banks[0] }));
    if (namaWarna.startsWith('bank') && Number(namaWarna.slice(4)) >= t.rows.length) setNamaWarna('bank0');
  };
  const [layout, setLayout] = useState(() => defaultLayout(TEMPLATES[0]));
  const [autoFit, setAutoFit] = useState(false);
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

  const muatGambar = (src) => {
    if (!src || imgCache.current[src]) return;
    const img = new Image();
    img.onload = () => setTick((t) => t + 1);
    img.src = src;
    imgCache.current[src] = img;
  };

  // Muat gambar (template, garis, logo bank)
  useEffect(() => {
    [...TEMPLATES.flatMap((t) => [t.base, t.garis]), ...BANKS.map((b) => b.logo)].forEach(muatGambar);
  }, []);

  // Bingkai Model A dimuat hanya saat bank-nya dipilih (filenya besar)
  useEffect(() => { muatGambar(baseSrc); }, [baseSrc]);

  const warnaNama = () => {
    if (namaWarna === 'custom') return namaCustom;
    if (namaWarna === 'standar') return WARNA_STANDAR;
    const i = Number(namaWarna.replace('bank', ''));
    return warnaBank(rekAktif[i]?.bank) || WARNA_STANDAR;
  };

  // Kotak pegangan selalu sekitar 16px di layar, berapa pun lebar kanvas yang tampil
  const handlePx = () => {
    const c = canvasRef.current;
    const lebar = c ? c.getBoundingClientRect().width : 0;
    return lebar ? Math.max(40 * ui, (16 * W) / lebar) : 64 * ui;
  };

  const draw = (ctx, showUi) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const ready = (img) => img && img.complete && img.naturalWidth;
    const base = imgCache.current[baseSrc];
    if (ready(base)) {
      const r = tpl.baseRect || { x: 0, y: 0, w: W, h: H };
      ctx.drawImage(base, r.x, r.y, r.w, r.h);
    }

    const newBoxes = {};

    // --- Garis putus-putus ---
    const garis = tpl.garis && imgCache.current[tpl.garis];
    if (ready(garis)) {
      tpl.rows.forEach((_, i) => {
        const k = `garis${i}`;
        const w = garis.naturalWidth;
        const h = garis.naturalHeight;
        const x = layout[k].x - w / 2;
        const y = layout[k].y - h / 2;
        ctx.drawImage(garis, x, y, w, h);
        newBoxes[k] = { x: x + 247, y: y - 10, w: w - 494, h: h + 20 };
      });
    }

    const family = fontFamilyOf(fontId);
    const drawText = (key, text, color) => {
      if (!text) return;
      let size = ukuran[key];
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
      // Rata tengah berdasarkan bentuk huruf yang terlihat, bukan lebar kotak font
      const m = ctx.measureText(text);
      const kiri = m.actualBoundingBoxLeft ?? tw / 2;
      const kanan = m.actualBoundingBoxRight ?? tw / 2;
      const geser = (kanan - kiri) / 2;
      ctx.fillText(text, layout[key].x - geser, layout[key].y);
      newBoxes[key] = { x: layout[key].x - (kiri + kanan) / 2, y: layout[key].y - size * 0.55, w: kiri + kanan, h: size * 1.1 };
    };

    rekAktif.forEach((r, i) => {
      const b = bankOf(r.bank);
      if (!b) return; // kolom tidak dipakai
      const img = b.logo && imgCache.current[b.logo]; // bank tanpa logo: logo dilewati
      const lk = `logo${i}`;
      if (ready(img)) {
        const h = ukuran[lk] * b.logoScale;
        const w = (img.naturalWidth / img.naturalHeight) * h;
        const x = layout[lk].x - w / 2;
        const y = layout[lk].y - h / 2;
        ctx.drawImage(img, x, y, w, h);
        newBoxes[lk] = { x, y, w, h };
      }
      drawText(`nomor${i}`, r.nomor, warnaNomorOf(i));
    });
    drawText('nama', nama, warnaNama());

    if (showUi) {
      boxes.current = newBoxes;
      const sel = selected && newBoxes[selected];
      if (sel) {
        ctx.setLineDash([24 * ui, 18 * ui]);
        ctx.lineWidth = Math.max(2, 7 * ui);
        ctx.strokeStyle = '#a855f7';
        ctx.strokeRect(sel.x - 18 * ui, sel.y - 18 * ui, sel.w + 36 * ui, sel.h + 36 * ui);
        ctx.setLineDash([]);
        // Pegangan di 4 sudut untuk besar-kecilkan objek (garis tidak bisa di-resize)
        if (!selected.startsWith('garis')) {
          const HANDLE = handlePx();
          handlesOf(sel).forEach(([hx, hy]) => {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = HANDLE / 6;
            ctx.fillRect(hx - HANDLE / 2, hy - HANDLE / 2, HANDLE, HANDLE);
            ctx.strokeRect(hx - HANDLE / 2, hy - HANDLE / 2, HANDLE, HANDLE);
          });
        }
      }
      ctx.lineWidth = Math.max(2, 5 * ui);
      ctx.strokeStyle = '#ec4899';
      if (guides.v) { ctx.beginPath(); ctx.moveTo(tpl.cx, 0); ctx.lineTo(tpl.cx, H); ctx.stroke(); }
      if (guides.h) { ctx.beginPath(); ctx.moveTo(0, tpl.cy); ctx.lineTo(W, tpl.cy); ctx.stroke(); }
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
  const pointers = useRef(new Map());
  const lastTap = useRef({ key: null, time: 0 });

  const hitTest = (p) => {
    const pad = 30;
    return Object.keys(boxes.current).reverse().find((k) => {
      const bx = boxes.current[k];
      return p.x >= bx.x - pad && p.x <= bx.x + bx.w + pad && p.y >= bx.y - pad && p.y <= bx.y + bx.h + pad;
    });
  };
  const bisaResize = (key) => key && !key.startsWith('garis');
  const pusatBox = (key) => { const b = boxes.current[key]; return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
  const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const tengahkan = (key) => setLayout((l) => ({ ...l, [key]: { ...l[key], x: tpl.cx } }));

  const onDown = (e) => {
    const p = toCanvas(e);
    pointers.current.set(e.pointerId, p);
    e.currentTarget.setPointerCapture?.(e.pointerId);

    // Dua jari di layar: cubit (pinch) untuk besar-kecilkan objek terpilih
    if (pointers.current.size === 2 && bisaResize(selected) && boxes.current[selected]) {
      const [a, b] = [...pointers.current.values()];
      drag.current = { mode: 'pinch', key: selected, d0: Math.max(1, jarak(a, b)), s0: ukuran[selected] };
      return;
    }

    // Pegangan sudut objek terpilih: tarik untuk besar-kecilkan
    const sel = selected && boxes.current[selected];
    if (sel && bisaResize(selected)) {
      const HANDLE = handlePx();
      const kena = handlesOf(sel).some(([hx, hy]) => Math.abs(p.x - hx) <= HANDLE && Math.abs(p.y - hy) <= HANDLE);
      if (kena) {
        const c = pusatBox(selected);
        drag.current = { mode: 'resize', key: selected, c, d0: Math.max(1, jarak(p, c)), s0: ukuran[selected] };
        return;
      }
    }

    const hit = hitTest(p);
    if (!hit) { setSelected(null); drag.current = null; return; }
    setSelected(hit);

    // Klik / tap 2x: objek langsung ke tengah gambar base
    const now = Date.now();
    if (lastTap.current.key === hit && now - lastTap.current.time < DOUBLE_TAP_MS) {
      tengahkan(hit);
      lastTap.current = { key: null, time: 0 };
      drag.current = null;
      return;
    }
    lastTap.current = { key: hit, time: now };
    drag.current = { mode: 'move', key: hit, dx: p.x - layout[hit].x, dy: p.y - layout[hit].y };
  };
  const onMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = toCanvas(e);
    pointers.current.set(e.pointerId, p);
    const d = drag.current;
    if (!d) return;

    if (d.mode === 'pinch') {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      setUk(d.key, Math.max(10, Math.round(d.s0 * (jarak(a, b) / d.d0))));
      return;
    }
    if (d.mode === 'resize') {
      setUk(d.key, Math.max(10, Math.round(d.s0 * (jarak(p, d.c) / d.d0))));
      return;
    }
    let x = d.key.startsWith('garis') ? tpl.cx : p.x - d.dx; // garis hanya naik-turun
    let y = p.y - d.dy;
    const v = Math.abs(x - tpl.cx) < tpl.snap;
    const h = Math.abs(y - tpl.cy) < tpl.snap;
    if (v) x = tpl.cx;
    if (h) y = tpl.cy;
    setGuides({ v, h });
    setLayout((l) => ({ ...l, [d.key]: { x: Math.round(x), y: Math.round(y) } }));
  };
  const onUp = (e) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0 || drag.current?.mode === 'pinch') drag.current = null;
    setGuides({ v: false, h: false });
  };

  // Scroll mouse di atas objek terpilih: besar-kecilkan
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const onWheel = (e) => {
      if (!bisaResize(selected) || !boxes.current[selected]) return;
      const r = c.getBoundingClientRect();
      const p = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
      if (hitTest(p) !== selected) return;
      e.preventDefault();
      const faktor = e.deltaY < 0 ? 1.05 : 1 / 1.05;
      setUkuran((u) => ({ ...u, [selected]: Math.max(10, Math.round(u[selected] * faktor)) }));
    };
    c.addEventListener('wheel', onWheel, { passive: false });
    return () => c.removeEventListener('wheel', onWheel);
  });

  const setUk = (key, v) => setUkuran((u) => ({ ...u, [key]: v }));
  const geserY = (key, dy) => { setSelected(key); setLayout((l) => ({ ...l, [key]: { ...l[key], y: l[key].y + dy } })); };
  const setY = (key, y) => { setSelected(key); setLayout((l) => ({ ...l, [key]: { ...l[key], y } })); };
  const tengahkanSemua = () => setLayout((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, { ...v, x: tpl.cx }])));
  const reset = () => { setLayout(defaultLayout(tpl)); setUkuran(tpl.size); };
  const setRekField = (i, field, value) => setRek((list) => list.map((r, j) => (j === i ? { ...r, [field]: value } : r)));

  const simpanPng = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d'), false);
    const safe = (s) => s.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.download = `Stiker-${safe(tpl.name)}-${safe(nama) || 'rekening'}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const inputCls = 'w-full min-w-0 border border-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-orange-500';
  const inputStyle = { backgroundColor: '#0B0F19', color: '#e2e8f0' };
  const label = 'text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5 block';
  const card = 'bg-[#111827] border border-slate-800 rounded-2xl p-4';
  const btn = 'py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200';
  const pilihanWarna = (aktif) => `flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-colors ${aktif ? 'border-orange-500 bg-orange-500/15 text-orange-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`;

  return (
    <div className="flex flex-col lg:flex-row gap-5 w-full max-w-6xl mx-auto">
      {/* KANVAS */}
      <div className="flex-1 min-w-0 lg:max-w-[600px]">
        <div className="lg:sticky lg:top-4">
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
          <p className="text-[11px] text-slate-500 mt-2 text-center">Klik objek lalu geser untuk memindah. Tarik kotak putih di sudut (atau scroll / cubit 2 jari) untuk besar-kecilkan. Klik / tap 2x = langsung ke tengah.</p>
          <button onClick={simpanPng} className="mt-4 w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold transition-colors flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" /></svg>
            Simpan PNG
          </button>
        </div>
      </div>

      {/* PANEL PENGATURAN */}
      <div className="w-full lg:flex-1 min-w-0 flex flex-col gap-4">
        <div className={card}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>Template</span>
              <select value={templateId} onChange={(e) => gantiTemplate(e.target.value)} className={inputCls} style={inputStyle}>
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

        {/* DATA REKENING: tiap rekening punya ukuran logo, ukuran nomor, dan garisnya sendiri */}
        <div className={card}>
          <span className={label}>Data Rekening</span>
          <label className="flex items-center gap-2 mb-3 text-xs text-slate-400">
            <input type="checkbox" checked={titikOtomatis} onChange={(e) => gantiTitikOtomatis(e.target.checked)} />
            Titik otomatis setiap 4 angka (matikan untuk ketik bebas)
          </label>
          {rekAktif.map((r, i) => {
            const aktif = !!bankOf(r.bank);
            const adaLogo = !!bankOf(r.bank)?.logo;
            return (
              <div key={i} className="mb-4 pb-4 border-b border-slate-800 last:border-b-0 last:mb-0 last:pb-0">
                <div className="flex gap-2 items-center">
                  {rekAktif.length > 1 && <span className="text-xs font-bold text-slate-500 w-4 shrink-0">{i + 1}</span>}
                  <span className="w-4 h-4 rounded-full shrink-0 border border-slate-600" style={{ backgroundColor: aktif ? warnaNomorOf(i) : 'transparent' }} />
                  <select value={r.bank} onChange={(e) => setRekField(i, 'bank', e.target.value)} className="w-32 shrink-0 border border-slate-700 text-sm rounded-lg px-2 py-2.5 outline-none focus:border-orange-500" style={inputStyle}>
                    {tpl.banks.map((id) => bankOf(id)).filter(Boolean).map((b) => <option key={b.id} value={b.id}>{b.name}{b.logo ? '' : ' (logo belum ada)'}</option>)}
                    {rekAktif.length > 1 && <option value="">Kosong</option>}
                  </select>
                  <input value={r.nomor} inputMode={titikOtomatis ? 'numeric' : 'text'} onChange={(e) => ubahNomor(i, e.target.value)} placeholder={`Nomor rekening${rekAktif.length > 1 ? ` ${i + 1}` : ''}`} className={inputCls} style={inputStyle} />
                </div>
                <div className={`mt-2 pl-6 flex gap-2 items-center ${aktif ? '' : 'opacity-40 pointer-events-none'}`}>
                  <span className="text-xs text-slate-400 shrink-0">Warna nomor</span>
                  <button onClick={() => setWarnaNomorField(i, 'mode', 'bank')} className={pilihanWarna((warnaNomor[i]?.mode || 'bank') === 'bank')}>
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-500" style={{ backgroundColor: warnaBank(r.bank) || WARNA_STANDAR }} />
                    Ikut bank
                  </button>
                  <button onClick={() => setWarnaNomorField(i, 'mode', 'standar')} className={pilihanWarna(warnaNomor[i]?.mode === 'standar')}>
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-500" style={{ backgroundColor: WARNA_STANDAR }} />
                    Standar
                  </button>
                  <label className={`${pilihanWarna(warnaNomor[i]?.mode === 'custom')} cursor-pointer`}>
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-500" style={{ background: warnaNomor[i]?.mode === 'custom' ? warnaNomor[i].custom : 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }} />
                    Bebas
                    <input type="color" value={warnaNomor[i]?.custom || '#333333'} onChange={(e) => { setWarnaNomorField(i, 'custom', e.target.value); setWarnaNomorField(i, 'mode', 'custom'); }} onClick={() => setWarnaNomorField(i, 'mode', 'custom')} className="sr-only" />
                  </label>
                </div>
                <div className={`mt-2 pl-6 ${adaLogo ? '' : 'opacity-40 pointer-events-none'}`}>
                  <UkuranSlider label={adaLogo ? `Ukuran logo ${bankOf(r.bank).name}` : 'Ukuran logo (logo belum ada)'} value={ukuran[`logo${i}`]} max={Math.round(800 * ui)} onChange={(v) => setUk(`logo${i}`, v)} onReset={() => setUk(`logo${i}`, tpl.size[`logo${i}`])} />
                  <PosisiAtasBawah
                    label={`Posisi logo${rekAktif.length > 1 ? ` ${i + 1}` : ''} (atas ↕ bawah)`}
                    offset={layout[`logo${i}`].y - tpl.rows[i].logoY}
                    onNudge={(d) => geserY(`logo${i}`, d * langkah)}
                    onSet={(v) => setY(`logo${i}`, tpl.rows[i].logoY + v)}
                    onReset={() => setY(`logo${i}`, tpl.rows[i].logoY)}
                    range={Math.round(300 * ui)}
                  />
                </div>
                <div className={`pl-6 ${aktif ? '' : 'opacity-40 pointer-events-none'}`}>
                  <UkuranSlider label="Ukuran nomor" value={ukuran[`nomor${i}`]} max={Math.round(1000 * ui)} onChange={(v) => setUk(`nomor${i}`, v)} onReset={() => setUk(`nomor${i}`, tpl.size[`nomor${i}`])} />
                  <PosisiAtasBawah
                    label={`Posisi nomor${rekAktif.length > 1 ? ` ${i + 1}` : ''} (atas ↕ bawah)`}
                    offset={layout[`nomor${i}`].y - tpl.rows[i].nomorY}
                    onNudge={(d) => geserY(`nomor${i}`, d * langkah)}
                    onSet={(v) => setY(`nomor${i}`, tpl.rows[i].nomorY + v)}
                    onReset={() => setY(`nomor${i}`, tpl.rows[i].nomorY)}
                    range={Math.round(300 * ui)}
                  />
                </div>
                {tpl.garis && (
                  <div className="mt-1 pl-6">
                    <PosisiAtasBawah
                      label={`Garis ${i + 1} (atas ↕ bawah)`}
                      offset={layout[`garis${i}`].y - tpl.rows[i].garisY}
                      onNudge={(d) => geserY(`garis${i}`, d)}
                      onSet={(v) => setY(`garis${i}`, tpl.rows[i].garisY + v)}
                      onReset={() => setY(`garis${i}`, tpl.rows[i].garisY)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* NAMA */}
        <div className={card}>
          <span className={label}>Nama Pemilik Rekening</span>
          <input value={nama} onChange={(e) => setNama(e.target.value.toUpperCase())} placeholder="NAMA PEMILIK" className={inputCls} style={inputStyle} />
          <div className="mt-2">
            <UkuranSlider label="Ukuran nama" value={ukuran.nama} max={Math.round(800 * ui)} onChange={(v) => setUk('nama', v)} onReset={() => setUk('nama', DEFAULT_SIZE.nama)} />
            <PosisiAtasBawah
              label="Posisi nama (atas ↕ bawah)"
              offset={layout.nama.y - tpl.namaY}
              onNudge={(d) => geserY('nama', d * langkah)}
              onSet={(v) => setY('nama', tpl.namaY + v)}
              onReset={() => setY('nama', tpl.namaY)}
              range={Math.round(300 * ui)}
            />
          </div>
          <div className="flex gap-2 mt-2 items-center">
            <span className="text-xs text-slate-400 shrink-0">Warna nama</span>
            <select value={namaWarna} onChange={(e) => setNamaWarna(e.target.value)} className="flex-1 min-w-0 border border-slate-700 text-xs rounded-lg px-2 py-2 outline-none" style={inputStyle}>
              {rekAktif.map((r, i) => <option key={i} value={`bank${i}`}>Ikut bank{rekAktif.length > 1 ? ` ${i + 1}` : ''}{bankOf(r.bank) ? ` (${bankOf(r.bank).name})` : ''}</option>)}
              <option value="standar">Standar (RGB 128, 128, 128)</option>
              <option value="custom">Bebas pilih warna</option>
            </select>
          </div>
          <div className="flex gap-2 mt-2">
            <button onClick={() => setNamaWarna('standar')} className={pilihanWarna(namaWarna === 'standar')}>
              <span className="w-4 h-4 rounded-full border border-slate-500" style={{ backgroundColor: WARNA_STANDAR }} />
              Standar
            </button>
            <label className={`${pilihanWarna(namaWarna === 'custom')} cursor-pointer`}>
              <span className="w-4 h-4 rounded-full border border-slate-500" style={{ background: namaWarna === 'custom' ? namaCustom : 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }} />
              Bebas pilih
              <input type="color" value={namaCustom} onChange={(e) => { setNamaCustom(e.target.value); setNamaWarna('custom'); }} onClick={() => setNamaWarna('custom')} className="sr-only" />
            </label>
          </div>
          <label className="flex items-center gap-2 mt-3 text-xs text-slate-400">
            <input type="checkbox" checked={autoFit} onChange={(e) => setAutoFit(e.target.checked)} />
            Teks otomatis mengecil kalau keluar dari stiker
          </label>
        </div>

        {/* TOMBOL CEPAT */}
        <div className={card}>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={tengahkanSemua} className={btn}>Tengahkan Semua</button>
            <button onClick={reset} className={btn}>Reset Semua</button>
          </div>
        </div>
      </div>
    </div>
  );
}
