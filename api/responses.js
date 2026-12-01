const { get, list, del, ID_RE, authed } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!authed(req)) { await new Promise(r => setTimeout(r, 400)); return res.status(401).json({ error: 'unauthorized' }); }
  if (req.method === 'DELETE') {
    const id = String((req.query && req.query.id) || '');
    if (!ID_RE.test(id)) return res.status(400).json({ error: 'bad id' });
    await del('answers/' + id + '.json');
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  const { blobs } = await list({ prefix: 'answers/', limit: 500 });
  const rows = (await Promise.all(blobs.map(async b => {
    try { const r = await get(b.pathname, { access: 'private' }); return r && r.statusCode === 200 ? await new Response(r.stream).json() : null; }
    catch { return null; }
  }))).filter(Boolean).sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  res.status(200).json({ responses: rows });
};
