import api, { unwrap } from './api';
const minor = (v) => Math.round(Number(v) * 100);
const major = (v) => Number(v || 0) / 100;
async function expenseCategoryId(name) { const r=unwrap(await api.get('/financial/categories')); const items=Array.isArray(r)?r:[]; const found=items.find(c=>c.type==='expense'&&c.name.toLowerCase()===name.toLowerCase()); return found?.id || unwrap(await api.post('/financial/categories',{name,type:'expense'})).id; }
const normalize = (b) => ({ id:b.id, category:b.name || 'Budget', name:b.name, categoryId:b.categoryId || '', month:b.month, limit:major(b.amountMinor), currency:b.currency || 'PKR' });
export const budgetService = {
 async getAll(){ const r=unwrap(await api.get('/financial/budgets',{params:{limit:100}})); return (Array.isArray(r)?r:(r.items||r.records||[])).map(normalize); },
 async create(p){ const categoryId=await expenseCategoryId(p.category); return normalize(unwrap(await api.post('/financial/budgets',{name:p.category,categoryId,amountMinor:minor(p.limit),currency:p.currency||'PKR',month:p.month}))); },
 async update(id,p){ const patch={}; if(p.category){patch.name=p.category;patch.categoryId=await expenseCategoryId(p.category);} if(p.limit!==undefined)patch.amountMinor=minor(p.limit); return normalize(unwrap(await api.patch(`/financial/budgets/${id}`,patch))); },
 async remove(id){ await api.delete(`/financial/budgets/${id}`); return true; },
};
