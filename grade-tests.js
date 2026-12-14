// Backup grader. Runs on GitHub Actions so scores appear even when the
// teacher panel is closed. Same rules as gradeOne() in index.html.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const keys = {};

async function getKey(cls, tid) {
  const k = cls + '|' + tid;
  if (k in keys) return keys[k];
  const ref = db.collection('classes').doc(cls).collection('tests').doc(tid);
  const [t, a] = await Promise.all([ref.get(), ref.collection('key').doc('answers').get()]);
  if (!t.exists) return (keys[k] = null);
  const td = t.data();
  return (keys[k] = { title: td.title, subject: td.subject || '', topic: td.topic || '', dur: td.dur, pass: td.pass, correct: a.exists ? a.data().a : (td.qs || []).map(q => q.a) });
}

async function updateLeaderboard(cls, tid) {
  const snap = await db.collection('results').where('tid', '==', tid).get();
  const top = snap.docs.map(d => d.data())
    .sort((x, y) => y.score / (y.total || 1) - x.score / (x.total || 1)).slice(0, 3)
    .map(r => ({ name: String(r.name || '').trim().split(/\s+/)[0] || 'Student', score: r.score, total: r.total }));
  await db.collection('classes').doc(cls).collection('leaderboards').doc(tid).set({ tid, top, ts: Date.now() });
}


async function notifyNewResults() {
  const snap = await db.collection('results').where('notified', '==', false).get();
  let sent = 0;
  for (const doc of snap.docs) {
    const r = doc.data();
    const tokDoc = await db.collection('tokens').doc(r.sid).get();
    const tokens = tokDoc.exists ? (tokDoc.data().tokens || []) : [];
    if (tokens.length) {
      const firstName = String(r.name || '').trim().split(/\s+/)[0] || 'Student';
      const pct = Math.round(((r.score || 0) / (r.total || 1)) * 100);
      const payload = {
        title: 'SS Class 2.0: Result Published',
        body: `Hi ${firstName}, you scored ${r.score}/${r.total} (${pct}%) in ${r.title || 'your test'}.`
      };
      const bad = [];
      for (let idx = 0; idx < tokens.length; idx += 500) {
        const chunk = tokens.slice(idx, idx + 500);
        const res = await admin.messaging().sendEachForMulticast({ tokens: chunk, data: payload });
        sent += res.successCount;
        chunk.forEach((t, i) => {
          if (!res.responses[i].success && /not-registered|invalid-registration/.test(res.responses[i].error?.code || '')) bad.push(t);
        });
      }
      if (bad.length) await db.collection('tokens').doc(r.sid).update({ tokens: admin.firestore.FieldValue.arrayRemove(...bad) });
    }
    await doc.ref.update({ notified: true });
  }
  console.log('Result notifications sent:', sent);
}

(async () => {
  const snap = await db.collection('attempts').where('graded', '==', false).get();
  const todo = snap.docs.filter(d => d.data().submitted === true);
  let done = 0;
  const boards = new Set();
  for (const doc of todo) {
    const t = doc.data();
    const key = await getKey(t.cls, t.tid);
    if (!key) { await doc.ref.update({ graded: true, gradeError: 'test-missing' }); continue; }
    const ans = Array.isArray(t.ans) ? t.ans : [];
    const perm = Array.isArray(t.perm) ? t.perm : null;
    let score = 0;
    key.correct.forEach((c, i) => {
      const v = ans[i];
      const mapped = perm && typeof v === 'number' && v >= 0 && v < 4 ? perm[4 * i + v] : v;
      if (mapped === c) score++;
    });
    const late = !!(t.createdAt && t.submittedAt) &&
      t.submittedAt.toMillis() > t.createdAt.toMillis() + 60000 * key.dur + 60000;
    if (late) score = 0;
    const res = db.collection('results').doc(t.tid + '_' + t.sid);
    await db.runTransaction(async tx => {
      const cur = await tx.get(doc.ref);
      if (!cur.exists || cur.data().graded) return;
      tx.set(res, { sid: t.sid, name: t.name || '', tid: t.tid, title: t.title || key.title || '', subject: key.subject || '', topic: key.topic || '', cls: t.cls,
        score, total: key.correct.length, pass: key.pass != null ? +key.pass : Math.ceil(0.4 * key.correct.length), ans, perm: perm || [], correct: key.correct, late, notified: false, ts: Date.now() });
      tx.update(doc.ref, { graded: true });
    });
    boards.add(t.cls + '|' + t.tid);
    done++;
  }
  for (const b of boards) { const [c, t] = b.split('|'); await updateLeaderboard(c, t); }
  console.log('Graded:', done);
  await notifyNewResults();
})().catch(e => { console.error(e); process.exit(1); });
