/* Logika murni modul Proyek (tanpa DOM) agar bisa diuji: paket pekerjaan, revisi penawaran,
   tambah kurang, perubahan survei, pencocokan harga katalog. Diuji: node test/proyek-logic.test.js */
(function (root) {
  'use strict';
  const round = n => Math.round(Number(n) || 0);

  // Paket pekerjaan: tugas dari template tiap jenis, berurutan dalam satu jenis, jenis berbeda paralel.
  function tasksFromPack(cats, baseId) {
    const out = []; let n = 0;
    cats.forEach(c => {
      let prev = null;
      (c.tpl || []).forEach(name => {
        const id = baseId + (n++);
        const t = { id, t: name, who: '', a: '', b: '', k: c.id, s: 0 };
        if (prev != null) t.dep = prev;
        out.push(t); prev = id;
      });
    });
    return out;
  }

  // Riwayat penawaran: tiap pengiriman = satu revisi bernomor.
  function addRevision(pn, today) {
    pn.rev = pn.rev || [];
    const last = pn.rev[pn.rev.length - 1];
    if (last && last.st === 'Dikirim') last.st = 'Diganti';
    // id unik agar dua perangkat yang sama-sama mengirim revisi tergabung saat sinkron, bukan dianggap satu data
    pn.rev.push({ id: Date.now() * 100 + pn.rev.length, no: pn.rev.length + 1, a: pn.a || 0, d: today, st: pn.st || 'Draf' });
  }
  function syncRevStatus(pn) {
    const r = pn.rev && pn.rev[pn.rev.length - 1];
    if (r) r.st = pn.st;
  }
  function changedSinceSent(pn) {
    const r = pn && pn.rev && pn.rev[pn.rev.length - 1];
    return !!r && pn.st === 'Dikirim' && round(r.a) !== round(pn.a);
  }

  // Pekerjaan tambah kurang (CCO)
  const approved = c => c.st === 'Disetujui';
  function contractValue(p) {
    const pn = p.pn || {};
    if (pn.st !== 'Disetujui') return 0;
    return (pn.a || 0) + (p.cco || []).filter(approved).reduce((a, c) => a + (c.a || 0), 0);
  }
  // Yang disetujui menjadi satu baris RAB (agar opname dan tagihan ikut), yang lain dikeluarkan.
  // Tambahan mulai 0%; pengurangan langsung 100% supaya nilai kontrak turun saat itu juga.
  function syncCco(p) {
    p.rab = p.rab || [];
    (p.cco || []).forEach(c => {
      const i = p.rab.findIndex(x => x.cco === c.id);
      if (!approved(c)) { if (i >= 0) p.rab.splice(i, 1); return; }
      const name = 'Tambah/kurang: ' + c.n;
      if (i >= 0) { p.rab[i].n = name; p.rab[i].h = c.a; return; }
      p.rab.push({ id: Date.now() + Math.floor(Math.random() * 1e6), n: name, k: 'Lainnya', q: 1, u: 'ls', h: c.a, tk: '', j: '', cco: c.id, man: true, pct: c.a < 0 ? 100 : 0 });
    });
  }

  // RAB dibuat dari survei; kalau total survei bergeser sesudahnya, RAB belum ikut.
  function svDrift(p, s) {
    if (!p || p.rbsv == null || !s) return null;
    const base = round(p.rbsv), now = round(s.grand);
    return Math.abs(now - base) < 1 ? null : { base, now, diff: now - base };
  }

  // Harga katalog untuk item survei yang belum berharga. Kecocokan per kata; seri = dilewati.
  // Kata yang tidak membedakan barang: "Batu alam" saja jangan dipakai untuk nat atau coating batu alam.
  const GENERIC = new Set(['batu', 'alam', 'pasang', 'pasangan', 'material', 'bahan', 'jasa']);
  const words = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2);
  function matchCatalog(items, catalog) {
    const out = [];
    items.forEach(it => {
      if ((it.mat || 0) > 0 || (it.lab || 0) > 0) return;
      const w = words(it.n).filter(x => x !== 'pasang' && x !== 'pasangan'); if (!w.length) return;
      let best = [], bestScore = 0;
      catalog.forEach(c => {
        const cw = words(c.name); if (!cw.length) return;
        if (!cw.every(x => w.includes(x))) return;                          // semua kata katalog ada di nama item
        const distinct = cw.some(x => !GENERIC.has(x));
        if (!distinct && cw.length / w.length < 0.6) return;                // nama umum harus hampir sama dengan item
        const score = cw.length * 10 + (cw.length === w.length ? 1 : 0);
        if (score > bestScore) { best = [c]; bestScore = score; } else if (score === bestScore) best.push(c);
      });
      if (best.length === 1) out.push({ id: it.id, cat: best[0].name, mat: round(best[0].price), lab: round(best[0].labor) });
    });
    return out;
  }

  // Foto sebelum (dari survei) dan sesudah (ba = { areaId: [{ u, d }] }) per area survei.
  // Dengan rentang tanggal: hanya area yang punya foto sesudah di rentang itu. Gambar kerja sketsa (sk-) bukan foto lokasi.
  function beforeAfter(rec, ba, from, to) {
    if (!rec || !Array.isArray(rec.areas)) return [];
    const photos = Array.isArray(rec.photos) ? rec.photos : [], ranged = !!(from || to);
    return rec.areas.map(a => {
      const after = ((ba || {})[a.id] || []).filter(x => (!from || x.d >= from) && (!to || x.d <= to));
      const before = photos.filter(p => p && p.areaId === a.id && p.file && String(p.file).indexOf('sk-') !== 0).map(p => ({ file: p.file, name: p.name || '', note: p.note || '' }));
      return { id: a.id, name: a.name || 'Area', before, after };
    }).filter(x => !ranged || x.after.length);
  }

  // Template proyek: urutan tugas, SOP, dan item RAB tanpa orang, tanggal, status, dan progres.
  function templateFrom(p, name) {
    const tasks = p.tasks || [], idx = new Map(tasks.map((t, i) => [t.id, i]));
    return {
      name: String(name || p.name || 'Template'),
      tasks: tasks.map(t => ({ t: t.t, k: t.k || '', dep: t.dep != null && idx.has(t.dep) ? idx.get(t.dep) : -1 })),
      sop: (p.sop || []).map(s => ({ t: s.t, j: s.j || '', s: (s.s || []).map(x => x.t), i: (s.i || []).slice() })),
      rab: (p.rab || []).filter(x => !x.cco).map(x => { const o = { n: x.n, k: x.k, q: x.q, u: x.u, h: x.h, j: x.j || '' }; if (x.tw > 0) o.tw = x.tw; return o; })
    };
  }
  // Item RAB template disimpan sebagai rabTpl, tidak langsung masuk RAB: RAB terisi membuat proyek melompat ke tahap RAB.
  function fromTemplate(tpl, baseId) {
    let n = 0; const id = () => baseId + (n++);
    const tasks = (tpl.tasks || []).map(t => ({ id: id(), t: t.t, who: '', a: '', b: '', k: t.k || '', s: 0 }));
    (tpl.tasks || []).forEach((t, i) => { if (t.dep >= 0 && tasks[t.dep]) tasks[i].dep = tasks[t.dep].id; });
    return {
      tasks,
      sop: (tpl.sop || []).map(s => ({ id: id(), t: s.t, j: s.j || '', s: (s.s || []).map(x => ({ t: x, d: 0 })), i: (s.i || []).slice() })),
      rabTpl: (tpl.rab || []).map(x => ({ ...x, id: id(), tk: '' }))
    };
  }

  // Kurva S. Realisasi dicatat sebagai teks "YYYY-MM-DD:persen" agar dua perangkat tergabung saat sinkron tanpa bentrok;
  // entri baru hanya bila progres berubah, jadi garisnya bertangga. Rencana: bobot tiap item RAB dibagi rata
  // sepanjang tanggal tugas terkaitnya (item tanpa tugas bertanggal: sepanjang proyek).
  const DAY = 864e5, ISO = /^\d{4}-\d\d-\d\d$/;
  const dn = s => Date.parse(s + "T00:00:00Z") / DAY, ds = n => new Date(n * DAY).toISOString().slice(0, 10);
  const r1 = n => Math.round(n * 10) / 10;
  function progPoints(list) {
    const m = new Map();
    (list || []).forEach(x => { const [d, v] = String(x).split(":"), pc = Number(v); if (ISO.test(d) && v !== "" && isFinite(pc)) m.set(d, Math.max(m.has(d) ? m.get(d) : -Infinity, pc)); });
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([d, pc]) => ({ d, pc }));
  }
  function progSnap(list, date, pc) {
    list = list || []; pc = r1(pc);
    const pts = progPoints(list), last = pts[pts.length - 1];
    if (last ? last.pc === pc : pc <= 0) return list;
    return list.filter(x => String(x).split(":")[0] !== date).concat(date + ":" + pc).slice(-400);
  }
  function sCurve(p, today) {
    const tasks = p.tasks || [], dated = t => !!t && ISO.test(t.a || "") && ISO.test(t.b || "") && t.b >= t.a;
    const ts = tasks.filter(dated), items = (p.rab || []).filter(x => x.q * x.h > 0);
    const total = items.reduce((a, x) => a + x.q * x.h, 0);
    if (!ts.length || !total) return null;
    const s0 = Math.min(...ts.map(t => dn(t.a))), s1 = Math.max(...ts.map(t => dn(t.b))) + 1;
    const byId = new Map(tasks.map(t => [t.id, t]));
    const spans = items.map(x => { const t = byId.get(x.tk); return dated(t) ? { a: dn(t.a), b: dn(t.b) + 1, w: x.q * x.h / total } : { a: s0, b: s1, w: x.q * x.h / total }; });
    const planAt = n => r1(100 * spans.reduce((s, x) => s + x.w * Math.min(1, Math.max(0, (n - x.a) / (x.b - x.a))), 0));
    const step = Math.max(1, Math.ceil((s1 - s0) / 60)), plan = [];
    for (let n = s0; n < s1; n += step) plan.push({ d: ds(n), pc: planAt(n) });
    plan.push({ d: ds(s1), pc: planAt(s1) });
    return { start: ds(s0), end: ds(s1), plan, actual: progPoints(p.pgh), planToday: ISO.test(today || "") ? planAt(dn(today) + 1) : null, at: d => planAt(dn(d) + 1) };
  }

  root.ProyekLogic = { progSnap, progPoints, sCurve, beforeAfter, templateFrom, fromTemplate, tasksFromPack, addRevision, syncRevStatus, changedSinceSent, contractValue, syncCco, svDrift, matchCatalog };
})(typeof window !== 'undefined' ? window : globalThis);
