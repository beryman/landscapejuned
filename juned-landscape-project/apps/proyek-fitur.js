/* Modul Proyek, bagian tambahan (v1.22): bibit, usulan visual manual, lembar presentasi, termin, berita acara,
   belanja sisa, laba, perawatan dan garansi. Memakai fungsi global proyek.html; hitungannya di lib/proyek-logic.js. */
'use strict';
const today = () => iso(new Date());
const gv = id => { const e = document.getElementById(id); return e ? e.value : ''; };
const opts = (list, sel) => list.map(o => '<option value="' + E(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + E(o[1]) + '</option>').join('');
// Kartu yang sama dengan ringkasan di Opname.
const card = (l, v, s) => '<div style="background:var(--moss2);padding:12px 14px"><span>' + l + '</span><b style="font-size:20px;margin-top:4px' + (s ? ';color:var(--moss)' : '') + '">' + v + '</b></div>';
const fdY = d => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const kontrak = p => ProyekLogic.contractValue(p) || rabTot(p);
const qn = n => (+n).toLocaleString('id-ID');

/* ---------- Bibit dari luas area ---------- */
// Sebelum penawaran disetujui bibit masuk ke RAB survei: RAB proyek yang terisi membuat item survei tidak lagi disalin saat disetujui.
const bbToSurvey = p => !!p.sv && (p.pn || {}).st !== 'Disetujui' && !(p.rab || []).length;
function bbHtml(p) {
  if (!S.bb) return '';
  if (S.bb === 1) return '<div class="rp"><div class="m">Memuat luas survei dan katalog…</div></div>';
  const d = S.bb, pl = d.plants;
  if (!pl.length) return '<div class="rp nf"><b>Hitung bibit</b><p class="m">Katalog belum punya tanaman. Tambahkan tanaman beserta jarak tanam dan harganya di Katalog.</p><button class="g" id="bbx">Tutup</button></div>';
  const f0 = d.fields[0], p0 = pl[0];
  return '<div class="rp nf" id="bb"><b>Hitung bibit</b><div class="m" style="margin:2px 0 10px">Luas dibagi jarak tanam. Hasil masuk ke RAB ' + (bbToSurvey(p) ? 'survei, sehingga ikut ke penawaran' : 'proyek') + '. Jumlahnya masih bisa diubah.</div><div class="fg">' +
    (d.fields.length ? '<label>Bidang survei<select id="bbf">' + opts(d.fields.map((f, i) => [i, f.n + ' (' + qn(f.a) + ' m²)']).concat([['', 'Isi luas sendiri']]), 0) + '</select></label>' : '') +
    '<label>Luas (m²)<input type="number" min="0" step="any" id="bba" value="' + (f0 ? f0.a : '') + '"></label>' +
    '<label>Tanaman<select id="bbp">' + opts(pl.map((x, i) => [i, x.n]), 0) + '</select></label>' +
    '<label>Jarak tanam (cm)<input type="number" min="1" step="any" id="bbs" value="' + (p0.s || '') + '"></label>' +
    '<label>Pola<select id="bbt"><option value="">Kotak</option><option value="1">Segitiga (selang-seling)</option></select></label>' +
    '<label>Cadangan (%)<input type="number" min="0" max="100" id="bbe" value="5"></label></div>' +
    '<p id="bbr" role="status" aria-live="polite" style="margin:12px 0"></p><div class="add" style="margin:0"><button id="bbadd">Tambahkan ke RAB</button><button class="g" id="bbx">Tutup</button></div></div>';
}
function bbCalc() {
  const pl = S.bb.plants[+gv('bbp')], q = ProyekLogic.plantCount(gv('bba'), gv('bbs'), { tri: !!gv('bbt'), extra: gv('bbe') }), r = document.getElementById('bbr');
  if (r) r.innerHTML = q ? '<b>' + qn(q) + ' ' + E(pl.u) + ' ' + E(pl.n) + '</b>' + (pl.h ? ', ' + rp(q * pl.h) + ' (' + rp(pl.h) + ' per ' + E(pl.u) + ')' : ', harga belum diisi di Katalog') : 'Isi luas dan jarak tanam.';
  return { pl, q };
}
function bbOpen(p) {
  const sh = JLP.shell(); if (!sh || !sh.plantData) { note('Hitung bibit tersedia di dalam aplikasi Gastudio Project.'); return; }
  S.bb = 1; render();
  sh.plantData(p.sv || '').then(d => { S.bb = d; }).catch(() => { S.bb = null; note('Katalog atau survei gagal dibaca. Coba lagi.'); }).then(() => { render(); if (S.bb && document.getElementById('bb')) bbCalc(); });
}
function bbAdd(p, btn) {
  const { pl, q } = bbCalc(); if (!q) { note('Isi luas dan jarak tanam dulu.'); return; }
  const item = { n: pl.n, k: 'Tanaman', q, u: pl.u, h: pl.h, sup: pl.sup }, msg = q + ' ' + pl.u + ' ' + pl.n + ' ditambahkan ke RAB ';
  if (!bbToSurvey(p)) { JLP.addRabItems(p.id, [item]); render(); if (document.getElementById('bb')) bbCalc(); note(msg + 'proyek.'); return; }
  btn.disabled = true;
  JLP.shell().addSurveyItem(p.sv, item).then(ok => {
    btn.disabled = false;
    if (!ok) { note('RAB survei belum siap. Buka lembar survei sekali, lalu coba lagi.'); return; }
    lg(p, 'Bibit ditambahkan ke RAB survei: ' + pl.n + ' ' + q); save(); S.svs = null; loadSv(); note(msg + 'survei.');
  }).catch(() => { btn.disabled = false; note('Gagal menyimpan ke RAB survei. Coba lagi.'); });
}

/* ---------- Usulan visual lewat aplikasi Gemini (tanpa kunci API) ---------- */
// HP memakai menu Bagikan; komputer memakai papan klip karena menu Bagikan di sana tidak memuat Gemini.
const vzTouch = () => matchMedia('(pointer:coarse)').matches && !!navigator.canShare;
const vzManual = id => {
  const hp = vzTouch(), b = (a, l, g) => '<button' + (g ? ' class="g"' : '') + ' data-' + a + '="' + id + '">' + l + '</button>';
  return '<details class="nf" style="margin-top:8px"' + (gemCfg().key ? '' : ' open') + '><summary class="m">Pakai akun Gemini Anda, tanpa kunci API</summary><ol class="m" style="margin:8px 0;padding-left:20px"><li>Pilih gaya dan tulis ide di atas.</li>' +
    (hp ? '<li>Tekan Kirim ke Gemini, lalu pilih aplikasi Gemini. Bila perintahnya tidak ikut, tempel saja: sudah disalin.</li>' : '<li>Tekan Salin perintah dan buka Gemini, lalu tempel di sana. Kembali ke sini, salin foto, lalu tempel juga.</li>') +
    '<li>Salin gambar hasilnya di Gemini, lalu tekan Tempel hasil. Bisa juga simpan gambarnya dan unggah.</li></ol><div class="add" style="margin:0 0 8px">' +
    (hp ? b('vzsh', 'Kirim ke Gemini') : b('vzcp', 'Salin perintah dan buka Gemini') + b('vzci', 'Salin foto')) + b('vzdl', 'Unduh foto', 1) + '</div><div class="add" style="margin:0">' + b('vzps', 'Tempel hasil') +
    '<input type="file" accept="image/*" id="vzu-' + id + '" aria-label="Gambar hasil dari Gemini">' + b('vzup', 'Unggah hasil', 1) + '</div></details>';
};
const vzPrompt = id => GeminiVisual.prompt(gv('vzi-' + id).trim(), gv('vzs-' + id));
const toPng = u => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(b => b ? ok(b) : no(new Error('png')), 'image/png'); }; im.onerror = no; im.src = u; });
function vzSave(p, id, blob, btn) {
  const a = vzArea(p, id), ide = gv('vzi-' + id).trim(), st = gv('vzs-' + id); btn.disabled = true;
  return shrink(blob).then(blobUrl).then(u => { p.vz = p.vz || {}; p.vz[id] = (p.vz[id] || []).concat([{ id: Date.now(), u, d: today(), src: a.i, st, ide }]); lg(p, 'Menambah usulan visual: ' + (a.a ? a.a.name : 'Area')); save(); render(); note('Usulan visual ditambahkan.'); })
    .catch(() => { btn.disabled = false; note('Gambar tidak bisa dibaca. Gunakan JPG atau PNG.'); });
}
function vzArea(p, id) {
  const a = ProyekLogic.beforeAfter(S.sph.rec, p.ba).find(x => String(x.id) === id), bf = a ? a.before.filter(x => S.sph.data[x.file]) : [], i = +gv('vzp-' + id) || 0;
  return { a, i, src: bf[i] && S.sph.data[bf[i].file] };
}

