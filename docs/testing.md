# Testing

## Strategy

The backend combines Mongoose model validation tests with HTTP integration tests using Node's built-in test runner and Supertest. Integration tests launch a separate local `mongod` on a loopback port with a temporary data directory, and clean it up afterward. They do not use the configured Atlas URI. Frontend checks consist of ESLint and a Vite production build; these do not substitute for browser behavior tests.

## Automated commands

From `server/`, after installing dependencies and ensuring `mongod` is on `PATH` and loopback binding is permitted:

```bash
npm test
```

From `client/`:

```bash
npm run lint
npm run build
```

## Coverage

- **Model validation:** User email validation, unique schema setting and password omission from JSON; required incident fields, enum validation, default status and valid incident values. The schema's unique setting alone is not proof of a database uniqueness check.
- **API integration and authentication:** Registration, duplicate email, login, incorrect password, missing, invalid and expired JWTs, using isolated MongoDB and Supertest.
- **Authorization and two-user isolation:** Two users create separate incidents; list and statistics are scoped, and attempts to read, update or delete the other user's incident return 404. The other user's incident is checked for changes.
- **CRUD workflow:** Create, read, search, filter, sort, update, resolve, reopen and delete, including resolution timestamp behavior and creation field allowlisting.
- **Password hashing:** Registration stores a hash, password comparison succeeds, JSON excludes the password, and the 72-byte UTF-8 boundary is exercised for registration, login and model validation.
- **Input validation:** Invalid incident severity, invalid sort, malformed JSON and model-level invalid values are checked.
- **Frontend:** Lint and production compilation are checked; neither executes a complete browser workflow.

## Reported actual results

These figures are the supplied prior verification results, not an assertion of a new run in this documentation update. Node's reported total includes the parent integration test and its subtests.

| Check | Reported result |
| --- | --- |
| Backend tests | 12 total, 12 passed, 0 failed, 0 skipped |
| Latest backend duration | 4411.156042 ms |
| Frontend ESLint | Passed |
| Frontend production build | Passed in 391 ms |
| Previous main JS bundle | 787.34 kB |
| Current main JS bundle | 339.08 kB |
| Dashboard chunk | 441.61 kB |
| Incidents chunk | 10.03 kB |

Bundle figures describe reported build artifacts, not measured transfer size or user-perceived speed.

## Manual testing checklist

The following are suggested checks; their completion has not been verified here.

- [ ] Register and log in with a test account; check validation and invalid credentials.
- [ ] Refresh a protected page and confirm session restoration; log out and check protected navigation.
- [ ] Create, view, edit, resolve, reopen and delete a test incident.
- [ ] Check search, severity and status filters, sorting, dashboard counts and charts.
- [ ] Use a second account to check that the first account's incidents are inaccessible.
- [ ] Check loading, empty, API failure and session-expiry states in the browser.
- [ ] Check the interface at different viewport sizes and with keyboard navigation.

## Remaining limitations

No automated browser end-to-end, accessibility, load or performance tests are present. The integration suite depends on a local MongoDB executable and loopback access; it does not verify an Atlas connection or production deployment. Rate-limit behavior and every validation boundary are not exhaustively covered. Manual checks above have no recorded result. Pagination is absent, so large incident lists and dashboard requests need scalability testing.
