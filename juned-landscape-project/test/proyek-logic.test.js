// Jalankan: node test/proyek-logic.test.js
const assert = require('assert');
require('../lib/proyek-logic.js');
const L = globalThis.ProyekLogic;
const t = (name, fn) => { fn(); console.log('ok - ' + name); };

t('paket pekerjaan: tugas berurutan per jenis, jenis berbeda berjalan paralel', () => {
  const cats = [{ id: 'taman', tpl: ['A', 'B', 'C'] }, { id: 'kolam', tpl: ['X', 'Y'] }];
  const tasks = L.tasksFromPack(cats, 1000);
  assert.deepStrictEqual(tasks.map(x => x.t), ['A', 'B', 'C', 'X', 'Y']);
  assert.strictEqual(new Set(tasks.map(x => x.id)).size, 5);
  assert.deepStrictEqual(tasks.map(x => x.k), ['taman', 'taman', 'taman', 'kolam', 'kolam']);
  assert.deepStrictEqual(tasks.map(x => x.dep || null), [null, tasks[0].id, tasks[1].id, null, tasks[3].id]);
  assert.ok(tasks.every(x => x.s === 0 && x.who === '' && x.a === '' && x.b === ''));
});
t('paket pekerjaan: jenis tanpa template dilewati', () => {
  assert.deepStrictEqual(L.tasksFromPack([{ id: 'x', tpl: [] }, { id: 'y' }], 1), []);
});

t('revisi penawaran bernomor urut dan menyalin nilai', () => {
  const pn = { st: 'Draf', a: 1000, d: '2026-11-01' };
  L.addRevision(pn, '2026-11-02');
  pn.a = 900; pn.st = 'Dikirim';
  L.addRevision(pn, '2026-11-05');
  assert.deepStrictEqual(pn.rev.map(r => [r.no, r.a, r.d]), [[1, 1000, '2026-11-02'], [2, 900, '2026-11-05']]);
  assert.strictEqual(pn.rev[1].st, 'Dikirim');
});
t('revisi baru menandai revisi dikirim sebelumnya sebagai diganti, yang ditolak tetap ditolak', () => {
  const pn = { st: 'Dikirim', a: 1000 };
  L.addRevision(pn, '2026-11-02');
  pn.st = 'Ditolak'; L.syncRevStatus(pn);
  pn.a = 900; pn.st = 'Dikirim'; L.addRevision(pn, '2026-11-03');
  pn.a = 850; L.addRevision(pn, '2026-11-04');
  assert.deepStrictEqual(pn.rev.map(r => r.st), ['Ditolak', 'Diganti', 'Dikirim']);
});
t('status penawaran terakhir ikut tercatat di revisi', () => {
  const pn = { st: 'Dikirim', a: 500 };
  L.addRevision(pn, '2026-11-02');
  pn.st = 'Ditolak'; L.syncRevStatus(pn);
  assert.strictEqual(pn.rev[0].st, 'Ditolak');
  L.syncRevStatus({ st: 'Disetujui' }); // tanpa revisi: tidak error
});
t('nilai berubah setelah terkirim terdeteksi', () => {
  const pn = { st: 'Dikirim', a: 500 };
  L.addRevision(pn, '2026-11-02');
  assert.strictEqual(L.changedSinceSent(pn), false);
  pn.a = 450;
  assert.strictEqual(L.changedSinceSent(pn), true);
  assert.strictEqual(L.changedSinceSent({ st: 'Draf', a: 1 }), false);
});