/* ---------- Dokumen untuk klien ---------- */
// Dua template dengan susunan yang sama; yang berbeda hanya kepala dokumen dan gaya tabel.
const TPL = [['studio', 'Studio'], ['surat', 'Surat resmi']];
const DOC_CSS = `body{font:13px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#1f2a22;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1,h2,p{margin:0}h1{font-size:27px;line-height:1.2}h2{font-size:15px;margin:24px 0 6px;color:#244d3b;break-after:avoid}ul{margin:4px 0 0 18px;padding:0}.m{color:#5c675e}.late{color:#b54845}
.tp{display:flex;justify-content:space-between;align-items:center;gap:24px}.br{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700}.br img{height:40px}.br img.u{height:46px;max-width:160px;object-fit:contain;background:#fff;border-radius:6px}.ad{white-space:pre-line;font-size:11px;text-align:right}
.inf{display:grid;margin:16px 0 0}.inf span{color:#5c675e}.inf b{font-weight:400}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:7px 0;border-bottom:1px solid #d8ddd6}th+th,td+td{padding-left:16px}tr{break-inside:avoid}thead,thead tr{break-after:avoid}.n{text-align:right;white-space:nowrap}
.g{display:grid;grid-template-columns:1fr 1fr;gap:10px;break-inside:avoid;margin-bottom:14px}.g p{margin:0 0 4px}.g img{width:100%;height:230px;object-fit:cover}.ph{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}.ph img{width:100%;height:130px;object-fit:cover}
.rp{break-inside:avoid;border-bottom:1px solid #d8ddd6;padding:10px 0 12px}.rp p{white-space:pre-wrap}.t{font-size:24px;font-weight:700;color:#244d3b}.k{break-inside:avoid}.ttd{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:36px;break-inside:avoid;text-align:center}.ttd span{display:block;margin-top:70px;border-top:1px solid #1f2a22;padding-top:4px;min-height:22px}@page{size:A4;margin:14mm}`;
const TPL_CSS = {
  studio: `.hd{background:#244d3b;color:#f4f1e8;border-radius:8px;padding:18px 22px 22px}.jd{margin-top:30px}.jd p{color:#d9b86c}.inf{grid-template-columns:1fr 1fr;gap:10px 24px}.inf span{display:block;font-size:12px}th{color:#244d3b;border-bottom:1.5px solid #244d3b}`,
  surat: `.tp{border-bottom:2px solid #244d3b;padding-bottom:12px}.ad{color:#5c675e}.jd{margin-top:22px}h1{font-size:21px}h2{color:#1f2a22}.jd p{color:#5c675e}.inf{grid-template-columns:130px 1fr;gap:3px 0}.inf div{display:contents}th{border-top:1px solid #1f2a22;border-bottom:1px solid #1f2a22}.t{color:#1f2a22}`
};
const tplOf = k => (S.cfg.tp || {})[k] || (k === 'bast' ? 'surat' : 'studio');
const setTpl = (k, v) => { if (TPL_CSS[v] && v !== tplOf(k)) { S.cfg.tp = Object.assign({}, S.cfg.tp, { [k]: v }); saveCfg(); } };
const tplSel = k => '<select data-tpl="' + k + '" aria-label="Template dokumen">' + opts(TPL.map(t => [t[0], 'Template ' + t[1]]), tplOf(k)) + '</select>';
const tplField = k => ({ l: 'Template', o: TPL.slice().sort((a, b) => (b[0] === tplOf(k)) - (a[0] === tplOf(k))) });
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.tpl; if (k) setTpl(k, e.target.value); });
// Nama, alamat, dan logo usaha satu sumber dengan Survei (landspace:cfg), diisi di Pengaturan.
async function identitas() {
  const c = JSON.parse(await KV.get('landspace:cfg') || '{}'), raw = c.logoFile ? await KV.get('landspace:photo:' + c.logoFile) : null;
  return S.us = { co: (c.company || '').trim(), ad: (c.companyAddress || '').trim(), logo: raw ? JSON.parse(raw).data : '' };
}
function docHtml(k, o, body, u) {
  const T = tplOf(k), st = T === 'studio', co = u.co || S.cfg.co;
  // Tanda Gastudio hanya dipakai bila nama usaha belum diisi, supaya tidak tampil di dokumen usaha lain.
  const img = u.logo ? '<img class="u" src="' + E(u.logo) + '" alt="">' : co ? '' : '<img src="../icons/mark-' + (st ? 'cream' : 'green') + '.png" alt="">';
  const jd = st ? '<p>' + E(o.jenis) + '</p><h1>' + E(o.judul) + '</h1>' : '<h1>' + E(o.jenis) + '</h1><p>' + E(o.judul) + '</p>';
  return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + E(o.jenis + ' ' + o.judul) + '</title><style>' + DOC_CSS + TPL_CSS[T] + '</style></head><body><div class="hd"><div class="tp"><div class="br">' + img + '<span>' + E(sender()) + '</span></div><div class="ad">' + E(u.ad) + '</div></div><div class="jd">' + jd + '</div></div>' +
    '<div class="inf">' + o.info.filter(r => r[1]).map(r => '<div><span>' + r[0] + '</span><b>' + E(r[1]) + '</b></div>').join('') + '</div>' + body + '</body></html>';
}
const doc = (k, o, body) => identitas().then(u => printDoc(docHtml(k, o, body, u))).catch(() => note('Dokumen gagal dibuat. Coba lagi.'));
const setCo = v => { if (v && v !== S.cfg.co) { S.cfg.co = v; saveCfg(); } };

