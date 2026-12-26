// Gastudio Project untuk Windows: jendela sendiri untuk aplikasi web yang sama, jadi isinya selalu versi terbaru.
const { app, BrowserWindow, Menu, dialog, ipcMain, session, shell } = require('electron');
const fs = require('fs'), path = require('path');
const { ASAL, tautan, bolehPindah, namaPdf } = require('./aturan');
let win;

// Satu jendela saja: membuka ikon lagi hanya memunculkan jendela yang sudah ada.
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.setAppUserModelId('id.my.gastudio.project');

app.on('web-contents-created', (_e, wc) => {
  wc.setWindowOpenHandler(({ url }) => {
    const t = tautan(url);
    if (t === 'jendela') return { action: 'allow', overrideBrowserWindowOptions: { title: 'Gastudio Project', width: 1000, height: 760, autoHideMenuBar: true, webPreferences: { preload: undefined, nodeIntegrationInSubFrames: false } } };
    if (t === 'luar') shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('did-create-window', w => w.on('page-title-updated', e => e.preventDefault()));   // dokumen blob hanya punya judul berupa kode acak
  wc.on('context-menu', (_e2, p) => {
    if (p.isEditable) Menu.buildFromTemplate([{ role: 'cut', label: 'Potong' }, { role: 'copy', label: 'Salin' }, { role: 'paste', label: 'Tempel' }]).popup();
    else if (p.selectionText.trim()) Menu.buildFromTemplate([{ role: 'copy', label: 'Salin' }]).popup();
  });
});

app.whenReady().then(() => {
  const IZIN = ['geolocation', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen'], milik = u => { try { return new URL(u).origin === ASAL; } catch { return false; } };
  session.defaultSession.setPermissionRequestHandler((_wc, p, cb, d) => cb(IZIN.includes(p) && milik(d.requestingUrl)));
  session.defaultSession.setPermissionCheckHandler((_wc, p, asal) => IZIN.includes(p) && milik(asal));

  win = new BrowserWindow({ title: 'Gastudio Project', width: 1440, height: 900, minWidth: 380, minHeight: 600, backgroundColor: '#244d3b', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), nodeIntegrationInSubFrames: true, plugins: true } });   // plugins: penampil PDF bawaan
  win.webContents.on('will-navigate', (e, url) => { if (!bolehPindah(url)) { e.preventDefault(); if (tautan(url) === 'luar') shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (_e, kode, _t, _u, utama) => { if (utama && kode !== -3) win.loadFile(path.join(__dirname, 'gagal.html')); });   // -3: dibatalkan, bukan gagal
  // Isian terakhir ditulis dulu sebelum jendela benar-benar ditutup.
  let selesai = false;
  win.on('close', e => {
    if (selesai) return;
    e.preventDefault();
    const simpan = win.webContents.executeJavaScript('typeof flushAll === "function" ? flushAll().then(() => KV.flush()).then(() => true) : true').catch(() => {});
    Promise.race([simpan, new Promise(r => setTimeout(r, 5000))]).then(() => { selesai = true; win.close(); });
  });
  win.on('closed', () => app.quit());
  win.loadURL(ASAL + '/').catch(() => {});
});

ipcMain.handle('pdf', async (e, html, judul) => {
  if (e.senderFrame?.origin !== ASAL) throw new Error('ditolak');
  const r = await dialog.showSaveDialog(win, { title: 'Simpan PDF', defaultPath: path.join(app.getPath('documents'), namaPdf(judul)), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled) return;
  const tmp = path.join(app.getPath('temp'), `gastudio-project-${Date.now()}.html`), w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false } });
  try {
    fs.writeFileSync(tmp, String(html));
    await w.loadFile(tmp);
    fs.writeFileSync(r.filePath, await w.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true }));
    shell.openPath(r.filePath);
  } catch (x) {
    dialog.showErrorBox('PDF gagal disimpan', ['EBUSY', 'EPERM'].includes(x.code) ? 'File dengan nama itu sedang dibuka atau terkunci. Tutup dulu filenya atau pakai nama lain, lalu coba lagi.' : 'Coba lagi, atau simpan ke folder lain.\n\n' + x.message);
  } finally { w.destroy(); fs.rmSync(tmp, { force: true }); }
});