t('nilai kontrak = penawaran disetujui + tambah kurang disetujui', () => {
  const p = { pn: { st: 'Disetujui', a: 1000 }, cco: [{ a: 300, st: 'Disetujui' }, { a: -100, st: 'Disetujui' }, { a: 999, st: 'Diajukan' }, { a: 50, st: 'Ditolak' }] };
  assert.strictEqual(L.contractValue(p), 1200);
  assert.strictEqual(L.contractValue({ pn: { st: 'Dikirim', a: 1000 } }), 0);
  assert.strictEqual(L.contractValue({}), 0);
});
t('tambah kurang disetujui masuk RAB sekali, bukan disetujui keluar lagi', () => {
  const p = { rab: [{ id: 1, n: 'Batu', q: 1, h: 10 }], cco: [{ id: 7, n: 'Tambah pot', a: 300, st: 'Diajukan' }] };
  L.syncCco(p); assert.strictEqual(p.rab.length, 1);
  p.cco[0].st = 'Disetujui'; L.syncCco(p); L.syncCco(p);
  const x = p.rab.find(r => r.cco === 7);
  assert.strictEqual(p.rab.length, 2);
  assert.deepStrictEqual([x.q, x.h, x.k, x.man, x.pct], [1, 300, 'Lainnya', true, 0]);
  assert.ok(/Tambah pot/.test(x.n));
  p.cco[0].st = 'Ditolak'; L.syncCco(p);
  assert.strictEqual(p.rab.length, 1);
});
t('pengurangan langsung dianggap selesai 100% agar nilai kontrak turun', () => {
  const p = { rab: [], cco: [{ id: 8, n: 'Kurangi lampu', a: -200, st: 'Disetujui' }] };
  L.syncCco(p);
  assert.deepStrictEqual([p.rab[0].h, p.rab[0].pct], [-200, 100]);
});
t('perubahan nilai tambah kurang yang sudah disetujui ikut ke RAB', () => {
  const p = { rab: [], cco: [{ id: 9, n: 'X', a: 100, st: 'Disetujui' }] };
  L.syncCco(p); p.cco[0].a = 250; p.cco[0].n = 'Y'; L.syncCco(p);
  assert.strictEqual(p.rab.length, 1);
  assert.deepStrictEqual([p.rab[0].h, /Y/.test(p.rab[0].n)], [250, true]);
  assert.strictEqual(p.rab[0].pct, 0, 'progres yang sudah dicatat tidak direset');
});
t('progres tambahan yang sudah berjalan tidak direset saat nilai diubah', () => {
  const p = { rab: [], cco: [{ id: 3, n: 'X', a: 100, st: 'Disetujui' }] };
  L.syncCco(p); p.rab[0].pct = 60; p.cco[0].a = 120; L.syncCco(p);
  assert.strictEqual(p.rab[0].pct, 60);
});

t('survei berubah setelah RAB dibuat: selisih dihitung, tanpa selisih tidak ada peringatan', () => {
  assert.deepStrictEqual(L.svDrift({ rbsv: 1000 }, { grand: 1200 }), { base: 1000, now: 1200, diff: 200 });
  assert.deepStrictEqual(L.svDrift({ rbsv: 1000 }, { grand: 900.4 }), { base: 1000, now: 900, diff: -100 });
  assert.strictEqual(L.svDrift({ rbsv: 1000 }, { grand: 1000.3 }), null);
  assert.strictEqual(L.svDrift({}, { grand: 5 }), null);
  assert.strictEqual(L.svDrift({ rbsv: 1000 }, null), null);
});