function presentation(p) {
  const sh = JLP.shell(), svs = p.sv && !S.svs && sh && sh.listSurveys ? sh.listSurveys().then(a => { S.svs = a; }) : Promise.resolve();
  const ph = p.sv && sh && sh.surveyPhotos ? sh.surveyPhotos(p.sv).then(r => { S.sph = { id: p.sv, rec: r, data: r ? r.data : {} }; }) : Promise.resolve();
  return Promise.all([svs, ph]).then(() => {
    const n = p.pn || {}, s = svOf(p), items = (s && s.items.length ? s.items : p.rab || []).filter(x => !ProyekLogic.isAdjust(x) && !x.cco);
    const areas = p.sv && S.sph && S.sph.rec ? ProyekLogic.beforeAfter(S.sph.rec, p.ba) : [];
    let h = '', ai = false;
    areas.forEach(a => {
      const bf = a.before.filter(x => S.sph.data[x.file]), v = ((p.vz || {})[a.id] || []).slice(-1)[0], b = bf[v ? v.src : 0] || bf[0]; if (!b && !v) return;
      if (v) ai = true;
      h += '<h2>' + E(a.name) + '</h2>' + (v && v.ide ? '<div class="m">' + E(v.ide) + '</div>' : '') + '<div class="g">' + (b ? '<div><p class="m">Kondisi sekarang</p><img src="' + E(S.sph.data[b.file]) + '" alt=""></div>' : '') + (v ? '<div><p class="m">Usulan</p><img src="' + E(v.u) + '" alt=""></div>' : '') + '</div>';
    });
    if (ai) h += '<p class="m">Gambar usulan dibuat dengan AI sebagai gambaran. Hasil akhir mengikuti gambar kerja dan penawaran.</p>';
    if (items.length) h += '<h2>Lingkup pekerjaan</h2><table><thead><tr><th>Pekerjaan</th><th class="n">Volume</th></tr></thead><tbody>' + items.map(x => '<tr><td>' + E(x.n) + '</td><td class="n">' + qn(x.q) + ' ' + E(x.u) + '</td></tr>').join('') + '</table>';
    h += '<div class="k"><h2>Nilai penawaran</h2><div class="t">' + rp(n.a || 0) + '</div>';
    const T = ProyekLogic.terms(p, 0); if (T.ok && T.rows.length) h += '<h2>Termin pembayaran</h2><table>' + T.rows.map(t => '<tr><td>' + E(t.n) + '</td><td>' + termWhen(t) + '</td><td class="n">' + qn(t.pc) + '%</td></tr>').join('') + '</table>';
    return doc('pres', { jenis: 'Presentasi penawaran', judul: p.name, info: [['Klien', p.client], ['Tanggal', fdY(today())], ['Nomor', n.no], ['Berlaku sampai', n.u && fdY(n.u)]] }, h + '</div>');
  });
}

