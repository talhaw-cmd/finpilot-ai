import api, { unwrap } from './api';
const normalize=(n)=>({id:n.id,type:n.type||'info',title:n.title||'Notification',message:n.message||'',timestamp:n.createdAt?.toDate?n.createdAt.toDate().toISOString():(n.createdAt||new Date().toISOString()),read:Boolean(n.isRead),link:n.link||''});
export const notificationService={
 async getAll(){const r=unwrap(await api.get('/notifications'));return (Array.isArray(r)?r:[]).map(normalize);},
 async markAsRead(id){await api.patch(`/notifications/${id}/read`);return this.getAll();},
 async markAllAsRead(){const list=await this.getAll();await Promise.all(list.filter(n=>!n.read).map(n=>api.patch(`/notifications/${n.id}/read`)));return this.getAll();},
 async remove(){return this.getAll();},
};
