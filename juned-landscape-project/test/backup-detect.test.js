// Jalankan: node test/backup-detect.test.js
// File JSON sembarang tidak boleh dikenali sebagai cadangan, karena pemulihan MENGGANTI data.
const assert = require('assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../shell-bridge.js'), 'utf8');
const detect = new Function(src.slice(src.indexOf('function detectBackup('), src.indexOf('async function finReplace(')) + 'return detectBackup')();

assert.strictEqual(detect({ app: 'Gastudio Project', kv: {}, sepran: {} }), 'all');
assert.strictEqual(detect({ p: [] }), 'proyek');
assert.strictEqual(detect({ app: 'PlantBase Landscape', plants: [] }), 'plantbase');
assert.strictEqual(detect([{ local: 'Pucuk merah' }]), 'plantbase', 'daftar tanaman lama');
for (const [d, why] of [[[], 'daftar kosong'], [[{ x: 1 }], 'daftar bukan tanaman'], [{ app: 'PlantBase Landscape' }, 'tanpa daftar tanaman'], [{}, 'objek kosong']])
  assert.strictEqual(detect(d), null, why);
console.log('backup-detect: ok');
