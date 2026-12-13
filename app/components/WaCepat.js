'use client';

// ============================================================
// Chat WhatsApp cepat (mirip kirimwa.id)
// Ketik nomor -> Konfirmasi -> langsung buka chat WhatsApp ke nomor itu
// tanpa perlu simpan kontak. Memakai link resmi https://wa.me/<nomor>
// Warna & efek pakai style biasa (inline) supaya tidak bergantung Tailwind.
// ============================================================
import { useState, useRef, useEffect } from 'react';

const HIJAU_WA = '#25D366';

// 0812-3456-7890 / +62 812 3456 7890 / 812... -> 6281234567890
export const rapikanNomorWa = (input) => {
  let n = String(input).replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
};

const IkonWa = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 01-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 01-1.45-5.02c0-5.21 4.24-9.45 9.45-9.45 2.52 0 4.9.99 6.68 2.77a9.38 9.38 0 012.76 6.68c0 5.21-4.24 9.45-9.45 9.45m8.04-17.49A11.32 11.32 0 0012.05.69C5.78.69.68 5.79.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.69l6.08-1.6a11.33 11.33 0 005.39 1.37h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.89-3.34-8.04" />
  </svg>
);

export default function WaCepat() {
  const [buka, setBuka] = useState(false);
  const [nomor, setNomor] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (buka) setTimeout(() => inputRef.current?.focus(), 50);
  }, [buka]);

  const tutup = () => { setBuka(false); setError(''); };

  const konfirmasi = () => {
    const n = rapikanNomorWa(nomor);
    if (n.length < 10 || n.length > 15) {
      setError('Nomor belum benar. Contoh: 0812 3456 7890');
      return;
    }
    window.open(`https://wa.me/${n}`, '_blank', 'noopener,noreferrer');
    setNomor('');
    tutup();
  };

  const hasil = rapikanNomorWa(nomor);

  return (
    <>
      <button
        onClick={() => setBuka(true)}
        title="Chat WhatsApp tanpa simpan nomor"
        aria-label="Chat WhatsApp tanpa simpan nomor"
        style={{ marginTop: 28, width: 64, height: 64, borderRadius: 9999, background: HIJAU_WA, color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 8px 24px rgba(37,211,102,0.35)' }}
      >
        <IkonWa size={34} />
      </button>
      <span style={{ marginTop: 8, fontSize: 11, color: '#64748b' }}>Chat WhatsApp</span>

      {buka && (
        <div
          onClick={tutup}
          style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(2,6,23,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 360, background: '#111827', border: '1px solid #1e293b', borderRadius: 18, padding: 20, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: HIJAU_WA, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IkonWa size={20} />
              </span>
              <div>
                <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>Chat WhatsApp</div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Tanpa perlu simpan nomor</div>
              </div>
            </div>

            <label style={{ display: 'block', fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>Nomor tujuan</label>
            <input
              ref={inputRef}
              value={nomor}
              onChange={(e) => { setNomor(e.target.value); setError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') konfirmasi(); if (e.key === 'Escape') tutup(); }}
              inputMode="tel"
              placeholder="0812 3456 7890"
              style={{ width: '100%', boxSizing: 'border-box', background: '#0B0F19', color: '#e2e8f0', border: `1px solid ${error ? '#ef4444' : '#334155'}`, borderRadius: 10, padding: '12px 14px', fontSize: 16, outline: 'none' }}
            />
            <div style={{ minHeight: 18, marginTop: 6, fontSize: 11, color: error ? '#f87171' : '#64748b' }}>
              {error || (hasil.length >= 10 ? `Akan dibuka: +${hasil}` : '')}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button onClick={tutup} style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: '#1e293b', color: '#cbd5e1', border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Batal</button>
              <button onClick={konfirmasi} style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: HIJAU_WA, color: '#fff', border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Buka WhatsApp</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
