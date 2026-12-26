// Berjalan di jendela utama dan iframe modul. Halaman hanya mendapat window.print yang diarahkan ke Simpan PDF.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.executeInMainWorld({ func: () => {
  Object.defineProperty(navigator, 'standalone', { value: true });   // sudah terpasang: tombol Pasang disembunyikan
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition']) Object.defineProperty(window, k, { value: undefined });   // layanan suara hanya ada di Chrome; tanpa ini tombol dikte tampil tetapi selalu gagal
  // Tautan luar dibuka main.js di browser biasa, jadi window.open mengembalikan null. Tanpa ini aplikasi mengira pop-up diblokir.
  const buka = window.open;
  window.open = (u, ...a) => buka.call(window, u, ...a) || (/^https?:/.test(u) ? {} : null);
} });

// PDF dari Survei: dibuka di penampil PDF, lengkap dengan tombol cetak dan unduh.
if (location.protocol === 'blob:') contextBridge.executeInMainWorld({ func: () => { window.print = () => { window.open(location.href); }; } });

// Dokumen untuk klien dicetak lewat iframe srcdoc. Electron tidak punya pratinjau cetak, jadi langsung disimpan sebagai PDF.
if (location.href === 'about:srcdoc') {
  // Jendela PDF terpisah dari cache aplikasi: gambar dibawa di dalam HTML supaya tetap tampil tanpa internet.
  const gambar = async im => {
    if (!im.src || im.src.startsWith('data:')) return;
    const u = im.src;
    try {
      const b = await (await fetch(u)).blob();
      im.src = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
    } catch { im.src = u; }   // alamat lengkap: jendela PDF mencoba memuatnya sendiri
  };
  const cetak = async () => {
    await Promise.all([...document.images].map(gambar));
    await ipcRenderer.invoke('pdf', '<!doctype html>' + document.documentElement.outerHTML, document.title);
  };
  contextBridge.executeInMainWorld({ func: f => { window.print = () => { f(); }; }, args: [cetak] });
}