function beritaAcara(p) {
  const no = 'BA-' + today().replace(/-/g, '').slice(0, 6) + '-' + String((p.bast || []).length + 1).padStart(2, '0');
  dlg('Berita acara opname', [{ l: 'Nomor', v: no }, { l: 'Tanggal', v: today(), t: 'date' }, { l: 'Pihak pertama (pemberi tugas)', v: p.client || '' }, { l: 'Pihak kedua (pelaksana)', v: (S.us || {}).co || S.cfg.co || '' }, { l: 'Lokasi pekerjaan', v: p.lok || (svOf(p) || {}).address || '' }, tplField('bast')], v => {
    if (!v[1]) { note('Isi tanggal berita acara.'); return; }
    const t = opT(p), R = (p.rab || []).filter(x => !ProyekLogic.isAdjust(x) && x.q * x.h > 0);
    setTpl('bast', v[5]); setCo(v[3].trim()); p.lok = v[4].trim(); p.bast = (p.bast || []).concat([{ id: Date.now(), no: v[0], d: v[1], pc: t.pc }]); lg(p, 'Berita acara opname ' + v[0] + ', progres ' + t.pc + '%'); save(); render();
    const kv = a => '<table>' + a.map(r => '<tr><td>' + r[0] + '</td><td class="n">' + r[1] + '</td></tr>').join('') + '</table>';
    doc('bast', { jenis: 'Berita acara opname pekerjaan', judul: p.name, info: [['Nomor', v[0]], ['Tanggal', fdY(v[1])], ['Lokasi', p.lok]] }, '<p style="margin:18px 0 14px">Pada tanggal ' + fdY(v[1]) + ' telah dilakukan pemeriksaan bersama atas pekerjaan <b>' + E(p.name) + '</b>, antara <b>' + E(v[2] || '-') + '</b> selaku pihak pertama dan <b>' + E(v[3] || '-') + '</b> selaku pihak kedua, dengan hasil sebagai berikut.</p>' +
      '<table><thead><tr><th>Pekerjaan</th><th class="n">Volume kontrak</th><th class="n">Terpasang</th><th class="n">Progres</th></tr></thead><tbody>' + R.map(x => '<tr><td>' + E(x.n) + '</td><td class="n">' + qn(x.q) + ' ' + E(x.u) + '</td><td class="n">' + qn(+volOf(p, x).toFixed(2)) + ' ' + E(x.u) + '</td><td class="n">' + qn(pctOf(p, x)) + '%</td></tr>').join('') + '</table>' +
      '<div class="k"><h2>Rekapitulasi</h2>' + kv([['Nilai kontrak', rp(kontrak(p))], ['Progres terbobot', t.pc + '%'], ['Nilai pekerjaan terpasang', rp(t.e)], ['Sudah ditagih', rp(t.ob)], ['Sudah dibayar', rp(t.op)]]) + '</div>' +
      '<p style="margin-top:14px">Demikian berita acara ini dibuat dan disetujui kedua belah pihak sebagai dasar penagihan.</p><div class="ttd"><div>Pihak pertama<span>' + E(v[2] || '') + '</span></div><div>Pihak kedua<span>' + E(v[3] || '') + '</span></div></div>');
  }, 'Buat PDF');
}

