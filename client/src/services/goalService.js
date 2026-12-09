import api, { unwrap } from './api';
const minor=(v)=>Math.round(Number(v)*100), major=(v)=>Number(v||0)/100;
const normalize=(g)=>({id:g.id,title:g.name||'Savings Goal',targetAmount:major(g.targetMinor),currentAmount:major(g.savedMinor??g.initialSavedMinor),targetDate:g.targetDate||'',notes:g.notes||'',category:'Savings',currency:g.currency||'PKR'});
export const goalService={
 async getAll(){const r=unwrap(await api.get('/goals',{params:{limit:100}}));return (Array.isArray(r)?r:(r.items||r.records||[])).map(normalize);},
 async create(p){return normalize(unwrap(await api.post('/goals',{name:p.title,targetMinor:minor(p.targetAmount),initialSavedMinor:minor(p.currentAmount||0),currency:p.currency||'PKR',...(p.targetDate?{targetDate:new Date(p.targetDate).toISOString()}:{}),...(p.notes?{notes:p.notes}:{})})));},
 async update(id,p){const patch={};if(p.title!==undefined)patch.name=p.title;if(p.targetDate!==undefined)patch.targetDate=p.targetDate?new Date(p.targetDate).toISOString():null;if(p.notes!==undefined)patch.notes=p.notes;return normalize(unwrap(await api.patch(`/goals/${id}`,patch)));},
 async addContribution(id,amount){await api.post(`/goals/${id}/contributions`,{amountMinor:minor(amount)},{headers:{'Idempotency-Key':crypto.randomUUID()}});return normalize(unwrap(await api.get(`/goals/${id}`)));},
 async remove(id){await api.delete(`/goals/${id}`);return true;},
};
