const dotenv = require('dotenv');
dotenv.config();
function csv(value) { return (value || '').split(',').map(x => x.trim()).filter(Boolean); }
function integer(name, fallback, min, max) {
  const raw = process.env[name];
  const value = raw === undefined || raw === '' ? fallback : Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  return value;
}
const nodeEnv = process.env.NODE_ENV || 'development';
const allowedOrigins = csv(process.env.ALLOWED_ORIGINS || process.env.APP_ORIGIN || 'http://localhost:5173');
if (nodeEnv === 'production' && (!allowedOrigins.length || allowedOrigins.includes('*'))) throw new Error('Production requires an explicit ALLOWED_ORIGINS list; wildcard origins are forbidden.');
if (nodeEnv === 'production' && allowedOrigins.some(origin => !origin.startsWith('https://'))) throw new Error('Every production ALLOWED_ORIGINS entry must use HTTPS.');
const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
if (nodeEnv === 'production' && !firebaseProjectId) throw new Error('FIREBASE_PROJECT_ID is required in production.');
const apiPrefix = process.env.API_PREFIX || '/api/v1';
if (!apiPrefix.startsWith('/') || apiPrefix.includes(' ')) throw new Error('API_PREFIX must be an absolute URL path prefix.');
const env = {
  nodeEnv,
  port: integer('PORT', 5000, 1, 65535),
  apiPrefix,
  allowedOrigins,
  trustProxy: integer('TRUST_PROXY', 0, 0, 10),
  firebaseProjectId,
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  globalRateLimitWindowMs: integer('GLOBAL_RATE_LIMIT_WINDOW_MS', 900000, 1000, 86400000),
  globalRateLimitMax: integer('GLOBAL_RATE_LIMIT_MAX', 300, 1, 100000),
  aiRateLimitMax: integer('AI_RATE_LIMIT_MAX', 20, 1, 10000),
  defaultPageSize: integer('DEFAULT_PAGE_SIZE', 20, 1, 100),
  maxPageSize: integer('MAX_PAGE_SIZE', 100, 1, 500),
  maxAiInputChars: integer('MAX_AI_INPUT_CHARS', 8000, 100, 50000),
  maxReportRows: integer('MAX_REPORT_ROWS', 5000, 1, 50000)
};
if (env.defaultPageSize > env.maxPageSize) throw new Error('DEFAULT_PAGE_SIZE cannot exceed MAX_PAGE_SIZE.');
module.exports = { env };