/* ---------- Termin ---------- */
const termWhen = t => +t.at > 0 ? 'Saat progres ' + (+t.at) + '%' : 'Setelah penawaran disetujui';
const TMP = { a: [['Uang muka', 30, 0], ['Termin 2', 40, 50], ['Pelunasan', 30, 100]], b: [['Uang muka', 50, 0], ['Pelunasan', 50, 100]] };
function tmHtml(p, pc) {
  const T = ProyekLogic.terms(p, pc), h = '<h3 class="sec">Termin pembayaran</h3><div class="rp nf">';
  if (!T.rows.length) return h + '<div class="m" style="margin-bottom:10px">Bagi nilai kontrak menjadi beberapa tagihan. Tombol Tagih aktif saat penawaran sudah disetujui dan progresnya tercapai.</div><div class="add" style="margin:0"><button data-tmp="a">30 / 40 / 30</button><button class="g" data-tmp="b">50 / 50</button></div></div>';
  return h + (T.ok ? '' : '<div class="late" style="margin-bottom:8px">Jumlah persen termin ' + qn(T.total.toFixed(2)) + '%. Harus 100% sebelum bisa ditagih.</div>') + (T.open ? '' : '<div class="m" style="margin-bottom:8px">Belum bisa ditagih: penawaran belum disetujui klien.</div>') +
    T.rows.map(t => {
      const inp = (k, w, l) => '<label class="m">' + l + '<br><input type="' + (k === 'n' ? 'text"' : 'number" min="0" max="100" step="any"') + ' data-tm="' + t.id + '|' + k + '" value="' + E(t[k]) + '" style="width:' + w + 'px;min-width:0"></label>';
      return '<div class="ln" style="flex-wrap:wrap;align-items:flex-end;justify-content:flex-start;gap:8px 12px">' + (t.inv ? '<span style="flex:1 1 190px"><b>' + E(t.n) + '</b><br><span class="m">' + qn(t.pc) + '% kontrak' + (t.inv.jt && t.st !== 'Dibayar' ? ', jatuh tempo ' + fd(t.inv.jt) : '') + '</span></span>' : inp('n', 150, 'Termin') + inp('pc', 76, 'Persen') + inp('at', 92, 'Saat progres')) +
        '<span style="min-width:120px"><b>' + rp(t.a) + '</b><br><span class="bd' + (t.st === 'Dibayar' ? ' ok' : '') + '">' + t.st + '</span></span><span class="add" style="margin:0 0 0 auto">' +
        (t.st === 'Bisa ditagih' ? '<button data-tmb="' + t.id + '">Tagih</button>' : '') + (t.st === 'Ditagih' ? '<button class="g" data-tmw="' + t.id + '">Pesan WhatsApp</button>' : '') + (t.inv ? '' : '<button class="g" data-xd="tm:' + t.id + '" aria-label="Hapus ' + E(t.n) + '">Hapus</button>') + '</span></div>';
    }).join('') + '<div class="add" style="margin:10px 0 0"><button class="g" id="tmadd">+ Termin</button></div></div>';
}
function tmBill(p, id) {
  const t = ProyekLogic.terms(p, opT(p).pc).rows.find(x => String(x.id) === id); if (!t || t.st !== 'Bisa ditagih') return;
  const due = new Date(); due.setDate(due.getDate() + 7);
  dlg('Tagih ' + t.n, [{ m: 'Nilai ' + rp(t.a) + ' dicatat sebagai tagihan ke owner.' }, { l: 'Jatuh tempo', v: iso(due), t: 'date' }], v => {
    // id tetap per termin: dua perangkat yang menagih termin sama tergabung menjadi satu tagihan saat sinkron
    p.inv = p.inv || []; p.inv.push({ id: 'tm' + t.id, tm: t.id, d: today(), t: 'owner', who: p.client || '', n: t.n, a: t.a, st: 'Ditagih', jt: v[v.length - 1] });
    lg(p, 'Tagihan ' + t.n + ': ' + rp(t.a)); save(); render();
  }, 'Catat tagihan');
}
const waOpen = lines => { S.wa = { t: lines.join('\n'), f: [] }; render(); const e = document.getElementById('watx'); if (e) e.scrollIntoView({ block: 'center' }); };

/* ---------- Belanja sisa ---------- */
function shopHtml(p) {
  const G = ProyekLogic.shopping(p), off = (p.rab || []).filter(x => x.nb);
  let h = '<h3 class="sec">Belanja sisa per pemasok</h3><div class="nf">';
  h += G.length ? G.map((g, i) => '<div class="rp"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><b>' + E(g.sup || 'Pemasok belum diisi') + '</b><button class="g" data-shw="' + i + '">Pesan WhatsApp</button></div>' + g.items.map(x => '<div class="ln" style="align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:150px">' + E(x.n) + '<br><b>' + qn(x.left) + ' ' + E(x.u) + '</b></span><span class="add" style="margin:0"><input type="text" data-sup="' + x.id + '" value="' + E(g.sup) + '" placeholder="Pemasok" aria-label="Pemasok ' + E(x.n) + '" style="min-width:120px;width:150px"><button class="g" data-nb="' + x.id + '">Bukan belanja</button></span></div>').join('') + '</div>').join('')
    : '<div class="m" style="margin-bottom:12px">Tidak ada sisa belanja. Daftar ini berisi item RAB tipe Tanaman dan Material yang belum terkirim penuh.</div>';
  if (off.length) h += '<details class="m" style="margin-bottom:12px"><summary>' + off.length + ' item ditandai bukan belanja</summary>' + off.map(x => '<div class="ln"><span>' + E(x.n) + '</span><button class="g" data-nb="' + x.id + '">Kembalikan</button></div>').join('') + '</details>';
  return h + '</div>';
}