t('harga katalog dicocokkan per kata, hanya untuk item belum berharga', () => {
  const cat = [
    { name: 'Bata merah', price: 800, labor: 150, unit: 'pcs' },
    { name: 'Andesit', price: 250000, labor: 40000, unit: 'm2' },
    { name: 'Tanah merah', price: 90000, labor: 0, unit: 'm3' }
  ];
  const items = [
    { id: 'a', n: 'Pasangan bata merah', mat: 0, lab: 0 },
    { id: 'b', n: 'Batu alam andesit', mat: 0, lab: 0 },
    { id: 'c', n: 'Kerikil', mat: 0, lab: 0 },
    { id: 'd', n: 'Tanah merah', mat: 55000, lab: 0 }
  ];
  const m = L.matchCatalog(items, cat);
  assert.deepStrictEqual(m.map(x => [x.id, x.cat, x.mat, x.lab]), [['a', 'Bata merah', 800, 150], ['b', 'Andesit', 250000, 40000]]);
});
t('nama katalog yang sama kuat dua kali dilewati, bukan ditebak', () => {
  const cat = [{ name: 'Batu hitam', price: 1, labor: 0 }, { name: 'Batu putih', price: 2, labor: 0 }];
  assert.deepStrictEqual(L.matchCatalog([{ id: 'x', n: 'Batu', mat: 0, lab: 0 }], cat), []);
  assert.deepStrictEqual(L.matchCatalog([{ id: 'x', n: 'Batu hitam alam', mat: 0, lab: 0 }], cat).map(x => x.cat), ['Batu hitam']);
});
t('katalog kosong atau item tanpa nama tidak error', () => {
  assert.deepStrictEqual(L.matchCatalog([{ id: 'x', n: '', mat: 0, lab: 0 }], [{ name: 'A', price: 1 }]), []);
  assert.deepStrictEqual(L.matchCatalog([{ id: 'x', n: 'Pasir', mat: 0, lab: 0 }], []), []);
});
t('nama umum (batu alam) tidak dipakai untuk perekat, nat, atau coating batu alam', () => {
  const cat = [
    { name: 'Batu alam', price: 180000, labor: 45000 },
    { name: 'Perekat batu alam', price: 12000, labor: 0 }
  ];
  const items = [
    { id: 'a', n: 'Batu alam (pasang)', mat: 0, lab: 0 },
    { id: 'b', n: 'Perekat / mortar batu alam', mat: 0, lab: 0 },
    { id: 'c', n: 'Nat / grout batu alam', mat: 0, lab: 0 },
    { id: 'd', n: 'Coating / sealer batu alam', mat: 0, lab: 0 }
  ];
  assert.deepStrictEqual(L.matchCatalog(items, cat).map(x => [x.id, x.cat]), [['a', 'Batu alam'], ['b', 'Perekat batu alam']]);
});
t('nama pembeda tetap cocok walau katalog hanya satu kata', () => {
  const m = L.matchCatalog([{ id: 'a', n: 'Batu alam andesit', mat: 0, lab: 0 }, { id: 'b', n: 'Cat tekstur', mat: 0, lab: 0 }], [{ name: 'Andesit', price: 5, labor: 0 }, { name: 'Cat tekstur', price: 9, labor: 1 }]);
  assert.deepStrictEqual(m.map(x => [x.id, x.cat]), [['a', 'Andesit'], ['b', 'Cat tekstur']]);
});
t('sebelum sesudah: foto survei per area, gambar kerja sk- tidak ikut', () => {
  const rec = { areas: [{ id: 'a1', name: 'Taman depan' }, { id: 'a2', name: 'Kolam' }],
    photos: [{ id: 'p1', file: 'p1.jpg', areaId: 'a1', name: 'Depan', note: '' }, { id: 'sk-f1', file: 'sk-f1.png', areaId: 'a1' }, { id: 'p2', file: 'p2.jpg', areaId: 'a2' }, { id: 'p3', file: 'p3.jpg', areaId: null }] };
  const r = L.beforeAfter(rec, { a1: [{ u: 'x', d: '2026-12-01' }] });
  assert.deepStrictEqual(r.map(x => x.name), ['Taman depan', 'Kolam']);
  assert.deepStrictEqual(r[0].before.map(x => x.file), ['p1.jpg']);
  assert.deepStrictEqual(r[0].after.map(x => x.u), ['x']);
  assert.deepStrictEqual(r[1].after, []);
});

t('sebelum sesudah dengan rentang tanggal: hanya area yang punya foto sesudah di rentang itu', () => {
  const rec = { areas: [{ id: 'a1', name: 'A' }, { id: 'a2', name: 'B' }], photos: [] };
  const r = L.beforeAfter(rec, { a1: [{ u: 'lama', d: '2026-11-01' }, { u: 'baru', d: '2026-12-01' }], a2: [{ u: 'z', d: '2026-10-01' }] }, '2026-11-25', '2026-12-02');
  assert.deepStrictEqual(r.map(x => x.id), ['a1']);
  assert.deepStrictEqual(r[0].after.map(x => x.u), ['baru']);
});

t('sebelum sesudah tanpa survei: kosong, tidak error', () => {
  assert.deepStrictEqual(L.beforeAfter(null, {}), []);
});

