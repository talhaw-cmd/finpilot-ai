# FinPilot AI Backend Phases

1. Foundation — Express app, environment configuration, security middleware, health endpoint.
2. Identity — Firebase ID-token verification, user profile synchronization, email-verification gate, session revocation.
3. Financial profile — onboarding profile and preferences.
4. Core finance — accounts, transactions, budgets, goals, goal contributions, assets, liabilities, investment records.
5. Dashboard — income/expense/cash-flow/net-worth summaries with explicit bounded scope.
6. AI — server-side Gemini, verified user context, isolated conversation history, read-only educational behavior.
7. Reports and settings — CSV/PDF exports, notifications and user settings.
8. Verification and deployment — Postman, unit tests, emulator/security tests, Firestore rules/indexes, Cloud Run deployment.

A phase is not considered production-complete until its integration, authorization and abuse-case tests pass against a configured Firebase staging project.
