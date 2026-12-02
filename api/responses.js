const { get, list, del, ID_RE, authed } = require('./_lib');
const PREFIX = { kit: 'answers/', applications: 'applications/' };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!authed(req)) { await new Promise(r => setTimeout(r, 400)); return res.status(401).json({ error: 'unauthorized' }); }
  const q = req.query || {};
  const prefix = PREFIX[q.type || 'kit'];
  if (!prefix) return res.status(400).json({ error: 'bad type' });
  if (req.method === 'DELETE') {
    const id = String(q.id || '');
    if (!ID_RE.test(id)) return res.status(400).json({ error: 'bad id' });
    await del(prefix + id + '.json');
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  const { blobs } = await list({ prefix, limit: 1000 });
  const rows = (await Promise.all(blobs.map(async b => {
    try { const r = await get(b.pathname, { access: 'private', useCache: false }); return r && r.statusCode === 200 ? await new Response(r.stream).json() : null; }
    catch { return null; }
  }))).filter(Boolean).sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  res.status(200).json({ responses: rows });
};