t('template: tugas, SOP, dan item RAB disalin tanpa status, tanggal, dan progres', () => {
  const p = { name: 'Rumah Pak A', tasks: [{ id: 5, t: 'Gali', who: 'Budi', a: '2026-01-01', b: '2026-01-02', k: 'taman', s: 2, pr: 100 }, { id: 6, t: 'Tanam', k: 'taman', s: 1, dep: 5 }],
    sop: [{ id: 9, t: 'SOP tanam', j: 'taman', s: [{ t: 'Siram', d: 1 }], i: ['Pakai pupuk'] }],
    rab: [{ id: 1, n: 'Rumput', k: 'Material', q: 50, u: 'm2', h: 30000, tk: 5, j: 'taman', tw: 5000 }] };
  const tpl = L.templateFrom(p, 'Taman rumah');
  assert.strictEqual(tpl.name, 'Taman rumah');
  assert.deepStrictEqual(tpl.tasks, [{ t: 'Gali', k: 'taman', dep: -1 }, { t: 'Tanam', k: 'taman', dep: 0 }]);
  assert.deepStrictEqual(tpl.sop, [{ t: 'SOP tanam', j: 'taman', s: ['Siram'], i: ['Pakai pupuk'] }]);
  assert.deepStrictEqual(tpl.rab, [{ n: 'Rumput', k: 'Material', q: 50, u: 'm2', h: 30000, j: 'taman', tw: 5000 }]);
});

t('proyek dari template: id baru, semua tugas belum dikerjakan, urutan tugas tetap terhubung', () => {
  const tpl = { name: 'T', tasks: [{ t: 'Gali', k: 'taman', dep: -1 }, { t: 'Tanam', k: 'taman', dep: 0 }], sop: [{ t: 'S', j: '', s: ['a', 'b'], i: [] }], rab: [{ n: 'Rumput', k: 'Material', q: 2, u: 'm2', h: 10, j: '' }] };
  const o = L.fromTemplate(tpl, 1000);
  assert.deepStrictEqual(o.tasks.map(x => [x.t, x.s, x.who, x.a, x.b]), [['Gali', 0, '', '', ''], ['Tanam', 0, '', '', '']]);
  assert.strictEqual(o.tasks[1].dep, o.tasks[0].id);
  assert.strictEqual(o.tasks[0].dep, undefined);
  assert.deepStrictEqual(o.sop[0].s, [{ t: 'a', d: 0 }, { t: 'b', d: 0 }]);
  assert.strictEqual(o.rabTpl[0].tk, '');
  assert.strictEqual(new Set([...o.tasks, ...o.sop, ...o.rabTpl].map(x => x.id)).size, 4);
});


t("kurva S: catatan realisasi hanya bertambah bila progres berubah, hari yang sama diganti", () => {
  let l = L.progSnap([], "2026-12-01", 0);
  assert.deepStrictEqual(l, []);
  l = L.progSnap(l, "2026-12-01", 10);
  l = L.progSnap(l, "2026-12-01", 12.345);
  assert.deepStrictEqual(l, ["2026-12-01:12.3"]);
  assert.strictEqual(L.progSnap(l, "2026-12-02", 12.3), l);
  l = L.progSnap(l, "2026-12-03", 40);
  assert.deepStrictEqual(L.progPoints(l.concat("2026-12-03:35", "rusak", "2026-12-04:")), [{ d: "2026-12-01", pc: 12.3 }, { d: "2026-12-03", pc: 40 }]);
});

t("kurva S: rencana mengikuti tanggal tugas terkait, item tanpa tugas sepanjang proyek", () => {
  const p = { tasks: [{ id: 1, a: "2026-01-01", b: "2026-01-10" }, { id: 2, a: "2026-01-11", b: "2026-01-20" }, { id: 3, a: "", b: "" }],
    rab: [{ q: 1, h: 600, tk: 1 }, { q: 1, h: 400, tk: 2 }, { q: 0, h: 999, tk: 1 }], pgh: ["2026-01-05:20"] };
  const c = L.sCurve(p, "2026-01-10");
  assert.strictEqual(c.start, "2026-01-01");
  assert.strictEqual(c.end, "2026-01-21");
  assert.strictEqual(c.plan[0].pc, 0);
  assert.strictEqual(c.plan[c.plan.length - 1].pc, 100);
  assert.strictEqual(c.planToday, 60);
  assert.deepStrictEqual(c.actual, [{ d: "2026-01-05", pc: 20 }]);
  assert.strictEqual(L.sCurve({ tasks: [{ id: 1, a: "", b: "" }], rab: p.rab }, "2026-01-10"), null);
  const all = L.sCurve({ tasks: p.tasks, rab: [{ q: 1, h: 100 }] }, "2026-01-10");
  assert.strictEqual(all.planToday, 50);
});

