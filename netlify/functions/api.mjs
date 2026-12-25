import { getStore } from '@netlify/blobs';
export const config = { path: '/api' };
const all = async (s, prefix) => {
  const { blobs } = await s.list({ prefix }), out = [];
  for (let i = 0; i < blobs.length; i += 40)
    out.push(...await Promise.all(blobs.slice(i, i + 40).map(b => s.get(b.key, { type: 'json' }))));
  return out.filter(Boolean);
};
export default async (req) => {
  const key = process.env.TEAM_KEY;
  if (!key || decodeURIComponent(req.headers.get('x-key') || '') !== key)
    return Response.json({ error: 'Wrong or missing access key' }, { status: 401 });
  const s = getStore({ name: 'bovine', consistency: 'strong' });
  if (req.method === 'POST') {
    const b = JSON.parse(await req.text());
    for (const t of ['reg', 'ev']) for (const x of b[t] || []) await s.setJSON(`${t}/${x.id}`, x);
    for (const c of b.contacts || []) await s.setJSON(`contact/${encodeURIComponent(c.k)}`, c);
    for (const r of b.master || []) await s.setJSON(`master/${encodeURIComponent(r.join('|'))}`, r);
    return new Response('ok');
  }
  const register = await all(s, 'reg/');
  const rows = new Map(register.map(x => {
    const r = ['state','district','block','gp','village','shg','owner'].map(h => String(x[h] || ''));
    return [r.join('|'), r];
  }));
  for (const r of await all(s, 'master/')) rows.set(r.join('|'), r);
  const master = [...rows.values()];
  if (new URL(req.url).searchParams.get('action') === 'master') return Response.json({ rows: master });
  return Response.json({ register, activity: await all(s, 'ev/'), contacts: await all(s, 'contact/'), master });
};
