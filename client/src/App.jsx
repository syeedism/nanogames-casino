import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Lobby from './pages/Lobby.jsx';
import Crash from './pages/Crash.jsx';
import Dice from './pages/Dice.jsx';
import Mines from './pages/Mines.jsx';
import Plinko from './pages/Plinko.jsx';
import Limbo from './pages/Limbo.jsx';
import Wheel from './pages/Wheel.jsx';
import Keno from './pages/Keno.jsx';
import Hilo from './pages/Hilo.jsx';
import WalletPage from './pages/Wallet.jsx';
import Fair from './pages/Fair.jsx';
import History from './pages/History.jsx';

export const AuthCtx = createContext(null);
export function useAuth(){ return useContext(AuthCtx); }

export default function App(){
  const [user, setUser] = useState(null);
  const [balances, setBalances] = useState({});
  const [selectedCoin, setSelectedCoin] = useState('CUB');
  useEffect(()=>{ const t = localStorage.getItem('token'); if(t){ try { const p = JSON.parse(atob(t.split('.')[1])); setUser({id:p.userId, username:p.username}); }catch{} } },[]);
  const refreshWallet = async () => {
    if(!localStorage.getItem('token')) return;
    try { const r = await fetch('/api/wallet',{headers:{Authorization:'Bearer '+localStorage.getItem('token')}}); const d = await r.json(); setBalances(d.balances||{}); }catch{}
  };
  useEffect(()=>{ if(user) refreshWallet(); },[user]);
  const logout = ()=>{ localStorage.removeItem('token'); setUser(null); setBalances({}); };
  return (
    <AuthCtx.Provider value={{user,setUser,balances,setBalances,selectedCoin,setSelectedCoin,refreshWallet,logout}}>
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/" element={user ? <Layout/> : <Navigate to="/login"/>}>
          <Route index element={<Lobby/>} />
          <Route path="crash" element={<Crash/>} />
          <Route path="dice" element={<Dice/>} />
          <Route path="mines" element={<Mines/>} />
          <Route path="plinko" element={<Plinko/>} />
          <Route path="limbo" element={<Limbo/>} />
          <Route path="wheel" element={<Wheel/>} />
          <Route path="keno" element={<Keno/>} />
          <Route path="hilo" element={<Hilo/>} />
          <Route path="wallet" element={<WalletPage/>} />
          <Route path="fair" element={<Fair/>} />
          <Route path="history" element={<History/>} />
        </Route>
      </Routes>
    </AuthCtx.Provider>
  );
}
