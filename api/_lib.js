const crypto = require('crypto');
const { get, list, put, del } = require('@vercel/blob');
const ID_RE = /^[a-z0-9-]{8,64}$/;
const KEY_RE = /^q\d{1,2}[a-c]?$/;
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
function authed(req) {
  const pw = process.env.DASHBOARD_PASSWORD;
  if (!pw) return false;
  const given = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return crypto.timingSafeEqual(sha(given), sha(pw));
}
function clean(answers) {
  const out = {};
  if (!answers || typeof answers !== 'object') return out;
  for (const k of Object.keys(answers)) {
    if (!KEY_RE.test(k)) continue;
    let v = answers[k];
    if (Array.isArray(v)) v = v.filter(x => typeof x === 'string').slice(0, 12).map(x => x.slice(0, 200));
    else if (typeof v === 'string') v = v.slice(0, 3000);
    else continue;
    if (Array.isArray(v) ? v.length : v.trim()) out[k] = v;
  }
  return out;
}
module.exports = { get, list, put, del, ID_RE, authed, clean };
