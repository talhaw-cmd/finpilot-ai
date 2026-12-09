import api from './api';

const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const SESSION_KEY = 'finsight_session';
const TOKEN_KEY = 'finsight_id_token';
const REFRESH_KEY = 'finsight_refresh_token';

function requireFirebaseConfig() {
  if (!API_KEY || API_KEY.startsWith('YOUR_') || !PROJECT_ID || PROJECT_ID.startsWith('YOUR_')) {
    throw new Error('Firebase Web configuration missing. Add VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID to frontend .env, then restart Vite.');
  }
}

async function firebaseAuth(endpoint, payload) {
  requireFirebaseConfig();
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    const code = data.error?.message || 'AUTH_ERROR';
    const messages = {
      EMAIL_EXISTS: 'An account with this email already exists.',
      INVALID_LOGIN_CREDENTIALS: 'Email or password is incorrect.',
      EMAIL_NOT_FOUND: 'No account found with this email address.',
      INVALID_PASSWORD: 'Email or password is incorrect.',
      WEAK_PASSWORD: 'Password should be at least 6 characters.',
      USER_DISABLED: 'This account has been disabled.',
      TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Please try again later.',
      INVALID_EMAIL: 'Please enter a valid email address.',
    };
    throw new Error(messages[code] || code.replaceAll('_', ' ').toLowerCase());
  }
  return data;
}

function normalizeUser(firebaseUser, profile = {}) {
  return {
    id: firebaseUser.localId || firebaseUser.uid,
    uid: firebaseUser.localId || firebaseUser.uid,
    fullName: profile.displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Member',
    email: firebaseUser.email,
    emailVerified: Boolean(firebaseUser.emailVerified),
    role: 'Member', phone: profile.phoneNumber || '', city: profile.country || '',
    currency: profile.preferredCurrency || 'PKR', theme: 'light', avatarUrl: firebaseUser.photoUrl || '',
  };
}

function persistSession(user, authData) {
  if (authData.idToken) localStorage.setItem(TOKEN_KEY, authData.idToken);
  if (authData.refreshToken) localStorage.setItem(REFRESH_KEY, authData.refreshToken);
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

async function syncBackendProfile(user) {
  await api.post('/auth/sync-profile', {
    displayName: user.fullName,
    preferredCurrency: user.currency || 'PKR',
  });
  await api.get('/auth/me');
}

export const authService = {
  getCurrentSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  },
  async restoreSession() {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;
    try {
      requireFirebaseConfig();
      const response = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error('Session expired. Please sign in again.');
      localStorage.setItem(TOKEN_KEY, data.id_token);
      localStorage.setItem(REFRESH_KEY, data.refresh_token);
      const user = this.getCurrentSession();
      const me = (await api.get('/auth/me')).data?.data;
      const settings = (await api.get('/settings')).data?.data;
      if (me) user.emailVerified = Boolean(me.emailVerified);
      if (settings?.currency) user.currency = settings.currency;
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    } catch (error) { this.logout(); return null; }
  },
  async login({ email, password }) {
    const auth = await firebaseAuth('accounts:signInWithPassword', { email: email.trim(), password, returnSecureToken: true });
    const user = normalizeUser(auth);
    persistSession(user, auth);
    try { await syncBackendProfile(user); const me = (await api.get('/auth/me')).data?.data; const settings = (await api.get('/settings')).data?.data; if (me) user.emailVerified = Boolean(me.emailVerified); if (settings?.currency) user.currency = settings.currency; persistSession(user, auth); } catch (error) { this.logout(); throw error; }
    return { user, token: auth.idToken };
  },
  async register({ fullName, email, password }) {
    const auth = await firebaseAuth('accounts:signUp', { email: email.trim(), password, returnSecureToken: true });
    const updatedAuth = await firebaseAuth('accounts:update', { idToken: auth.idToken, displayName: fullName.trim(), returnSecureToken: true });
    const sessionAuth = { ...auth, ...updatedAuth };
    await firebaseAuth('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: sessionAuth.idToken });
    const user = normalizeUser({ ...sessionAuth, displayName: fullName.trim() });
    persistSession(user, sessionAuth);
    await syncBackendProfile(user);
    return { user, token: sessionAuth.idToken };
  },
  async requestPasswordReset(email) {
    await firebaseAuth('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: email.trim() });
    return { success: true, message: 'If an account exists for this email, password reset instructions have been sent.' };
  },
  async updateProfile(updates) {
    const current = this.getCurrentSession();
    const payload = {};
    if (updates.fullName !== undefined) payload.displayName = updates.fullName;
    if (updates.currency !== undefined) payload.preferredCurrency = updates.currency;
    if (updates.city !== undefined) payload.country = updates.city;
    if (Object.keys(payload).length) await api.post('/auth/sync-profile', payload);
    if (updates.currency) await api.put('/settings', { currency: updates.currency });
    if (updates.notifications) await api.put('/settings', { notifications: { email: Boolean(updates.notifications.monthlyDigest), inApp: Boolean(updates.notifications.budgetAlerts || updates.notifications.goalMilestones || updates.notifications.unusualSpending) } });
    const updated = { ...current, ...updates };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    return updated;
  },
  logout() {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(REFRESH_KEY); localStorage.removeItem(SESSION_KEY);
  },
};
