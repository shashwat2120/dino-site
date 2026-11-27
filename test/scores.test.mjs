import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, cleanName } from '../netlify/functions/scores.mjs';

// In-memory stand-in for the Netlify Blobs store.
const memoryStore = () => {
  const m = new Map();
  return {
    async list({ prefix }) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; },
    async get(key) { return m.has(key) ? structuredClone(m.get(key)) : null; },
    async setJSON(key, value) { m.set(key, structuredClone(value)); }
  };
};
const post = (store, body) => handle(new Request('http://x/api/scores', { method: 'POST', body: JSON.stringify(body) }), store);
const get = (store, diff) => handle(new Request('http://x/api/scores?diff=' + diff), store);
const run = { diff: 'hard', gems: 3, duration: 60 };

test('cleanName strips odd characters and trims length', () => {
  assert.equal(cleanName('  <b>Sha  shwat</b>  '), 'bSha shwatb');
  assert.equal(cleanName('x'.repeat(40)).length, 14);
});

test('saves a score and ranks players', async () => {
  const s = memoryStore();
  await post(s, { ...run, name: 'Asha', score: 500 });
  await post(s, { ...run, name: 'Ravi', score: 900 });
  const r = await post(s, { ...run, name: 'Meera', score: 700 });
  const j = await r.json();
  assert.equal(j.rank, 2);
  assert.equal(j.total, 3);
  assert.deepEqual(j.scores.map(x => x.name), ['Ravi', 'Meera', 'Asha']);
});

test('keeps only the personal best per name', async () => {
  const s = memoryStore();
  await post(s, { ...run, name: 'Asha', score: 800 });
  const lower = await (await post(s, { ...run, name: 'asha', score: 300 })).json();
  assert.equal(lower.improved, false);
  assert.equal(lower.scores[0].score, 800);
  assert.equal(lower.total, 1);
});

test('separates difficulties', async () => {
  const s = memoryStore();
  await post(s, { ...run, name: 'Asha', score: 800 });
  const easy = await (await get(s, 'easy')).json();
  assert.equal(easy.total, 0);
});

test('rejects bad input and impossible scores', async () => {
  const s = memoryStore();
  assert.equal((await post(s, { ...run, name: '', score: 100 })).status, 400);
  assert.equal((await post(s, { ...run, name: 'A', diff: 'nope', score: 100 })).status, 400);
  assert.equal((await post(s, { ...run, name: 'A', score: -5 })).status, 400);
  assert.equal((await post(s, { ...run, name: 'A', score: 150000, duration: 20 })).status, 422);
  assert.equal((await get(s, 'bogus')).status, 400);
});
