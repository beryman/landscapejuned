// Jalankan: node test/proyek-view.test.js
// Fungsi tampilan di apps/proyek.html diambil apa adanya lalu dipanggil dengan stub.
const assert = require('assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../apps/proyek.html'), 'utf8');
const cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));

const rab = new Function('S', 'rabMain', 'E', cut('function rab(p){', 'function rabMain(') + 'return rab')({}, () => '<table>', String);
assert.strictEqual(rab({}), '<table>', 'tab RAB proyek kosong');
assert.strictEqual(rab({ rab: [{ id: 1 }] }), '<table>', 'tab RAB berisi item');
assert.ok(/Pakai item template.*<table>/s.test(rab({ rabTpl: [{ n: 'Batu' }] })), 'tab RAB dari template');

// Batas waktu dibandingkan dengan tanggal lokal, bukan UTC (sebelum 07.00 WIB tanggal UTC masih kemarin).
process.env.TZ = 'Asia/Jakarta';
const at = new Date('2026-12-23T01:00:00+07:00');
class D extends Date { constructor(...a) { if (a.length) super(...a); else super(at.getTime()); } }
const late = new Function('Date', cut('function iso(d){', 'function addd(') + cut('function late(t){', 'function fd(d){') + 'return late')(D);
assert.strictEqual(late({ s: 0, b: '2026-12-22' }), true, 'tenggat kemarin sudah terlambat');
assert.strictEqual(late({ s: 0, b: '2026-12-23' }), false, 'tenggat hari ini belum terlambat');
// Teks WhatsApp: angka format Indonesia, tanggal bertahun, nama usaha, tanpa rincian margin.
require('../lib/proyek-logic.js');
const PL = globalThis.ProyekLogic, S = { cfg: { name: 'Proyek' } };
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID'), qn = n => (+n).toLocaleString('id-ID'), fdY = d => 'tgl ' + d;
const wa = new Function('S', 'ProyekLogic', 'rp', 'qn', 'fdY', 'opT', 'iso', 'volOf', 'pctOf', cut('function sender(){', 'function pnFrom(') + cut('function waOp(p){', 'function waPanel(') + 'return { waPn, waOp, waRab }')(S, PL, rp, qn, fdY, () => ({ pc: 1 }), () => '2026-12-24', () => 4.5, () => 62.5);
const P = { name: 'T', pn: { a: 1000, d: '2026-12-12', u: '2027-01-10' }, rab: [{ n: 'Batu', q: 42.56, u: 'm²', h: 100 }, { n: 'Penyesuaian ke nilai penawaran (overhead, profit, diskon, pajak)', q: 1, u: 'ls', h: 744 }] };
assert.ok(wa.waRab(P).includes('Batu: 42,56 m²') && wa.waRab(P).includes('Total: Rp 5.000'), 'angka dan total RAB');
assert.ok(!/overhead|profit/i.test(wa.waRab(P) + wa.waOp(P)), 'rincian margin tidak ikut terkirim');
assert.ok(wa.waOp(P).includes('4,5 / 42,56 m² (62,5%)'), 'angka opname');
assert.ok(wa.waPn(P).includes('Berlaku sampai: tgl 2027-01-10') && wa.waPn(P).includes('Dikirim dari Gastudio Project'), 'penawaran');
S.cfg.co = 'CV Contoh'; assert.ok(wa.waPn(P).includes('Dikirim dari CV Contoh'), 'nama usaha dipakai');
// Kepala dokumen: dua template, identitas usaha, dan teks pengguna di-escape.
const fit = fs.readFileSync(path.join(__dirname, '../apps/proyek-fitur.js'), 'utf8'), esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const S2 = { cfg: {} }, html2 = new Function('S', 'E', 'sender', 'document', 'saveCfg', 'opts', fit.slice(fit.indexOf('const TPL ='), fit.indexOf('const doc = (')) + 'return { docHtml, tplOf, setTpl }')(S2, esc, () => 'CV <Contoh>', { addEventListener() {} }, () => {}, () => '');
const O = { jenis: 'Laporan', judul: 'Taman <b>', info: [['Klien', ''], ['Nomor', '1']] }, U = { co: 'CV', ad: 'Jl. A', logo: '' };
assert.ok(html2.docHtml('wk', O, '', U).includes('<h1>Taman &lt;b></h1>') && html2.docHtml('bast', O, '', U).includes('<h1>Laporan</h1>'), 'susunan judul per template');
assert.ok(!html2.docHtml('wk', O, '', U).includes('mark-') && html2.docHtml('wk', O, '', { co: '', ad: '', logo: '' }).includes('mark-cream.png'), 'tanda Gastudio hanya tanpa nama usaha');
assert.ok(!html2.docHtml('wk', O, '', U).includes('Klien') && html2.docHtml('wk', O, '', U).includes('CV &lt;Contoh>'), 'info kosong dilewati, nama di-escape');
html2.setTpl('wk', 'surat'); html2.setTpl('wk', 'ngawur'); assert.strictEqual(html2.tplOf('wk'), 'surat', 'pilihan diingat, nilai asing ditolak');
console.log('proyek-view: ok');
