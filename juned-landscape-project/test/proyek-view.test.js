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
console.log('proyek-view: ok');