/* ---------- Laba ---------- */
function laba(p) { const t = opT(p), c = ProyekLogic.costs(p, t.te), k = kontrak(p); return { t, c, k, now: t.e - c.total, room: k - c.total }; }
const signed = n => '<span' + (n < 0 ? ' class="late"' : '') + '>' + (n < 0 ? '-' : '') + rp(Math.abs(n)) + '</span>';
function labaV(p) {
  if (!(p.rab || []).length) return '<div class="empty">Isi RAB dulu agar laba bisa dihitung.</div>';
  const L = laba(p), c = L.c;
  return '<div class="sum">' + card('Nilai kontrak', rp(L.k)) + card('Biaya tercatat', rp(c.total)) + card('Laba sampai progres ' + L.t.pc + '%', signed(L.now), L.now >= 0) + card('Sisa kontrak setelah biaya', signed(L.room)) + '</div>' +
    '<p class="m">Laba = nilai pekerjaan selesai (' + rp(L.t.e) + ') dikurangi biaya tercatat. Material yang sudah dibeli tetapi belum terpasang membuat angka ini sementara lebih rendah.</p>' +
    (c.noPrice ? '<div class="nx w" style="margin-bottom:12px"><b>' + c.noPrice + ' pengiriman belum punya harga beli, jadi laba terlihat lebih besar dari sebenarnya.</b><button data-v="mat">Isi harga beli</button></div>' : '') +
    '<div style="overflow-x:auto"><table><tr><th>Biaya</th><th class="n">Jumlah</th></tr><tr><td>Belanja bahan (surat jalan)</td><td class="n">' + rp(c.mat) + '</td></tr><tr><td>Upah tukang <span class="m">(terbesar antara upah opname dan tagihan tukang)</span></td><td class="n">' + rp(c.upah) + '</td></tr><tr><td>Biaya lain <span class="m">(Opname, catatan tagihan)</span></td><td class="n">' + rp(c.other) + '</td></tr><tr><td>Penggantian garansi</td><td class="n">' + rp(c.dead) + '</td></tr></table></div>' +
    '<h3 class="sec" style="margin-top:20px">RAB dan realisasi per item</h3><p class="m">Selisih minus berarti biaya item sudah melewati nilai RAB-nya.</p><div style="overflow-x:auto"><table><tr><th>Item</th><th class="n">Nilai RAB</th><th class="n">Belanja bahan</th><th class="n">Upah</th><th class="n">Selisih</th></tr>' +
    p.rab.map(x => { const v = x.q * x.h, b = (p.mat || []).filter(m => String(m.rab) === String(x.id)).reduce((a, m) => a + (+m.q || 0) * (+m.h || 0), 0), u = rateOf(x) * volOf(p, x); return '<tr><td>' + E(x.n) + '</td><td class="n">' + rp(v) + '</td><td class="n">' + rp(b) + '</td><td class="n">' + rp(u) + '</td><td class="n">' + signed(v - b - u) + '</td></tr>'; }).join('') + '</table></div>';
}
function labaHome() {
  const P = S.p.filter(p => (p.rab || []).length); if (!P.length) return '';
  return '<h3 class="sec" style="margin-top:20px">Laba per proyek</h3><div style="overflow-x:auto"><table><tr><th>Proyek</th><th class="n">Kontrak</th><th class="n">Biaya tercatat</th><th class="n">Progres</th><th class="n">Laba sementara</th></tr>' + P.map(p => { const L = laba(p); return '<tr><td>' + E(p.name) + (L.c.noPrice ? '<br><span class="m">harga beli belum lengkap</span>' : '') + '</td><td class="n">' + rp(L.k) + '</td><td class="n">' + rp(L.c.total) + '</td><td class="n">' + L.t.pc + '%</td><td class="n">' + signed(L.now) + '</td></tr>'; }).join('') + '</table></div>';
}

