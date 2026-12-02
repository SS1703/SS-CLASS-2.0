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
  return (keys[k] = { title: td.title, dur: td.dur, correct: a.exists ? a.data().a : (td.qs || []).map(q => q.a) });
}

async function updateLeaderboard(cls, tid) {
  const snap = await db.collection('results').where('tid', '==', tid).get();
  const top = snap.docs.map(d => d.data()).filter(r => r.cls === cls)
    .sort((x, y) => y.score / (y.total || 1) - x.score / (x.total || 1)).slice(0, 3)
    .map(r => ({ name: String(r.name || '').trim().split(/\s+/)[0] || 'Student', score: r.score, total: r.total }));
  await db.collection('classes').doc(cls).collection('leaderboards').doc(tid).set({ tid, top, ts: Date.now() });
}

(async () => {
  const snap = await db.collection('attempts').where('submitted', '==', true).get();
  const todo = snap.docs.filter(d => !d.data().graded);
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
    const res = db.collection('results').doc(t.cls + '_' + t.tid + '_' + t.sid);
    await db.runTransaction(async tx => {
      const cur = await tx.get(doc.ref);
      if (!cur.exists || cur.data().graded) return;
      tx.set(res, { sid: t.sid, name: t.name || '', tid: t.tid, title: t.title || key.title || '', cls: t.cls,
        score, total: key.correct.length, ans, perm: perm || [], correct: key.correct, late, ts: Date.now() });
      tx.update(doc.ref, { graded: true });
    });
    boards.add(t.cls + '|' + t.tid);
    done++;
  }
  for (const b of boards) { const [c, t] = b.split('|'); await updateLeaderboard(c, t); }
  console.log('Graded:', done);
})().catch(e => { console.error(e); process.exit(1); });
