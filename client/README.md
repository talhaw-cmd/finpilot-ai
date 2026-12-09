# FinSight — AI Personal Finance Advisor

React + Vite frontend connected to the existing FinPilot Express/Firebase backend. The UI layout is retained; data and authentication are handled through the backend REST API rather than mock localStorage records.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure the frontend environment file:
   ```bash
   cp .env.example .env
   ```
3. In `.env`, set `VITE_FIREBASE_API_KEY` to the **Web API key** from Firebase Console → Project settings → General → Your apps → Web app. The project ID is already set to `finpilot-ai-88b83` based on the backend Firebase project.
4. Start the app:
   ```bash
   npm run dev
   ```
5. Build:
   ```bash
   npm run build
   ```

Vite reads environment variables at startup. Restart the dev server after changing `.env`.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Backend API root; defaults to the deployed FinPilot API `/api/v1` |
| `VITE_FIREBASE_API_KEY` | Firebase Web app API key used for Firebase Authentication REST calls |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase project auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |

Only public Firebase Web app configuration belongs in the frontend. Never put Firebase Admin service-account JSON, Gemini API keys, or other backend secrets in `VITE_*` variables.

## Backend integration

The frontend uses the backend's `/api/v1` prefix and sends Firebase ID tokens as `Authorization: Bearer <token>`.

| Frontend area | Backend endpoint(s) |
|---|---|
| Authentication | Firebase Identity Toolkit REST (`signInWithPassword`, `signUp`, `sendOobCode`), plus `POST /auth/sync-profile`, `GET /auth/me` |
| Transactions | `GET/POST /transactions`, `GET/PATCH/DELETE /transactions/:id`, `GET/POST /financial/accounts`, `GET/POST /financial/categories` |
| Budgets | `GET/POST /financial/budgets`, `PATCH/DELETE /financial/budgets/:id`, `GET /financial/budgets/:id/usage` |
| Goals | `GET/POST /goals`, `GET/PATCH/DELETE /goals/:id`, `POST /goals/:id/contributions` |
| AI Advisor | `POST /ai/chat`, `GET /ai/conversations`, `GET /ai/conversations/:id/messages` |
| Reports | `GET /reports/transactions.csv`, `GET /reports/summary.pdf` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read` |
| Preferences | `GET/PUT /settings` |
| Dashboard aggregate | `GET /dashboard` |

## Important backend constraints reflected in the UI

- Transaction amounts are converted to integer minor units (paisa for PKR). The backend does not allow changing a posted transaction's amount, account, type, or date; the edit form therefore limits edits to category and description.
- A default `Main Wallet` cash account is created for the user on the first transaction if no account exists. It allows overdraft so users can record expenses before adding an opening income/balance; the backend ledger still maintains the resulting balance.
- Goal edits support name, target date, and notes. Target amount and initial saved amount are locked after creation; additional savings use the contribution endpoint.
- AI chat requires a verified Firebase email. After verifying the email, sign in again so the browser receives a token with the updated verification claim.
- The backend must allow the frontend origin in its `ALLOWED_ORIGINS` environment variable. For local Vite development this project runs at `http://localhost:3000`; production origin is `https://finsight-personal-finance-advisor.vercel.app`.

## Project structure

- `src/pages/` — existing application pages
- `src/components/` — existing UI components
- `src/context/` — auth and finance state
- `src/services/` — API-backed authentication, transactions, budgets, goals, AI, notifications, and reports
- `.env` — local frontend configuration (not committed)
- `.env.example` — safe configuration template