/* ---------- Perawatan dan garansi ---------- */
function garV(p) {
  const g = p.gr, c = ProyekLogic.care(p);
  if (!c) return '<div class="rp nf"><b>Serah terima belum dicatat</b><div class="m" style="margin:4px 0 12px">Setelah serah terima, jadwal kunjungan perawatan dan masa garansi tanaman dihitung dari tanggalnya.</div><button id="grset">Catat serah terima</button></div>';
  const t = today(), byDate = a => (a || []).slice().sort((x, y) => x.d < y.d ? 1 : -1), K = byDate(p.care), D = byDate(p.dead);
  let h = '<div class="sum">' + card('Serah terima', fd(g.d)) + card('Kunjungan berikutnya', c.next ? '<span' + (c.next < t ? ' class="late"' : '') + '>' + fd(c.next) + '</span>' : 'Selesai') + card('Perawatan sampai', fdY(c.careEnd)) + card(c.warEnd < t ? 'Garansi sudah berakhir' : 'Garansi sampai', fdY(c.warEnd)) + '</div><div class="nf"><div class="add"><button class="g" id="grset">Ubah masa perawatan dan garansi</button></div>';
  h += '<div class="rp"><b>Catat kunjungan perawatan</b><div class="add" style="margin:8px 0 0"><input type="date" id="cvd" value="' + t + '" aria-label="Tanggal kunjungan"><input type="text" id="cvn" placeholder="Misal: siram, pupuk, pangkas" aria-label="Yang dikerjakan"><button id="cvadd">Simpan kunjungan</button></div>' + K.map(x => '<div class="ln" style="align-items:center"><span>' + fd(x.d) + ', ' + E(x.n || 'Kunjungan') + '<br><span class="m">' + E(x.w) + '</span></span><button class="g" data-xd="care:' + x.id + '" aria-label="Hapus kunjungan ' + fd(x.d) + '">Hapus</button></div>').join('') + '</div>';
  h += '<div class="rp"><b>Tanaman mati selama garansi</b><div class="fg" style="margin-top:8px"><label>Tanggal<input type="date" id="ddd" value="' + t + '"></label><label>Tanaman<input type="text" id="ddn" list="ddl"><datalist id="ddl">' + (p.rab || []).filter(x => x.k === 'Tanaman').map(x => '<option value="' + E(x.n) + '">').join('') + '</datalist></label><label>Jumlah<input type="number" min="1" id="ddq"></label><label>Biaya ganti per tanaman (Rp)<input type="number" min="0" id="ddh"></label><label>Ditanggung<select id="ddb"><option>Kami</option><option>Klien</option><option>Pemasok</option></select></label></div><div class="add" style="margin:10px 0 0"><button id="ddadd">Catat tanaman mati</button></div></div>';
  return h + (D.length ? '<div style="overflow-x:auto"><table><tr><th>Tanggal</th><th>Tanaman</th><th class="n">Jumlah</th><th>Ditanggung</th><th class="n">Biaya</th><th>Status</th><th></th></tr>' + D.map(x => '<tr><td>' + fd(x.d) + (x.d > c.warEnd ? '<br><span class="late">di luar garansi</span>' : '') + '</td><td>' + E(x.n) + '</td><td class="n">' + x.q + '</td><td>' + E(x.by) + '</td><td class="n">' + rp(x.q * x.h) + '</td><td>' + (x.st === 'Diganti' ? '<span class="bd ok">Diganti</span>' : '<button data-dds="' + x.id + '">Tandai diganti</button>') + '</td><td><button class="g" data-xd="dead:' + x.id + '" aria-label="Hapus catatan ' + E(x.n) + '">Hapus</button></td></tr>').join('') + '</table></div>' : '<div class="m">Belum ada tanaman mati yang dicatat.</div>') + '</div>';
}

