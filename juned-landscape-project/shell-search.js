/* Cari cepat: Ctrl+K (Cmd+K di Mac) dari menu mana pun, tombol Cari di menu samping dan Beranda.
   Mencari proyek, survei, tanaman, dan material; hasil langsung membuka datanya di modulnya. */
let qsOpen = null;
async function qsIndex() {
  const [tk, pb, sv] = await Promise.all([readTK(), readPB(), listSurveys().catch(() => [])]);
  const join = a => a.filter(Boolean).join(', ');
  return [
    ...tk.projects.filter(p => p && p.name).map(p => ({ kind: 'Proyek', title: p.name, sub: join([p.client && 'klien ' + p.client]), run: () => go('proyek', w => w.JLP.openProject(p.id)) })),
    ...sv.map(s => ({ kind: 'Survei', title: s.name || 'Survei', sub: join([s.code, s.client, s.address]), run: () => openSurvey({ id: s.id }) })),
    ...pb.plants.map(p => ({ kind: 'Tanaman', title: p.local || p.name, sub: join([p.scientific, p.category]), run: () => go('tanaman', w => { w.JLP.go('catalog'); w.detail(p.id); }) })),
    ...pb.materials.map(m => ({ kind: 'Material', title: m.name, sub: join([m.spec, m.category, m.supplier]), run: () => go('tanaman', w => { w.JLP.go('materials'); const i = w.document.getElementById('matSearch'); if (i) { i.value = m.name; w.filterMaterials(); } }) }))
  ];
}
function openSearch() {
  if (qsOpen) { qsOpen.body.querySelector('input').focus(); return; }
  let items = null, shown = [];
  const m = openModal({ title: 'Cari', body: '<input type="search" class="qs-in" placeholder="Nama proyek, klien, survei, tanaman, atau material" aria-label="Kata kunci" autocomplete="off"><div class="qs-res" role="list"><p class="small">Memuat data...</p></div><p class="small qs-help">Enter membuka hasil pertama. Panah atas dan bawah untuk memilih.</p>', onClose: () => { qsOpen = null; } });
  qsOpen = m;
  const inp = m.body.querySelector('input'), res = m.body.querySelector('.qs-res');
  const pick = it => { m.close(); it.run(); };
  function draw() {
    if (!items) return;
    const q = inp.value.trim();
    shown = q ? JLPSearch.rank(items, q, 30) : [];
    res.innerHTML = !q ? '<p class="small">Ketik untuk mencari di ' + items.length + ' data.</p>' : !shown.length ? '<p class="small">Tidak ada yang cocok dengan "' + esc(q) + '". Coba kata lain atau sebagian nama.</p>'
      : shown.map((it, i) => '<button type="button" class="qs-r" role="listitem" data-i="' + i + '"><span><b>' + esc(it.title) + '</b>' + (it.sub ? '<span class="small">' + esc(it.sub) + '</span>' : '') + '</span><span class="pill">' + it.kind + '</span></button>').join('');
  }
  res.addEventListener('click', e => { const b = e.target.closest('.qs-r'); if (b) pick(shown[+b.dataset.i]); });
  m.body.addEventListener('keydown', e => {
    const bs = [...res.querySelectorAll('.qs-r')], i = bs.indexOf(document.activeElement);
    if (e.key === 'Enter' && e.target === inp && shown[0]) { e.preventDefault(); pick(shown[0]); }
    else if (e.key === 'ArrowDown' && bs.length) { e.preventDefault(); bs[Math.min(i + 1, bs.length - 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? bs[i - 1] : inp).focus(); }
  });
  inp.addEventListener('input', draw);
  inp.focus();
  qsIndex().then(x => { items = x; draw(); }).catch(e => { console.error(e); res.innerHTML = '<p class="small">Data tidak bisa dibaca. Muat ulang halaman lalu coba lagi.</p>'; });
}
function qsKey(e) { if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } }
document.addEventListener('keydown', qsKey);
$('#railSearch').innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span>Cari</span>';
$('#railSearch').onclick = openSearch;
