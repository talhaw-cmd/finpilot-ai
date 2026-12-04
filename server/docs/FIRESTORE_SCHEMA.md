# Firestore data model

All user-owned top-level records carry `userId` from the verified Firebase ID token. Never trust a client-supplied `userId`, role or owner field. Amount fields use integer minor units (paisa for PKR).

| Collection | Document ID | Main fields / purpose |
|---|---|---|
| `users` | Firebase UID | email, displayName, preferredCurrency, role (server-managed), plan/status (server-managed) |
| `financialProfiles` | Firebase UID | monthlyIncomeMinor, employmentType, householdSize, country, preferredCurrency, riskTolerance, financialPriorities |
| `financialAccounts` | auto ID | userId, name, type, currency, openingBalanceMinor, balanceMinor, institution, last4, allowOverdraft |
| `transactions` | auto ID | userId, type, amountMinor, currency, accountId, optional destinationAccountId/categoryId, description, occurredAt, tags |
| `categories` | auto ID | userId, name, type (`income` or `expense`) |
| `budgets` | auto ID | userId, name, categoryId?, amountMinor, currency, month (`YYYY-MM`) |
| `financialGoals` | auto ID | userId, name, targetMinor, savedMinor/initialSavedMinor, currency, targetDate, notes |
| `goalContributions` | auto ID | userId, goalId, amountMinor, currency, createdAt |
| `assets` | auto ID | userId, name, category, valueMinor, currency, notes |
| `liabilities` | auto ID | userId, name, category, outstandingMinor, currency, interestRateBps, dueDate, notes |
| `investmentHoldings` | auto ID | userId, name, assetType, quantity, averageCostMinor, currentValueMinor, currency, ticker, notes |
| `aiConversations` | auto ID | userId, title, createdAt, updatedAt; child `messages` subcollection stores role/content/createdAt |
| `notifications` | auto ID | userId, title/body/type, isRead, createdAt |
| `userSettings` | Firebase UID | currency, locale, notifications preferences |
| `idempotencyKeys` | SHA-256 key | userId, resourceId, payloadHash, createdAt; internal API-only collection |

## Ledger invariants

- Account `balanceMinor` is initialized from `openingBalanceMinor`.
- Income increases its account; expense decreases its account; transfer debits source and credits destination.
- Transaction record and all affected account balances are written in one Firestore transaction.
- Transaction delete reverses the original ledger effect in one Firestore transaction.
- Posted amount/type/account/date are immutable through the API. Edit descriptive metadata only; to correct a financial posting, delete and recreate it.
- Transfers between different currencies are rejected; no FX conversion is implied.
- Account deletion is blocked when linked transactions exist.
- Admin SDK bypasses Firestore Rules; the API must enforce ownership on every operation.
