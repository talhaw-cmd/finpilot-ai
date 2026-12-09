import api, { unwrap } from './api';
const toMinor = (value) => Math.round(Number(value) * 100);
const fromMinor = (value) => Number(value || 0) / 100;
const normalize = (item, categories = []) => ({ id: item.id, type: item.type, amount: fromMinor(item.amountMinor), currency: item.currency || 'PKR', category: categories.find((c) => c.id === item.categoryId)?.name || item.categoryName || item.category || 'Uncategorized', categoryId: item.categoryId || '', description: item.description || '', date: item.occurredAt?.toDate ? item.occurredAt.toDate().toISOString() : (typeof item.occurredAt === 'string' ? item.occurredAt : (item.occurredAt?.seconds ?? item.occurredAt?._seconds) ? new Date((item.occurredAt.seconds ?? item.occurredAt._seconds) * 1000).toISOString() : new Date().toISOString()), accountId: item.accountId, paymentMethod: item.paymentMethod || item.tags?.[0] || '' });
async function getDefaultAccount(currency='PKR') {
  const list = unwrap(await api.get('/financial/accounts'));
  const items = Array.isArray(list) ? list : (list.items || list.data || []);
  const found = items.find((a) => a.currency === currency) || items[0];
  if (found) return found.id;
  const created = unwrap(await api.post('/financial/accounts', { name: 'Main Wallet', type: 'cash', currency, openingBalanceMinor: 0, allowOverdraft: true }));
  return created.id;
}
async function getCategoryId(name, type) {
  if (!name) return undefined;
  const list = unwrap(await api.get('/financial/categories'));
  const items = Array.isArray(list) ? list : [];
  const existing = items.find((c) => c.name.toLowerCase() === name.toLowerCase() && c.type === type);
  if (existing) return existing.id;
  return unwrap(await api.post('/financial/categories', { name, type })).id;
}
export const transactionService = {
  async getAll() {
    const [result, categoryResult] = await Promise.all([api.get('/transactions', { params: { limit: 100, orderBy: 'occurredAt' } }), api.get('/financial/categories')]);
    const items = unwrap(result); const categories = unwrap(categoryResult);
    return (Array.isArray(items) ? items : (items.items || items.records || [])).map((item) => normalize(item, Array.isArray(categories) ? categories : [])).sort((a,b) => new Date(b.date)-new Date(a.date));
  },
  async create(payload) {
    const currency = payload.currency || 'PKR';
    const [accountId, categoryId] = await Promise.all([getDefaultAccount(currency), getCategoryId(payload.category, payload.type)]);
    const result = unwrap(await api.post('/transactions', { type: payload.type, amountMinor: toMinor(payload.amount), currency, accountId, ...(categoryId ? { categoryId } : {}), ...(payload.paymentMethod ? { tags: [payload.paymentMethod] } : {}), description: payload.description || '', occurredAt: new Date(payload.date || Date.now()).toISOString() }, { headers: { 'Idempotency-Key': crypto.randomUUID() } }));
    return normalize({ ...result, categoryName: payload.category });
  },
  async update(id, payload) {
    const patch = {};
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.category) patch.categoryId = await getCategoryId(payload.category, payload.type || 'expense');
    const [result, categories] = await Promise.all([api.patch(`/transactions/${id}`, patch), api.get('/financial/categories')]);
    return normalize(unwrap(result), unwrap(categories));
  },
  async remove(id) { await api.delete(`/transactions/${id}`); return true; },
};
