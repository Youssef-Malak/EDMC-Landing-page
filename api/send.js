import webpush from 'web-push';
import '../schedule.js';
import { db } from './_db.js';
export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  webpush.setVapidDetails('mailto:edmc.316@gmail.com', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const d = db(), now = Math.floor(Date.now() / 60000) * 60000;
  const last = await d.runTransaction(async t => { const ref = d.doc('config/push'), s = await t.get(ref); t.set(ref, { last: now }); return s.data()?.last ?? now - 60000; });
  const from = Math.max(last, now - 15 * 60000), ov = (await d.doc('config/schedule').get()).data() || {};
  const due = new Map();
  for (const x of SCHEDULE.upcoming(ov, from)) for (let t = from + 60000; t <= now; t += 60000) {
    const o = Math.round((x.at - t) / 60000); if (o >= 1 && o <= 10080) due.set(`${x.i}:${o}`, x); }
  const keys = [...due.keys()]; let sent = 0;
  for (let k = 0; k < keys.length; k += 30) {
    const part = keys.slice(k, k + 30), snap = await d.collection('subs').where('keys', 'array-contains-any', part).get();
    await Promise.all(snap.docs.flatMap(doc => { const s = doc.data(); return part.filter(key => s.keys.includes(key)).map(async key => {
      const x = due.get(key), time = new Date(x.at).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', hour: 'numeric', minute: '2-digit' });
      try { await webpush.sendNotification(s.sub, JSON.stringify({ title: x.name, body: `ميعادنا ${time}`, tag: key, sound: s.sound }), { urgency: 'high', TTL: Math.max(60, Math.floor((x.at - now) / 1000)) }); sent++; }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await doc.ref.delete(); }
    }); }));
  }
  res.status(200).json({ sent });
}
