// Alamat yang boleh dibuka di dalam aplikasi. Selain ini dibuka di browser biasa atau ditolak.
const ASAL = 'https://landscapejuned-juned-landscape-proj.vercel.app';
// Login OneDrive berpindah halaman di jendela utama, lalu kembali ke aplikasi.
const MASUK = ['https://login.microsoftonline.com', 'https://login.live.com', 'https://account.live.com'];
const baca = u => { try { return new URL(u); } catch { return null; } };

const bolehPindah = u => { const a = baca(u); return !!a && a.protocol === 'https:' && (a.origin === ASAL || MASUK.includes(a.origin)); };
function tautan(u) {
  const a = baca(u); if (!a) return 'tolak';
  if (a.protocol === 'blob:') return a.origin === ASAL ? 'jendela' : 'tolak';   // dokumen dan foto dari aplikasi
  if (a.origin === 'https://accounts.google.com') return 'jendela';   // login Google mengirim hasilnya ke jendela pembuka
  return ['https:', 'http:', 'mailto:', 'tel:'].includes(a.protocol) ? 'luar' : 'tolak';
}
const namaPdf = s => (String(s || '').replace(/[^\p{L}\p{N} ()._-]/gu, ' ').replace(/\s+/g, ' ').replace(/^[ .]+|[ .]+$/g, '').slice(0, 100) || 'Dokumen') + '.pdf';

module.exports = { ASAL, tautan, bolehPindah, namaPdf };
