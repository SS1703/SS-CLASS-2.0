// Runs on GitHub Actions on the 1st of every month.
// Sends each student a push notification with their total due (post-paid: previous completed months only).
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();

const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
const cur = ist.toISOString().slice(0, 7);
const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mName = m => MN[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
function monthsFrom(m) {
  const r = []; let y = +m.slice(0, 4), mo = +m.slice(5);
  const cy = +cur.slice(0, 4), cm = +cur.slice(5);
  while (y < cy || (y === cy && mo < cm)) { r.push(y + '-' + String(mo).padStart(2, '0')); if (++mo > 12) { mo = 1; y++; } }
  return r;
}

(async () => {
  const [st, ok, pay, dues, tok] = await Promise.all(['students', 'ok', 'pay', 'dues', 'tokens'].map(c => db.collection(c).get()));
  const okMap = {}; ok.docs.forEach(d => okMap[d.id] = d.data() || {});
  const paySet = new Set(pay.docs.map(d => d.id));
  const tokens = {}; tok.docs.forEach(d => tokens[d.id] = d.data().tokens || []);
  let sent = 0;

  for (const d of st.docs) {
    const s = d.data(), id = d.id;
    if (s.blocked || !(tokens[id] || []).length) continue;
    const joined = new Date((s.ts || Date.now()) + 5.5 * 3600 * 1000).toISOString().slice(0, 7);
    const monthlyFee = s.tier === 'free' ? 0 : Math.max(0, (+s.fee || 0) - (+s.discount || 0));
    const items = s.tier === 'free' ? [] : monthsFrom(joined).map(m => ({ k: id + '_' + m, t: mName(m), a: monthlyFee }));
    dues.docs.filter(x => x.data().sid === id).forEach(x => items.push({ k: 'due_' + x.id, t: x.data().title, a: +x.data().amt || 0 }));
    const pending = items.map(i => {
      if (paySet.has(i.k) || i.a <= 0) return null;
      const rec = okMap[i.k];
      if (!rec) return i;
      if (rec.amt == null) return null;
      const rem = Math.max(0, i.a - (+rec.amt || 0));
      return rem > 0 ? { k: i.k, t: i.t, a: rem } : null;
    }).filter(Boolean);
    const total = pending.reduce((t, i) => t + i.a, 0);
    if (total <= 0) continue;
    const parts = pending.slice(0, 3).map(i => i.t).join(', ') + (pending.length > 3 ? ' +' + (pending.length - 3) + ' more' : '');
    const payload = { title: 'SS Class 2.0: fee due', body: `Hi ${s.name || 'Student'}, your total due is ₹${total} (${parts}). Please pay.` };
    const bad = [];
    for (let idx = 0; idx < tokens[id].length; idx += 500) {
      const chunk = tokens[id].slice(idx, idx + 500);
      const res = await admin.messaging().sendEachForMulticast({ tokens: chunk, data: payload });
      sent += res.successCount;
      chunk.forEach((t, i) => {
        if (!res.responses[i].success && /not-registered|invalid-registration/.test(res.responses[i].error?.code || '')) bad.push(t);
      });
    }
    if (bad.length) await db.collection('tokens').doc(id).update({ tokens: admin.firestore.FieldValue.arrayRemove(...bad) });
  }
  console.log('Notifications sent:', sent);
})().catch(e => { console.error(e); process.exit(1); });
