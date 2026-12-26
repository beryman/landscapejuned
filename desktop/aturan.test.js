const assert = require('assert'), { ASAL, tautan, bolehPindah, namaPdf } = require('./aturan');
[
  ['blob:' + ASAL + '/abc', 'jendela'], ['https://accounts.google.com/o/oauth2/v2/auth?x=1', 'jendela'],
  ['https://wa.me/6281234567890?text=Halo', 'luar'], ['https://gemini.google.com/app', 'luar'], ['mailto:a@b.co', 'luar'],
  ['blob:https://jahat.example/abc', 'tolak'], ['https://accounts.google.com.jahat.example/', 'luar'],
  ['file:///C:/Windows/System32/calc.exe', 'tolak'], ['javascript:alert(1)', 'tolak'], ['ms-msdt:/id', 'tolak'], ['bukan alamat', 'tolak'], ['about:blank', 'tolak']
].forEach(([u, r]) => assert.strictEqual(tautan(u), r, u));
[
  [ASAL + '/#/proyek', true], ['https://login.microsoftonline.com/common/oauth2/v2.0/authorize', true], ['https://login.live.com/x', true],
  [ASAL + '.jahat.example/', false], ['http://login.live.com/', false], ['file:///C:/foto.jpg', false], ['https://wa.me/1', false]
].forEach(([u, r]) => assert.strictEqual(bolehPindah(u), r, u));
assert.strictEqual(namaPdf('Penawaran Taman: Bapak "Hendra" / Bintaro'), 'Penawaran Taman Bapak Hendra Bintaro.pdf');
assert.strictEqual(namaPdf('..\\..\\x'), 'x.pdf');
assert.strictEqual(namaPdf(''), 'Dokumen.pdf');
console.log('aturan OK');
