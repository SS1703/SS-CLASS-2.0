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
- Student passwords are stored in the `secrets` collection, readable only by the teacher.
- Correct test answers are stored in `classes/{class}/tests/{test}/key/answers`, readable only by the teacher.
- Tests are graded in the teacher's browser when the teacher panel is open, or by the GitHub Action within about 15 minutes.
- Add the repo secret `FIREBASE_SERVICE_ACCOUNT` (service account JSON) for both workflows.
- Students stay logged in through Firebase's own saved session. The app no longer stores their password on the phone.
