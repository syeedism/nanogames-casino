import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { Auth } from '../api.js';

export default function Register(){
  const { setUser, refreshWallet } = useAuth();
  const [u,setU]=useState(''); const [p,setP]=useState(''); const [err,setErr]=useState('');
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await Auth.register(u,p);
      localStorage.setItem('token', r.token);
      setUser(r.user);
      await refreshWallet();
      nav('/');
    } catch(e){ setErr(e.message); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="card p-6 w-80 space-y-3">
        <h1 className="text-xl font-bold text-casino-accent">Register</h1>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        <input value={u} onChange={e=>setU(e.target.value)} placeholder="Username" className="w-full" />
        <input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="Password" className="w-full" />
        <button className="w-full bg-casino-accent text-black py-2 rounded font-semibold">Create account</button>
        <div className="text-xs text-gray-400">Have account? <Link to="/login" className="text-casino-accent">Login</Link></div>
      </form>
    </div>
  );
}