t('bibit: luas dibagi jarak tanam, pola segitiga lebih rapat, cadangan dibulatkan ke atas', () => {
  assert.strictEqual(L.plantCount(10, 50), 40);
  assert.strictEqual(L.plantCount(10, 50, { extra: 5 }), 42);
  assert.strictEqual(L.plantCount(10, 50, { tri: true }), 47);
  assert.strictEqual(L.plantCount(0.27, 30), 3);
  assert.strictEqual(L.plantCount(10, 0), 0);
  assert.strictEqual(L.plantCount('', 50), 0);
});

t('termin: jumlahnya pas dengan kontrak, tidak bisa ditagih sebelum disetujui atau sebelum progres', () => {
  const tm = [{ id: 1, n: 'DP', pc: 30, at: 0 }, { id: 2, n: 'T2', pc: 40, at: 50 }, { id: 3, n: 'Lunas', pc: 30, at: 100 }];
  const p = { tm, pn: { st: 'Disetujui', a: 1000001 } };
  let r = L.terms(p, 0);
  assert.strictEqual(r.rows.reduce((a, x) => a + x.a, 0), 1000001);
  assert.deepStrictEqual(r.rows.map(x => x.st), ['Bisa ditagih', 'Menunggu', 'Menunggu']);
  assert.strictEqual(r.can, 300000);
  assert.strictEqual(L.terms({ tm, pn: { st: 'Dikirim', a: 1000 } }, 100).can, 0);
  p.inv = [{ id: 'tm1', t: 'owner', tm: 1, a: 300000, st: 'Dibayar' }];
  p.cco = [{ id: 9, a: 700000, st: 'Disetujui' }];   // tambahan setelah DP: terbagi ke sisa termin
  r = L.terms(p, 60);
  assert.strictEqual(r.rows[0].st, 'Dibayar');
  assert.strictEqual(r.rows.reduce((a, x) => a + x.a, 0), 1700001);
  assert.strictEqual(r.can, r.rows[1].a);
  assert.strictEqual(L.terms({ tm: tm.slice(0, 2), pn: p.pn }, 100).can, 0, 'persen belum 100: tidak bisa ditagih');
  assert.strictEqual(L.terms({ tm, pn: p.pn, inv: [{ t: 'owner', a: 5000000, st: 'Ditagih' }] }, 100).can, 0, 'tidak menagih melebihi kontrak');
});

t('belanja sisa: per pemasok, dikurangi yang terkirim, tanpa upah dan jasa', () => {
  const p = { rab: [{ id: 1, n: 'Pucuk merah', k: 'Tanaman', q: 40, u: 'pot', h: 5, sup: 'Nursery A' }, { id: 2, n: 'Batu', k: 'Material', q: 10, u: 'm2', h: 9 },
    { id: 3, n: 'Tukang', k: 'Upah', q: 1, h: 9 }, { id: 4, n: 'Bongkar', k: 'Material', q: 2, h: 50, tw: 50 }, { id: 5, n: 'Pasir', k: 'Material', q: 3, h: 1, nb: 1 }, { id: 6, n: 'Pot', k: 'Material', q: 1, h: 1 }],
    mat: [{ rab: '1', q: 15, d: '2026-01-01' }, { rab: '2', q: 4, sup: 'Toko B', d: '2026-01-02' }, { rab: '6', q: 1, d: '2026-01-02' }] };
  assert.deepStrictEqual(L.shopping(p).map(g => [g.sup, g.items.map(i => i.n + ':' + i.left).join()]), [['Nursery A', 'Pucuk merah:25'], ['Toko B', 'Batu:6']]);
});

