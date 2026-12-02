# SS Class 2.0

A web app for tuition classes: live classes, recordings, study material, tests, and fee tracking. Built with Firebase (Auth, Firestore, Cloud Messaging).

## Files
- `index.html`: the whole app (student and teacher views).
- `firestore.rules`: database security rules. Deploy with `firebase deploy --only firestore:rules`.
- `send-due.js` and `.github/workflows/monthly-due.yml`: monthly fee reminder (GitHub Actions).
- `grade-tests.js` and `.github/workflows/grade-tests.yml`: backup test grading every 15 min, so scores appear even when the teacher panel is closed.
- `sw.js`, `manifest.webmanifest`: offline caching and home-screen install.
- `SETUP-TESTS.md`: test setup and checklist.

## Notes
- Legacy student passwords may still exist in the `secrets` collection for migration compatibility; do not expose that collection to students, and plan a Firebase Auth password-reset migration before removing it.
- Correct test answers are stored in `classes/{class}/tests/{test}/key/answers`, readable only by the teacher.
- Tests are graded in the teacher's browser when the teacher panel is open, or by the GitHub Action within about 15 minutes.
- Add the repo secret `FIREBASE_SERVICE_ACCOUNT` (service account JSON) for both workflows.
- Students stay logged in through Firebase's own saved session. The app no longer stores their password on the phone.
- Teacher-only AI credentials are stored in `settings/private`; students can read only the public `settings/upi` document.
- A transient student profile/network error no longer calls Firebase `signOut()`. The authenticated session is retained and can be retried after a reload; only the explicit Logout action ends the session.
- Run `npm test` to execute the regression suite. The scheduled workflows are in `.github/workflows/`.
