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

  // ---------- Bibit, termin, belanja, laba, garansi ----------
  const pos = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
  // Rumus sama dengan kalkulator tanam di Katalog (pola segitiga lebih rapat).
  function plantCount(area, spacingCm, { tri = false, extra = 0 } = {}) {
    const a = pos(area), s = pos(spacingCm); if (!a || !s) return 0;
    const base = Math.ceil(a / ((s / 100) ** 2 * (tri ? 0.8660254 : 1)) - 1e-9);
    return Math.ceil(base * (1 + pos(extra) / 100) - 1e-9);
  }

  // Termin: { id, n, pc: persen kontrak, at: progres minimal }. Yang sudah ditagih memakai nilai tagihannya;
  // sisanya membagi nilai kontrak yang belum ditagih, jadi tambah kurang di tengah jalan ikut terbagi dan total tidak pernah lebih.
  function terms(p, progress) {
    const list = (p.tm || []).slice().sort((a, b) => a.at - b.at || a.id - b.id), pn = p.pn || {};
    const cv = contractValue(p), rab = (p.rab || []).reduce((a, x) => a + x.q * x.h, 0);
    const base = cv || (pn.st ? pn.a || 0 : rab), open = cv > 0 || (!pn.st && rab > 0);
    const owner = (p.inv || []).filter(i => i.t === 'owner'), total = list.reduce((a, t) => a + pos(t.pc), 0), ok = Math.abs(total - 100) < 0.01;
    const invOf = t => owner.find(i => String(i.tm) === String(t.id));
    const rest = list.filter(t => !invOf(t)), restPc = rest.reduce((a, t) => a + pos(t.pc), 0);
    const left = Math.max(0, base - owner.reduce((a, i) => a + (i.a || 0), 0)); let used = 0;
    const rows = list.map(t => {
      const inv = invOf(t); if (inv) return { ...t, inv, a: inv.a, st: inv.st };
      let a = !ok ? round(base * pos(t.pc) / 100) : t === rest[rest.length - 1] ? round(left) - used : round(left * pos(t.pc) / (restPc || 1));
      used += a;
      return { ...t, a, st: ok && open && a > 0 && progress >= t.at ? 'Bisa ditagih' : 'Menunggu' };
    });
    return { rows, total, ok, base, open, can: rows.filter(r => r.st === 'Bisa ditagih').reduce((a, r) => a + r.a, 0) };
  }

  // Baris penyesuaian memuat overhead dan profit: jangan tampil di dokumen untuk klien.
  const isAdjust = x => /^Penyesuaian ke nilai penawaran/.test(x.n || '');

  // Sisa belanja per pemasok. Item yang seluruh harganya upah (tarif tukang = harga) dan yang ditandai bukan belanja dilewati.
  function shopping(p) {
    const mat = p.mat || [], g = new Map();
    (p.rab || []).forEach(x => {
      if ((x.k !== 'Tanaman' && x.k !== 'Material') || x.nb || (x.h > 0 && x.tw === x.h)) return;
      const got = mat.filter(m => String(m.rab) === String(x.id)), left = Math.round((x.q - got.reduce((a, m) => a + pos(m.q), 0)) * 100) / 100;
      if (!(left > 0)) return;
      const last = got.filter(m => m.sup).sort((a, b) => (a.d < b.d ? 1 : -1))[0], sup = String(x.sup || (last && last.sup) || '').trim();
      const key = sup.toLowerCase(); if (!g.has(key)) g.set(key, { sup, items: [] });
      g.get(key).items.push({ id: x.id, n: x.n, u: x.u, left });
    });
    return [...g.values()].sort((a, b) => !a.sup - !b.sup || a.sup.localeCompare(b.sup));
  }

  // Biaya yang benar-benar tercatat. wage = upah selesai menurut opname; tagihan tukang bisa lebih besar (upah harian), jadi ambil yang terbesar.
  function costs(p, wage) {
    const sum = (a, fn) => (a || []).reduce((t, x) => t + (fn(x) || 0), 0);
    const mat = sum(p.mat, m => pos(m.q) * pos(m.h)), other = sum(p.inv, i => i.t === 'lain' && i.a);
    const upah = Math.max(wage || 0, sum(p.inv, i => i.t === 'tukang' && i.a));
    const dead = sum(p.dead, d => d.by === 'Kami' && d.st === 'Diganti' && pos(d.q) * pos(d.h));
    return { mat, upah, other, dead, total: mat + upah + other + dead, noPrice: (p.mat || []).filter(m => !pos(m.h)).length };
  }

  const addDays = (d, n) => ds(dn(d) + n);
  function addMonths(d, n) {
    const [y, m, day] = d.split('-').map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
    return new Date(Date.UTC(y, m - 1 + n, Math.min(day, last))).toISOString().slice(0, 10);
  }
  // gr = { d: serah terima, cm: bulan perawatan, gm: bulan garansi, iv: jarak kunjungan (hari) }
  function care(p) {
    const g = p.gr; if (!g || !ISO.test(g.d || '')) return null;
    const careEnd = addMonths(g.d, pos(g.cm)), warEnd = addMonths(g.d, pos(g.gm));
    const last = (p.care || []).map(v => v.d).filter(d => ISO.test(d || '') && d >= g.d).sort().pop() || g.d;
    const nx = addDays(last, pos(g.iv) || 14);
    return { careEnd, warEnd, next: pos(g.cm) && nx <= careEnd ? nx : null };
  }

  function reminders(p, today) {
    const out = [], add = (t, v, w) => out.push({ t, v, w: w ? 1 : 0 }), ago = d => dn(today) - dn(d), pn = p.pn || {};
    if (pn.st === 'Dikirim') {
      const rv = pn.rev && pn.rev[pn.rev.length - 1], sent = (rv && rv.d) || pn.sent;
      if (ISO.test(pn.u || '') && pn.u < today) add('Masa berlaku penawaran habis', 'pn', 1);
      else if (ISO.test(sent || '') && ago(sent) >= 3) add('Penawaran belum dijawab ' + ago(sent) + ' hari', 'pn');
    }
    (p.inv || []).forEach(i => {
      if (i.t !== 'owner' || i.st === 'Dibayar' || !ISO.test(i.jt || '')) return;
      const n = ago(i.jt), nm = 'Tagihan ' + (i.n || 'owner');
      if (n > 0) add(nm + ' lewat jatuh tempo ' + n + ' hari', 'op', 1); else if (n >= -3) add(nm + ' jatuh tempo ' + (n ? -n + ' hari lagi' : 'hari ini'), 'op');
    });
    const lt = (p.tasks || []).filter(t => t.s < 2 && t.b && t.b < today).length; if (lt) add(lt + ' tugas terlambat', 'board', 1);
    const c = care(p);
    if (c) {
      if (c.next && c.next <= today) add('Jadwal kunjungan perawatan ' + (c.next === today ? 'hari ini' : 'terlewat ' + ago(c.next) + ' hari'), 'gar', c.next < today);
      const l = -ago(c.warEnd); if (l >= 0 && l <= 14 && c.warEnd > p.gr.d) add('Garansi tanaman berakhir ' + (l ? l + ' hari lagi' : 'hari ini'), 'gar');
      const dead = (p.dead || []).filter(d => d.st !== 'Diganti').length; if (dead) add(dead + ' catatan tanaman mati belum diganti', 'gar', 1);
    }
    return out;
  }

  // ---------- Jadwal tukang ----------
  // Tugas menyimpan nama tukang di who (boleh beberapa), jam mulai di jm, dan kb = { nama: { d, j, st } }:
  // jadwal yang terakhir dikabarkan. Bila tanggal atau jam tugas berbeda dari kb, tukang perlu dikabari ulang.
  const JAM = /^([01]\d|2[0-3]):[0-5]\d$/;
  function crew(who) {
    const seen = new Set();
    return String(who || '').split(/[,;&+\/\n]|\s+dan\s+/i).map(s => s.trim().replace(/\s+/g, ' ')).filter(n => n && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  }
  // Satu baris per tukang per tugas yang belum selesai. x = proyek lain yang bertabrakan harinya; sub-proyek dianggap satu lokasi.
  function crewPlan(projects, jam) {
    const out = [], nm = new Map();   // nm: penulisan pertama dipakai, jadi "budi" dan "Budi" tampil sama
    (projects || []).forEach(p => (p.tasks || []).forEach(t => {
      if (t.s >= 2 || !ISO.test(t.a || '')) return;
      const names = crew(t.who), b = ISO.test(t.b || '') && t.b >= t.a ? t.b : t.a, jm = JAM.test(t.jm || '') ? t.jm : jam || '08:00';
      (names.length ? names : ['']).forEach(n => {
        const key = n.toLowerCase(); if (!nm.has(key)) nm.set(key, n);
        const k = t.kb && t.kb[key];
        out.push({ n: nm.get(key), key, pid: p.id, root: String(p.par || p.id), p, id: t.id, t: t.t, a: t.a, b, jm, st: !k || !k.st ? '' : k.d !== t.a || k.j !== jm ? 'ubah' : k.st });
      });
    }));
    out.forEach(e => { e.x = !e.key ? [] : [...new Set(out.filter(o => o.key === e.key && o.root !== e.root && o.a <= e.b && o.b >= e.a).map(o => o.p.name))]; });
    return out;
  }
  // Yang mulai bekerja di rentang tanggal: satu kelompok (satu pesan) per tukang per tanggal.
  function crewStarts(plan, from, to) {
    const g = new Map();
    plan.filter(e => e.a >= from && e.a <= to).forEach(e => {
      const k = e.a + '|' + e.key; if (!g.has(k)) g.set(k, { k, n: e.n, key: e.key, a: e.a, items: [] });
      g.get(k).items.push(e);
    });
    return [...g.values()].map(o => {
      const st = new Set(o.items.map(e => e.st));
      return { ...o, jm: o.items.map(e => e.jm).sort()[0], x: [...new Set(o.items.flatMap(e => e.x))], st: st.has('ubah') || (st.has('') && st.size > 1) ? 'ubah' : [...st][0] };
    }).sort((a, b) => a.a.localeCompare(b.a) || !a.key - !b.key || a.jm.localeCompare(b.jm) || a.n.localeCompare(b.n));
  }
  function crewMark(projects, g, st) {
    g.items.forEach(e => {
      const p = projects.find(x => x.id === e.pid), t = p && p.tasks.find(x => x.id === e.id); if (!t) return;
      t.kb = { ...t.kb, [g.key]: { d: e.a, j: e.jm, st } };
    });
  }
  // Nomor untuk wa.me: angka saja dengan kode negara. Kosong bila tidak masuk akal.
  function waNum(s) {
    s = String(s || '').trim(); let d = s.replace(/\D/g, '');
    if (s[0] !== '+') d = d.startsWith('00') ? d.slice(2) : d[0] === '0' ? '62' + d.slice(1) : d[0] === '8' ? '62' + d : d;
    return d.length >= 10 && d.length <= 15 ? d : '';
  }
  const hari = d => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  // Tanggal ditulis lengkap, tanpa kata "besok": pesan bisa dijadwalkan terkirim di hari lain.
  function crewMsg(g, sender) {
    const jobs = g.items.flatMap(e => ['', 'Pekerjaan: ' + e.t, 'Lokasi: ' + e.p.name + (e.loc ? ', ' + e.loc : '')].concat(g.items.length > 1 ? ['Jam: ' + e.jm.replace(':', '.')] : []));
    return ['Halo ' + g.n + ',', ''].concat(g.st === 'ubah' ? ['*PERUBAHAN JADWAL*', 'Jadwal di pesan sebelumnya tidak berlaku.', ''] : [], ['Jadwal mulai kerja Anda:', '*' + hari(g.a) + ', pukul ' + g.jm.replace(':', '.') + '*'], jobs, ['', 'Mohon balas BISA atau TIDAK. Terima kasih.', sender]).join('\n');
  }
  // Kalender (.ics) untuk alarm di HP pemakai: jam setempat, alarm sehari dan satu jam sebelumnya. UID tetap agar impor ulang memperbarui acara.
  function crewIcs(groups, now) {
    const ev = new Map(), esc = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
    groups.forEach(g => g.items.forEach(e => { const k = e.pid + '-' + e.id; if (!ev.has(k)) ev.set(k, { e, a: g.a, jm: e.jm || g.jm, who: [] }); if (g.n) ev.get(k).who.push(g.n); }));
    const st = now.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gastudio Project//Jadwal tukang//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(({ e, a, jm, who }, k) => {
      const end = new Date(Date.parse(a + 'T' + jm + ':00Z') + 36e5).toISOString(), loc = e.p.name + (e.loc ? ', ' + e.loc : ''), sum = esc('Mulai: ' + e.t + (who.length ? ' (' + who.join(', ') + ')' : ''));
      L.push('BEGIN:VEVENT', 'UID:jlp-' + k + '@gastudio-project', 'DTSTAMP:' + st, 'SEQUENCE:' + Math.floor(now / 6e4), 'DTSTART:' + (a + 'T' + jm + '00').replace(/[-:]/g, ''), 'DTEND:' + end.slice(0, 19).replace(/[-:]/g, ''), 'SUMMARY:' + sum, 'LOCATION:' + esc(loc));
      ['-P1D', '-PT1H'].forEach(x => L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:' + x, 'DESCRIPTION:' + sum, 'END:VALARM'));
      L.push('END:VEVENT');
    });
    // Baris maksimal 75 bita; 24 huruf aman sampai 3 bita per huruf.
    return L.concat('END:VCALENDAR').map(l => l.length <= 72 && /^[ -~]*$/.test(l) ? l : l.match(/.{1,24}/gu).join('\r\n ')).join('\r\n') + '\r\n';
  }

  root.ProyekLogic = { crew, crewPlan, crewStarts, crewMark, crewMsg, crewIcs, waNum, plantCount, terms, isAdjust, shopping, costs, care, addMonths, reminders, progSnap, progPoints, sCurve, beforeAfter, templateFrom, fromTemplate, tasksFromPack, addRevision, syncRevStatus, changedSinceSent, contractValue, syncCco, svDrift, matchCatalog };
})(typeof window !== 'undefined' ? window : globalThis);