t('biaya: harga beli kosong dihitung sebagai belum lengkap, garansi hanya yang ditanggung sendiri', () => {
  const c = L.costs({ mat: [{ q: 2, h: 100 }, { q: 5 }], inv: [{ t: 'tukang', a: 300 }, { t: 'lain', a: 50 }, { t: 'owner', a: 999 }],
    dead: [{ q: 2, h: 10, by: 'Kami', st: 'Diganti' }, { q: 9, h: 10, by: 'Supplier', st: 'Diganti' }, { q: 9, h: 10, by: 'Kami', st: 'Belum' }] }, 250);
  assert.deepStrictEqual(c, { mat: 200, upah: 300, other: 50, dead: 20, total: 570, noPrice: 1 });
});

t('perawatan dan pengingat', () => {
  assert.strictEqual(L.addMonths('2026-01-31', 1), '2026-02-28');
  assert.strictEqual(L.addMonths('2026-11-15', 3), '2027-02-15');
  const p = { gr: { d: '2026-01-01', cm: 3, gm: 1, iv: 14 }, care: [{ d: '2026-01-10' }], dead: [{ st: 'Belum' }] };
  assert.strictEqual(L.care(p).next, '2026-01-24');
  assert.deepStrictEqual(L.reminders(p, '2026-01-26').map(r => r.t), ['Jadwal kunjungan perawatan terlewat 2 hari', 'Garansi tanaman berakhir 6 hari lagi', '1 catatan tanaman mati belum diganti']);
  assert.strictEqual(L.care({ ...p, care: [{ d: '2026-03-25' }] }).next, null, 'lewat masa perawatan');
  const q = { pn: { st: 'Dikirim', sent: '2026-01-01', u: '2026-02-01' }, tasks: [{ s: 1, b: '2026-01-02' }], inv: [{ t: 'owner', n: 'DP', st: 'Ditagih', jt: '2026-01-03' }, { t: 'owner', n: 'T2', st: 'Ditagih', jt: '2026-01-07' }, { t: 'owner', st: 'Dibayar', jt: '2026-01-01' }, { t: 'owner', st: 'Ditagih' }] };
  assert.deepStrictEqual(L.reminders(q, '2026-01-05').map(r => r.t), ['Penawaran belum dijawab 4 hari', 'Tagihan DP lewat jatuh tempo 2 hari', 'Tagihan T2 jatuh tempo 2 hari lagi', '1 tugas terlambat']);
  assert.deepStrictEqual(L.reminders({}, '2026-01-05'), []);
});

