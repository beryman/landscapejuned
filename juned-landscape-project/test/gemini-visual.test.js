// Jalankan: node test/gemini-visual.test.js
const assert = require('assert');
require('../lib/gemini-visual.js');
const G = globalThis.GeminiVisual;
const t = async (name, fn) => { await fn(); console.log('ok - ' + name); };
const img = parts => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts } }] }) });
const fail = (status, body = {}) => ({ ok: false, status, json: async () => body });
const JPG = 'data:image/jpeg;base64,/9j/AAAA';

(async () => {
  await t('foto dan ide terkirim, kunci di header, gambar balasan jadi data URL', async () => {
    let seen;
    const r = await G.propose(JPG, { key: 'K', idea: 'kolam ikan', style: 'Bali', models: ['m1'],
      fetch: async (url, o) => { seen = { url, o }; return img([{ text: 'Siap.' }, { inlineData: { mimeType: 'image/png', data: 'AAA' } }]); } });
    assert.ok(!seen.url.includes('K:') && seen.url.endsWith('/models/m1:generateContent'));
    assert.strictEqual(seen.o.headers['x-goog-api-key'], 'K');
    const b = JSON.parse(seen.o.body), txt = b.contents[0].parts[1].text;
    assert.strictEqual(b.contents[0].parts[0].inline_data.data, '/9j/AAAA');
    assert.deepStrictEqual(b.generationConfig.responseModalities, ['TEXT', 'IMAGE']);
    assert.ok(txt.includes('kolam ikan') && txt.includes('Bali'));
    assert.strictEqual(r.url, 'data:image/png;base64,AAA');
    assert.strictEqual(r.model, 'm1');
  });
  await t('model tidak ada (404): coba model berikutnya', async () => {
    const calls = [];
    const r = await G.propose(JPG, { key: 'K', models: ['a', 'b'], fetch: async url => { calls.push(url); return calls.length === 1 ? fail(404) : img([{ inline_data: { mime_type: 'image/jpeg', data: 'B' } }]); } });
    assert.strictEqual(r.model, 'b');
  });
  await t('kunci ditolak dan kuota habis langsung berhenti dengan pesan jelas', async () => {
    await assert.rejects(G.propose(JPG, { key: 'K', models: ['a', 'b'], fetch: async () => fail(403) }), /Kunci Gemini/);
    await assert.rejects(G.propose(JPG, { key: 'K', models: ['a', 'b'], fetch: async () => fail(429) }), /Kuota/);
  });
  await t('tanpa kunci, foto belum siap, atau balasan tanpa gambar', async () => {
    await assert.rejects(G.propose(JPG, {}), /Isi kunci/);
    await assert.rejects(G.propose('bukan-foto', { key: 'K' }), /belum siap/);
    await assert.rejects(G.propose(JPG, { key: 'K', models: ['a'], fetch: async () => img([{ text: 'maaf' }]) }), /tidak mengembalikan gambar/);
  });
  console.log('gemini-visual OK');
})().catch(e => { console.error(e); process.exit(1); });
