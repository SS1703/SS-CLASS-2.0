// Instant test grader (for Firebase Blaze plan).
// Deploy with: firebase deploy --only functions
const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

exports.gradeAttemptOnSubmit = onDocumentUpdated('attempts/{attemptId}', async (event) => {
  const after = event.data && event.data.after ? event.data.after.data() : null;
  if (!after || after.submitted !== true || after.graded) return;

  const ref = db.collection('classes').doc(after.cls).collection('tests').doc(after.tid);
  const [testSnap, keySnap] = await Promise.all([ref.get(), ref.collection('key').doc('answers').get()]);
  if (!testSnap.exists) {
    await event.data.after.ref.update({ graded: true, gradeError: 'test-missing' });
    return;
  }

  const td = testSnap.data();
  const correct = keySnap.exists ? keySnap.data().a : (td.qs || []).map((q) => q.a);
  const ans = Array.isArray(after.ans) ? after.ans : [];
  const perm = Array.isArray(after.perm) ? after.perm : null;

  let score = 0;
  correct.forEach((c, i) => {
    const v = ans[i];
    const mapped = perm && typeof v === 'number' && v >= 0 && v < 4 ? perm[4 * i + v] : v;
    if (mapped === c) score++;
  });

  const late = !!(after.createdAt && after.submittedAt) &&
    after.submittedAt.toMillis() > after.createdAt.toMillis() + 60000 * (+td.dur || 0) + 60000;
  if (late) score = 0;

  const resRef = db.collection('results').doc(`${after.tid}_${after.sid}`);
  await db.runTransaction(async (tx) => {
    const cur = await tx.get(event.data.after.ref);
    if (!cur.exists || cur.data().graded) return;
    tx.set(resRef, {
      sid: after.sid,
      name: after.name || '',
      tid: after.tid,
      title: after.title || td.title || '',
      cls: after.cls,
      score,
      total: correct.length,
      ans,
      perm: perm || [],
      correct,
      late,
      ts: Date.now()
    });
    tx.update(event.data.after.ref, { graded: true });
  });

  const snap = await db.collection('results').where('tid', '==', after.tid).get();
  const top = snap.docs
    .map((d) => d.data())
    .sort((x, y) => y.score / (y.total || 1) - x.score / (x.total || 1))
    .slice(0, 3)
    .map((r) => ({ name: String(r.name || '').trim().split(/\s+/)[0] || 'Student', score: r.score, total: r.total }));
  await db.collection('classes').doc(after.cls).collection('leaderboards').doc(after.tid).set({
    tid: after.tid,
    top,
    ts: Date.now()
  });
});