t('jadwal tukang: nama dipisah, bentrok antar lokasi, status dikabari ikut perubahan jadwal', () => {
  assert.deepStrictEqual(L.crew('Budi, Slamet dan  budi & Ramadan'), ['Budi', 'Slamet', 'Ramadan']);
  assert.deepStrictEqual(L.crew(null), []);
  const P = [
    { id: 1, name: 'Taman A', tasks: [{ id: 1, t: 'Rumput', who: 'Budi, Slamet', a: '2026-12-25', b: '2026-12-27', s: 0 }, { id: 2, t: 'Batu', who: 'budi', a: '2026-12-25', b: '', s: 0, jm: '07:30' },
      { id: 3, t: 'Selesai', who: 'Budi', a: '2026-12-25', b: '2026-12-26', s: 2 }, { id: 4, t: 'Tanpa tanggal', who: 'Budi', a: '', b: '', s: 0 }] },
    { id: 2, name: 'Kolam B', tasks: [{ id: 1, t: 'Gali', who: 'BUDI', a: '2026-12-27', b: '2026-12-28', s: 1 }, { id: 5, t: 'Pasir', who: '', a: '2026-12-26', b: '2026-12-26', s: 0 }] },
    { id: 3, par: 1, name: 'Taman A tahap 2', tasks: [{ id: 1, t: 'Pagar', who: 'Slamet', a: '2026-12-26', b: '2026-12-26', s: 0 }] }];
  const R = L.crewPlan(P, '08:00'), of = (n, x) => R.filter(e => e.key === n && e.t === x)[0];
  assert.strictEqual(R.length, 6);
  assert.deepStrictEqual(of('budi', 'Rumput').x, ['Kolam B']);
  assert.deepStrictEqual(of('budi', 'Batu').x, [], 'tugas satu hari tidak bentrok dengan hari lain');
  assert.deepStrictEqual(of('slamet', 'Rumput').x, [], 'sub-proyek dianggap satu lokasi');
  assert.strictEqual(of('', 'Pasir').n, '');
  assert.ok(R.filter(e => e.key === 'budi').every(e => e.n === 'Budi'), 'penulisan nama disamakan');
  const G = L.crewStarts(R, '2026-12-25', '2026-12-26');
  assert.deepStrictEqual(G.map(g => [g.n, g.a, g.jm, g.items.length, g.st]), [['Budi', '2026-12-25', '07:30', 2, ''], ['Slamet', '2026-12-25', '08:00', 1, ''], ['Slamet', '2026-12-26', '08:00', 1, ''], ['', '2026-12-26', '08:00', 1, '']]);
  L.crewMark(P, G[0], 'bisa');
  const again = () => L.crewStarts(L.crewPlan(P, '08:00'), '2026-12-25', '2026-12-31').filter(g => g.key === 'budi')[0].st;
  assert.strictEqual(again(), 'bisa');
  P[0].tasks[1].jm = '09:00'; assert.strictEqual(again(), 'ubah', 'jam berubah setelah dikabari');
  L.crewMark(P, L.crewStarts(L.crewPlan(P, '08:00'), '2026-12-25', '2026-12-25')[0], ''); assert.strictEqual(again(), '');
});

t('nomor WA dan pesan tukang', () => {
  assert.deepStrictEqual(['0812-3456-7890', '+62 812 3456 7890', '62812 34567890', '81234567890', '0062 81234567890', '+65 9123 4567'].map(L.waNum), Array(5).fill('6281234567890').concat('6591234567'));
  assert.deepStrictEqual(['', null, '0812', 'abc', '08123456789012345678'].map(L.waNum), ['', '', '', '', '']);
  const g = { n: 'Slamet', a: '2026-12-25', jm: '08:00', st: '', items: [{ t: 'Pasang batu', p: { name: 'Taman A' }, loc: 'Jl. Melati 12' }] };
  const m = L.crewMsg(g, 'CV Contoh');
  assert.ok(/^Halo Slamet,/.test(m) && m.includes('Jumat, 25 Desember 2026') && m.includes('08.00') && m.includes('Taman A, Jl. Melati 12') && m.includes('BISA atau TIDAK') && m.endsWith('CV Contoh'), m);
  assert.ok(!/besok|hari ini/i.test(m), 'pesan dijadwalkan: pakai tanggal, bukan kata besok');
  assert.ok(L.crewMsg({ ...g, st: 'ubah' }, 'CV').includes('PERUBAHAN JADWAL'));
});

t('berkas kalender: satu acara per tugas, alarm, dan teks aman', () => {
  const g = n => ({ n, a: '2026-12-25', jm: '08:00', items: [{ pid: 1, id: 7, t: 'Gali; pasang, rapikan', p: { name: 'Taman\nA' }, loc: '' }] });
  const s = L.crewIcs([g('Budi'), g('Slamet')], new Date('2026-12-24T00:00:00Z'));
  assert.strictEqual(s.split('BEGIN:VEVENT').length - 1, 1, 'dua tukang di tugas yang sama = satu acara');
  assert.ok(s.includes('DTSTART:20261225T080000\r\n') && s.includes('DTEND:20261225T090000') && s.includes('TRIGGER:-P1D') && s.includes('TRIGGER:-PT1H') && s.includes('UID:jlp-1-7@'));
  const u = s.replace(/\r\n /g, '');
  assert.ok(u.includes('Gali\\; pasang\\, rapikan') && u.includes('Taman\\nA') && u.includes('Budi\\, Slamet'), u);
  assert.ok(s.split('\r\n').every(l => Buffer.byteLength(l) <= 75), 'baris dilipat');
});
console.log('proyek-logic OK');
