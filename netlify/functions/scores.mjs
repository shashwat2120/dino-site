// Shared leaderboard for Dino Dash.
// GET  /api/scores?diff=hard   -> { scores: [top 10], total }
// POST /api/scores             -> saves a player's best, returns the new top 10 and their rank
// One blob per player per difficulty, so two players saving at once never overwrite each other.
import { getStore } from '@netlify/blobs';

export const DIFFS = ['easy', 'normal', 'hard', 'insane'];
const MAX_PLAYERS = 300;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });

export const cleanName = n =>
  String(n ?? '')
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N} _.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);

const keyFor = (diff, name) => `${diff}/${encodeURIComponent(name.toLowerCase())}`;

async function allRows(store, diff) {
  const { blobs } = await store.list({ prefix: diff + '/' });
  const rows = (await Promise.all(blobs.slice(0, MAX_PLAYERS).map(b => store.get(b.key, { type: 'json' })))).filter(Boolean);
  rows.sort((a, b) => b.score - a.score || a.at - b.at);
  return rows;
}

const publicRow = r => ({ name: r.name, score: r.score, gems: r.gems });

export async function handle(req, store) {
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const diff = url.searchParams.get('diff');
    if (!DIFFS.includes(diff)) return json({ error: 'Unknown difficulty.' }, 400);
    const rows = await allRows(store, diff);
    return json({ scores: rows.slice(0, 10).map(publicRow), total: rows.length });
  }

  if (req.method === 'POST') {
    let body;
    try { body = await req.json(); } catch { return json({ error: 'Invalid JSON.' }, 400); }

    const name = cleanName(body.name);
    const diff = body.diff;
    const score = Number(body.score);
    const gems = Number(body.gems) || 0;
    const duration = Number(body.duration);

    if (!name) return json({ error: 'Name is required.' }, 400);
    if (!DIFFS.includes(diff)) return json({ error: 'Unknown difficulty.' }, 400);
    if (!Number.isInteger(score) || score < 1 || score > 200000) return json({ error: 'Invalid score.' }, 400);
    if (!Number.isFinite(duration) || duration < 1) return json({ error: 'Invalid duration.' }, 400);
    // A run cannot score faster than the top game speed plus gems allows.
    if (score > duration * 170 + 300) return json({ error: 'Score rejected.' }, 422);

    const key = keyFor(diff, name);
    const existing = await store.get(key, { type: 'json' });
    const improved = !existing || score > existing.score;
    if (improved) {
      await store.setJSON(key, { name, score, gems: Math.max(0, Math.min(5000, Math.floor(gems))), at: Date.now() });
    }

    const rows = await allRows(store, diff);
    const rank = rows.findIndex(r => r.name.toLowerCase() === name.toLowerCase()) + 1;
    return json({ scores: rows.slice(0, 10).map(publicRow), rank, total: rows.length, improved });
  }

  return json({ error: 'Method not allowed.' }, 405);
}

export default async req => handle(req, getStore('dino-scores'));
export const config = { path: '/api/scores' };
