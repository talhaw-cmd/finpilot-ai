# Production release gates

## Required before real users / real financial data

- [ ] Create separate development, staging and production Firebase projects.
- [ ] Configure Firebase Auth Email/Password, authorized domains and email verification flow.
- [ ] Configure Firebase Admin credentials through a secret manager / workload identity; never commit service-account JSON.
- [ ] Deploy Firestore rules and indexes; confirm all direct client Firestore access is denied.
- [ ] Run the API against Firebase Auth + Firestore Emulator with two test users.
- [ ] Verify missing/invalid/revoked tokens, unverified AI access, suspended account denial.
- [ ] Verify user A cannot read, patch, delete, export or use user B's accounts, transactions, goals, budgets, assets, liabilities, holdings, categories, notifications or AI conversations.
- [ ] Verify income, expense and transfer update account balances atomically; force concurrent writes and retries.
- [ ] Verify duplicate Idempotency-Key returns the original transaction and different payload reuse is rejected.
- [ ] Verify transaction deletion reverses balances; verify account deletion is blocked for linked transactions.
- [ ] Verify negative balances are rejected unless account explicitly allows overdraft.
- [ ] Verify budget usage for category-specific and category-wide budgets, date boundaries and multiple currencies.
- [ ] Verify calculators with independent reference calculations and edge cases.
- [ ] Verify CSV formula injection protection, export caps and PDF currency grouping.
- [ ] Test Gemini unavailable, invalid key, timeout, prompt injection and output safety; confirm AI never writes financial records.
- [ ] Test CORS allowlist, rate limits, oversized bodies, malformed JSON, pagination, missing Firestore indexes and error redaction.
- [ ] Configure monitoring, alerting, backups, restore drill, retention and incident response.
- [ ] Load test expected traffic and review Firestore read/write costs.
- [ ] Obtain independent security review and applicable Pakistan financial/regulatory/legal review.

## Known boundaries

This backend is not a bank integration, payment processor, investment execution platform, tax engine or licensed financial-advice service. Dashboard and PDF are bounded summaries, not audited statements. Investment holdings are user-entered values; no market prices or performance are fetched. Recurring/scheduled work requires a trusted scheduler/worker and is not included.
