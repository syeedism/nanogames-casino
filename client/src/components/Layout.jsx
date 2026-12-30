import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { COINS } from '../api.js';
import ChatPanel from './Chat.jsx';

const GAMES = [
  {name:'Crash', path:'/crash', icon:'🚀'},
  {name:'Classic Dice', path:'/dice', icon:'🎲'},
  {name:'Limbo', path:'/limbo', icon:'⚡'},
  {name:'Mines', path:'/mines', icon:'💣'},
  {name:'Plinko', path:'/plinko', icon:'🟡'},
  {name:'Wheel', path:'/wheel', icon:'🎡'},
  {name:'Keno', path:'/keno', icon:'🎯'},
  {name:'Hilo', path:'/hilo', icon:'🃏'},
];

export default function Layout(){
  const { user, balances, selectedCoin, setSelectedCoin, logout, refreshWallet } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  useEffect(()=>{ refreshWallet(); },[]);
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`${sidebarOpen?'w-56':'w-14'} bg-casino-card border-r border-gray-800 flex flex-col transition-all`}>
        <div className="p-3 flex items-center justify-between border-b border-gray-800">
          <Link to="/" className="font-bold text-casino-accent">{sidebarOpen?'NanoCasino':'N'}</Link>
          <button onClick={()=>setSidebarOpen(!sidebarOpen)} className="text-gray-400">☰</button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {GAMES.map(g=>(
            <Link key={g.path} to={g.path} className="flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-800 text-sm">
              <span>{g.icon}</span>{sidebarOpen && <span>{g.name}</span>}
            </Link>
          ))}
          <div className="border-t border-gray-800 my-2" />
          <Link to="/wallet" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-800 text-sm"><span>💰</span>{sidebarOpen&&<span>Wallet</span>}</Link>
          <Link to="/fair" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-800 text-sm"><span>🔐</span>{sidebarOpen&&<span>Provably Fair</span>}</Link>
          <Link to="/history" className="flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-800 text-sm"><span>📜</span>{sidebarOpen&&<span>History</span>}</Link>
        </nav>
        <div className="p-2 border-t border-gray-800 text-xs text-gray-400">
          {sidebarOpen && <div>{user.username}</div>}
          <button onClick={()=>{logout(); navigate('/login');}} className="mt-1 text-red-400">Logout</button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-casino-card border-b border-gray-800 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <select value={selectedCoin} onChange={e=>setSelectedCoin(e.target.value)} className="text-sm">
              {COINS.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
            <div className="text-sm font-mono text-casino-gold">{(balances[selectedCoin]||0).toFixed(6)} {selectedCoin}</div>
          </div>
          <div className="text-sm text-gray-400">{user.username}</div>
        </header>
        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>
      </div>
      <ChatPanel />
    </div>
  );
}
