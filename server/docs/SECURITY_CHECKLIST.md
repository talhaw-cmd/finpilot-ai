# Security checklist / release gates

## Implemented in this codebase (code-level; still needs staging verification)

- [x] Firebase ID-token verification with revoked-token checking.
- [x] User identity derived only from verified Firebase token.
- [x] Server-side owner checks for user-owned documents.
- [x] Default-deny Firestore rules for direct client access.
- [x] Exact-origin CORS allowlist; wildcard rejected in production.
- [x] Helmet, body size limits, global and AI rate limits.
- [x] Request schemas for core financial create endpoints.
- [x] Integer minor-unit money values and safe-integer bounds.
- [x] Firestore transaction for ledger mutations and same-currency transfers.
- [x] Transaction delete reverses balance effects atomically.
- [x] Idempotency keys are hashed and payload reuse is checked.
- [x] CSV spreadsheet formula injection mitigation.
- [x] AI key is server-side; AI cannot write financial records.

## Must be verified/configured before production

- [ ] Firebase Auth Email/Password and email-verification client flow.
- [ ] HTTPS, production Firebase project, secret manager/workload identity.
- [ ] Deploy Firestore rules and indexes; verify every query against staging.
- [ ] Two-user authorization/IDOR tests for every resource and export.
- [ ] Emulator integration tests for ledger atomicity, concurrency and retries.
- [ ] CORS, rate-limit, malformed-input, oversized-body and revoked-token tests.
- [ ] Gemini timeout/provider outage/prompt-injection/output tests.
- [ ] Backups, restore drill, monitoring, alerting, billing limits and log retention.
- [ ] Privacy policy, consent, data export/deletion workflow.
- [ ] Independent security review and Pakistan jurisdiction-specific legal/regulatory review.
