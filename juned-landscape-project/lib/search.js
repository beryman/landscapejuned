/* Pencarian cepat (Ctrl+K): cocokkan semua kata kueri, tanpa beda huruf besar dan aksen.
   Urutan: judul diawali kueri, judul memuat semua kata, lalu yang cocok di keterangan. Diuji: node test/search.test.js */
(function (root) {
  'use strict';
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function rank(items, q, limit) {
    const qq = norm(q).trim(), w = qq.split(/\s+/).filter(Boolean);
    if (!w.length) return [];
    return items.map((it, i) => {
      const t = norm(it.title), all = t + ' ' + norm(it.sub);
      if (!w.every(x => all.includes(x))) return null;
      return { it, i, s: t.startsWith(qq) ? 0 : w.every(x => t.includes(x)) ? 1 : 2 };
    }).filter(Boolean).sort((a, b) => a.s - b.s || a.i - b.i).slice(0, limit || 20).map(x => x.it);
  }
  root.JLPSearch = { rank };
})(typeof window !== 'undefined' ? window : globalThis);
