const BASE = '';
export function getToken(){ return localStorage.getItem('token'); }
export function setToken(t){ if(t) localStorage.setItem('token',t); else localStorage.removeItem('token'); }
export async function api(path, opts={}){
  const headers = { 'Content-Type':'application/json', ...(opts.headers||{}) };
  const t = getToken();
  if (t) headers['Authorization'] = 'Bearer '+t;
  const res = await fetch(BASE+path, { ...opts, headers });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.error || 'request failed');
  return data;
}
export const Auth = {
  register: (u,p)=>api('/api/auth/register',{method:'POST',body:JSON.stringify({username:u,password:p})}),
  login: (u,p)=>api('/api/auth/login',{method:'POST',body:JSON.stringify({username:u,password:p})}),
};
export const Wallet = {
  get: ()=>api('/api/wallet'),
  tx: ()=>api('/api/wallet/transactions'),
  deposit: (coin,amount)=>api('/api/wallet/deposit',{method:'POST',body:JSON.stringify({coin,amount})}),
  withdraw: (coin,amount,address)=>api('/api/wallet/withdraw',{method:'POST',body:JSON.stringify({coin,amount,address})}),
};
export const Seeds = {
  get: ()=>api('/api/seeds'),
  client: (c)=>api('/api/seeds/client',{method:'POST',body:JSON.stringify({clientSeed:c})}),
  rotate: ()=>api('/api/seeds/rotate',{method:'POST'}),
};
export const Games = {
  bet: (game,body)=>api('/api/games/'+game,{method:'POST',body:JSON.stringify(body)}),
  history: ()=>api('/api/games/history'),
};
export const Chat = {
  history: ()=>api('/api/chat/history'),
  send: (m)=>api('/api/chat/send',{method:'POST',body:JSON.stringify({message:m})}),
};
export const COINS = ['BTC','ETH','USDT','LTC','DOGE','TRX','BNB','NANO','NND','CUB'];
