import { createHash } from 'node:crypto';
import { db } from './_db.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { sub, keys, sound } = req.body || {};
  let host = ''; try { const u = new URL(sub.endpoint); if (u.protocol === 'https:') host = u.hostname; } catch {}
  if (!/(^|\.)(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)$/.test(host) || !Array.isArray(keys) || keys.length > 60 || !keys.every(k => /^[0-7]:\d{1,5}$/.test(k))) return res.status(400).end();
  const ref = db().collection('subs').doc(createHash('sha256').update(sub.endpoint).digest('hex'));
  if (keys.length) await ref.set({ sub: { endpoint: sub.endpoint, keys: sub.keys }, keys, sound: !!sound }); else await ref.delete();
  res.status(200).json({ ok: true });
}
