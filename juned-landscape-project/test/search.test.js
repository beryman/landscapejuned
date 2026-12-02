// Jalankan: node test/search.test.js
const assert = require('assert');
require('../lib/search.js');
const { rank } = globalThis.JLPSearch;
const items = [
  { title: 'Rumah Pak Dedi', sub: 'Proyek, Klien: Dedi' },
  { title: 'Pucuk merah', sub: 'Tanaman, Syzygium myrtifolium' },
  { title: 'Taman Pucuk', sub: 'Survei' },
  { title: 'Citraland', sub: 'Proyek, Klien: Bagas, pucuk' },
  { title: 'Batu Andesit', sub: 'Material, Café Supplier' }
];
assert.deepStrictEqual(rank(items, '').map(x => x.title), []);
assert.deepStrictEqual(rank(items, 'pucuk').map(x => x.title), ['Pucuk merah', 'Taman Pucuk', 'Citraland']);
assert.deepStrictEqual(rank(items, 'MERAH pucuk').map(x => x.title), ['Pucuk merah']);
assert.deepStrictEqual(rank(items, 'bagas citra').map(x => x.title), ['Citraland']);
assert.deepStrictEqual(rank(items, 'cafe').map(x => x.title), ['Batu Andesit']);
assert.strictEqual(rank(items, 'u', 2).length, 2);
console.log('search OK');
