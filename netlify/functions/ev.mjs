// D13 (his note 10.12.2026 «какие вкладки люди пропускают»): one beacon per visit, counted per day. GET = the totals.
import { getStore } from '@netlify/blobs';
export default async req => {
  const st = getStore('visits');
  if (req.method === 'GET') {
    const out = {};
    for (const b of (await st.list()).blobs) out[b.key] = await st.get(b.key, { type: 'json' });
    return Response.json(out, { headers: { 'cache-control': 'no-store' } });
  }
  if (req.method !== 'POST') return new Response('', { status: 405 });
  let b; try { b = JSON.parse(await req.text()); } catch { return new Response('', { status: 400 }); }
  const day = new Date().toISOString().slice(0, 10);
  const c = (await st.get(day, { type: 'json' })) || { visits: 0, seen: {}, quiz: {}, time: {}, dev: {} };
  c.visits++;
  for (const s of (Array.isArray(b.s) ? b.s : []).slice(0, 30)) { const k = String(s).slice(0, 20); c.seen[k] = (c.seen[k] || 0) + 1; }
  const q = Math.min(30, b.q | 0); c.quiz[q] = (c.quiz[q] || 0) + 1;
  const t = Math.min(600, Math.round((b.t | 0) / 30) * 30); c.time[t] = (c.time[t] || 0) + 1;
  const d = b.m ? 'phone' : 'pc'; c.dev[d] = (c.dev[d] || 0) + 1;
  await st.setJSON(day, c);
  return new Response(null, { status: 204 });
};