/* ---------- Aksi ---------- */
document.addEventListener('click', e => {
  const t = e.target, p = cur(), on = a => { const x = t.closest && t.closest('[data-' + a + ']'); return x ? x.dataset[a] : null; }; let d;
  if (!p) return;
  const done = msg => { if (msg) lg(p, msg); save(); render(); };
  if (t.id === 'bbo') return bbOpen(p);
  if (t.id === 'bbx') { S.bb = null; return render(); }
  if (t.id === 'bbadd') return bbAdd(p, t);
  if (t.id === 'pres' && !((p.pn || {}).a > 0)) return note('Isi nilai penawaran dulu, lalu simpan.');
  if (t.id === 'pres') return dlg('Lembar presentasi klien', [{ m: 'Berisi foto sekarang, usulan visual terakhir tiap area, lingkup pekerjaan, dan nilai penawaran. Harga per item tidak ditampilkan. Pilih "Simpan sebagai PDF" di dialog cetak, lalu kirim lewat WhatsApp.' }, tplField('pres')], v => { setTpl('pres', v[0]); presentation(p).catch(() => note('Lembar presentasi gagal dibuat. Coba lagi.')); }, 'Buat PDF');
  if (t.id === 'bast') return beritaAcara(p);
  if (d = on('vzsh')) {
    const a = vzArea(p, d), txt = vzPrompt(d); if (!a.src) return note('Foto survei belum termuat. Tunggu sebentar lalu coba lagi.');
    const data = { text: txt, files: [new File([d2b(a.src)], 'foto.jpg', { type: 'image/jpeg' })] };
    if (!navigator.canShare(data)) return note('Browser ini belum bisa membagikan foto. Unduh foto, lalu lampirkan di Gemini.');
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});   // sebagian aplikasi membuang teks bila ada foto
    navigator.share(data).catch(er => { if (!er || er.name !== 'AbortError') note('Berbagi gagal. Unduh foto, lalu lampirkan di Gemini.'); }); return;
  }
  if (d = on('vzcp')) {
    const txt = vzPrompt(d), open = () => window.open('https://gemini.google.com/app', '_blank', 'noopener');
    navigator.clipboard.writeText(txt).then(open).catch(() => dlg('Salin perintah ini', [{ m: txt }], open, 'Buka Gemini')); return;
  }
  if (d = on('vzci')) {
    const a = vzArea(p, d); if (!a.src) return note('Foto survei belum termuat. Tunggu sebentar lalu coba lagi.');
    Promise.resolve().then(() => navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(a.src) })])).then(() => note('Foto disalin. Tempel di Gemini.')).catch(() => note('Foto tidak bisa disalin di browser ini. Pakai Unduh foto.')); return;
  }
  if (d = on('vzps')) {
    Promise.resolve().then(() => navigator.clipboard.read()).then(async its => {
      for (const it of its) { const ty = it.types.find(x => x.startsWith('image/')); if (ty) return vzSave(p, d, await it.getType(ty), t); }
      note('Belum ada gambar yang disalin. Salin gambar hasilnya di Gemini dulu.');
    }).catch(() => note('Papan klip tidak bisa dibaca. Izinkan aksesnya, atau simpan gambarnya lalu Unggah hasil.')); return;
  }
  if (d = on('vzdl')) { const a = vzArea(p, d); if (a.src) JLP.saveBlob(d2b(a.src), 'foto-' + (a.a.name || 'area').replace(/[^\w ]+/g, '').trim() + '.jpg'); return; }
  if (d = on('vzup')) { const f = document.getElementById('vzu-' + d).files[0]; if (!f) return note('Pilih gambar hasil dari Gemini dulu.'); vzSave(p, d, f, t); return; }
  if (d = on('tmp')) { const b = Date.now(); p.tm = TMP[d].map((x, i) => ({ id: b + i, n: x[0], pc: x[1], at: x[2] })); return done('Mengatur termin pembayaran'); }
  if (t.id === 'tmadd') { p.tm.push({ id: Date.now(), n: 'Termin ' + (p.tm.length + 1), pc: 0, at: 100 }); return done(); }
  if (d = on('tmb')) return tmBill(p, d);
  if (d = on('tmw')) { const i = p.inv.find(x => String(x.tm) === d); if (i) waOpen(['*TAGIHAN*', p.name, ''].concat(p.client ? ['Yth. ' + p.client + ','] : [], ['Berikut tagihan pekerjaan:', i.n + ': *' + rp(i.a) + '*'], i.jt ? ['Jatuh tempo: ' + fdY(i.jt)] : [], ['', 'Terima kasih.'], [sender()])); return; }
  if (d = on('shw')) { const g = ProyekLogic.shopping(p)[+d]; if (g) waOpen(['*PESANAN MATERIAL*', p.name, ''].concat(g.sup ? ['Kepada: ' + g.sup, ''] : [], g.items.map(x => '- ' + x.n + ': ' + qn(x.left) + ' ' + x.u), ['', 'Mohon info harga dan ketersediaannya. Terima kasih.'])); return; }
  if (d = on('nb')) { const x = p.rab.find(y => String(y.id) === d); if (x) { x.nb = x.nb ? 0 : 1; done(); } return; }
  if (t.id === 'grset') {
    const g = p.gr || {};
    return dlg('Serah terima, perawatan, dan garansi', [{ l: 'Tanggal serah terima', v: g.d || today(), t: 'date' }, { l: 'Masa perawatan (bulan)', v: g.cm == null ? 3 : g.cm, t: 'number' }, { l: 'Jarak kunjungan (hari)', v: g.iv || 14, t: 'number' }, { l: 'Masa garansi tanaman (bulan)', v: g.gm == null ? 3 : g.gm, t: 'number' }], v => {
      if (!v[0]) { note('Isi tanggal serah terima.'); return; }
      const n = (x, max) => Math.min(max, Math.max(0, Math.round(+x || 0)));
      p.gr = { d: v[0], cm: n(v[1], 120), iv: n(v[2], 365) || 14, gm: n(v[3], 120) }; done('Serah terima ' + v[0]);
    });
  }
  if (t.id === 'cvadd') { const v = gv('cvd'); if (!v) { note('Isi tanggal kunjungan.'); return; } p.care = (p.care || []).concat([{ id: Date.now(), d: v, n: gv('cvn').trim(), w: me() }]); return done('Kunjungan perawatan ' + v); }
  if (t.id === 'ddadd') {
    const n = gv('ddn').trim(), q = +gv('ddq'); if (!n || !(q > 0) || !gv('ddd')) { note('Isi tanggal, nama tanaman, dan jumlahnya.'); return; }
    p.dead = (p.dead || []).concat([{ id: Date.now(), d: gv('ddd'), n, q, h: Math.max(0, +gv('ddh') || 0), by: gv('ddb'), st: 'Belum diganti' }]); return done('Tanaman mati: ' + n + ' ' + q);
  }
  if (d = on('dds')) { const x = p.dead.find(y => String(y.id) === d); if (x) { x.st = 'Diganti'; done('Tanaman diganti: ' + x.n); } }
});
document.addEventListener('change', e => {
  const p = cur(), t = e.target; if (!p || !t.dataset) return;
  if (t.id === 'bbf' && t.value !== '') document.getElementById('bba').value = S.bb.fields[+t.value].a;
  if (t.id === 'bbp') document.getElementById('bbs').value = S.bb.plants[+t.value].s || '';
  if (t.closest('#bb')) bbCalc();
  if (t.dataset.tm) { const q = t.dataset.tm.split('|'), x = p.tm.find(y => String(y.id) === q[0]); if (x) { x[q[1]] = q[1] === 'n' ? t.value.trim() || x.n : Math.min(100, Math.max(0, +t.value || 0)); save(); render(); } }
  if (t.dataset.sup != null) { const x = p.rab.find(y => String(y.id) === t.dataset.sup); if (x) { x.sup = t.value.trim(); save(); render(); } }
});
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#bb')) bbCalc(); });
