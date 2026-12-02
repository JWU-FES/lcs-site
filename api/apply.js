const { put, get, ID_RE } = require('./_lib');
const IDS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'];
const CHOICES = {
  a4: ['Instagram', 'TikTok', 'LinkedIn', 'Un ami / une connaissance', 'Un événement', 'Autre'],
  a6: ['Ressources humaines (RH)', 'Organisation & événementiel', 'Communication & Marketing (Médias)', 'Trésorerie', 'Secrétariat', 'Partenariats & Sponsoring']
};
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || !ID_RE.test(String(b.id || ''))) return res.status(400).json({ error: 'bad id' });
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: pretend success to bots
  const a = {};
  for (const k of IDS) {
    const v = b.answers && b.answers[k];
    if (typeof v !== 'string' || !v.trim()) return res.status(400).json({ error: 'missing', field: k });
    a[k] = v.trim().slice(0, k === 'a5' || k === 'a7' || k === 'a8' ? 3000 : 300);
    if (CHOICES[k] && !CHOICES[k].includes(a[k])) return res.status(400).json({ error: 'invalid', field: k });
  }
  if (a.a2.replace(/\D/g, '').length < 8) return res.status(400).json({ error: 'invalid', field: 'a2' });
  const path = 'applications/' + b.id + '.json';
  let created = new Date().toISOString();
  try {
    const old = await get(path, { access: 'private', useCache: false });
    if (old && old.statusCode === 200) created = (await new Response(old.stream).json()).created || created;
  } catch (e) { /* first submit */ }
  await put(path, JSON.stringify({ id: b.id, created, updated: new Date().toISOString(), answers: a }), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true
  });
  res.status(200).json({ ok: true });
};
