# FinPilot AI — Backend

A secure REST API backend for **FinPilot AI**, an AI-powered personal finance management platform designed to help users manage their financial activities, track transactions, organize budgets, monitor goals, and interact with an AI financial assistant.

Built with Node.js, Express.js, Firebase Admin SDK, Cloud Firestore, and Google Gemini.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js 22+ | Runtime environment |
| Express.js | REST API framework |
| Firebase Admin SDK | Authentication and server-side Firebase access |
| Cloud Firestore | Database |
| Google Gemini | AI-powered financial assistant |
| Vercel | Backend deployment |

## Features

- Firebase Authentication token verification
- User profile synchronization
- Financial dashboard APIs
- Transaction management (CRUD)
- Financial accounts management
- Budget management and usage tracking
- Assets and liabilities management
- Investment holdings management
- Financial goals and contributions
- AI-powered financial assistant
- AI conversation history
- Transaction CSV reports
- Financial summary PDF reports
- Notifications management
- Financial calculators:
  - Compound Interest
  - Loan EMI
  - Savings Target
- Request validation, rate limiting, and security middleware
- Configurable CORS protection

## Project Structure

```text
finpilot-ai-backend/
│
├── src/
│   ├── config/
│   │   ├── env.js
│   │   └── firebase.js
│   │
│   ├── middleware/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── validators/
│   ├── utils/
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

*The structure above describes the main application areas; consult the repository for the complete implementation.*

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/finpilot-ai-backend.git
cd finpilot-ai-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure your Firebase project credentials and Gemini API key.

```env
NODE_ENV=development
PORT=5000

API_PREFIX=/api/v1

APP_ORIGIN=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

TRUST_PROXY=0

FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_STORAGE_BUCKET=your-firebase-project-id.appspot.com

FIREBASE_SERVICE_ACCOUNT_JSON=

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash
```

Use the remaining configuration values from `.env.example` where needed.

**Important:** Never commit `.env`, Firebase service account credentials, private keys, or API secrets to GitHub.

### 4. Start the development server

```bash
npm run dev
```

If the development script is unavailable in your local configuration, use the start script defined in `package.json`.

Backend base URL:

```text
http://localhost:5000/api/v1
```

Health endpoint:

```http
GET /health
```

## API Modules

| Module | Base route |
|---|---|
| Health | `/health` |
| Authentication | `/api/v1/auth` |
| Profile | `/api/v1/profile` |
| Settings | `/api/v1/settings` |
| Dashboard | `/api/v1/dashboard` |
| Transactions | `/api/v1/transactions` |
| Financial Accounts | `/api/v1/financial/accounts` |
| Budgets | `/api/v1/financial/budgets` |
| Assets | `/api/v1/financial/assets` |
| Liabilities | `/api/v1/financial/liabilities` |
| Investment Holdings | `/api/v1/financial/investment-holdings` |
| Categories | `/api/v1/financial/categories` |
| Goals | `/api/v1/goals` |
| AI Assistant | `/api/v1/ai` |
| Reports | `/api/v1/reports` |
| Notifications | `/api/v1/notifications` |
| Calculators | `/api/v1/calculators` |

## Authentication

Protected endpoints require a valid Firebase Authentication ID token.

Include the token in the request header:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

The backend verifies the token using Firebase Admin SDK.

The AI assistant additionally requires a verified email address.

## Firebase Configuration

1. Create a Firebase project.
2. Enable Firebase Authentication.
3. Configure the authentication providers required by your frontend.
4. Create a Cloud Firestore database.
5. Generate a Firebase service account credential from Firebase Console.
6. Configure the backend environment variables.

For deployment, provide the complete service account JSON through the `FIREBASE_SERVICE_ACCOUNT_JSON` environment variable.

Never upload the service account JSON file to GitHub.

## AI Integration

FinPilot AI uses Google Gemini to power its financial assistant.

The AI assistant is designed to provide financial insights based on the data available to it. It is read-only and does not directly modify financial records.

Configure:

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash
```

## Deployment — Vercel

The backend is structured for deployment on Vercel.

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables in Vercel Project Settings.
4. Set the Node.js runtime to version 22.
5. Deploy the project.
6. Test the deployed `/health` endpoint.

For production:

- Set `NODE_ENV=production`.
- Set `FIREBASE_PROJECT_ID`.
- Set `FIREBASE_SERVICE_ACCOUNT_JSON`.
- Set `GEMINI_API_KEY` if AI functionality is required.
- Set `ALLOWED_ORIGINS` to your actual HTTPS frontend origin(s).
- Never use wildcard CORS origins in production.

Vercel recognizes the Express application exported from `src/app.js`.

## Security

The backend includes security-focused middleware and configuration, including:

- Firebase ID token verification
- Request validation
- Rate limiting
- CORS restrictions
- Environment-based configuration
- Protected API routes

Security testing and production deployment verification should be completed before handling real financial data.

## Important Notes

- Monetary values are represented in integer minor units (for example, PKR 100 = 10000 paisa).
- Protected APIs require Firebase authentication.
- AI functionality requires a valid Gemini API key.
- Availability of financial insights depends on the data accessible to the relevant API service.
- This backend does not currently provide direct bank integrations or live market prices.

## License

All rights reserved.

This project is currently proprietary. No permission is granted to copy, redistribute, or commercially use this software without the owner's permission.