const { put, get, ID_RE, clean } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || !ID_RE.test(String(b.id || ''))) return res.status(400).json({ error: 'bad id' });
  const answers = clean(b.answers);
  const path = 'answers/' + b.id + '.json';
  let created = new Date().toISOString();
  try {
    const old = await get(path, { access: 'private' });
    if (old && old.statusCode === 200) created = (await new Response(old.stream).json()).created || created;
  } catch (e) { /* first save */ }
  await put(path, JSON.stringify({ id: b.id, created, updated: new Date().toISOString(), answers }), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true
  });
  res.status(200).json({ ok: true });
};
