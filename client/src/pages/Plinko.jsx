import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Plinko(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10'); const [rows,setRows]=useState('16'); const [risk,setRisk]=useState('medium');
  const [res,setRes]=useState(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const play = async () => {
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('plinko',{coin:selectedCoin,bet:Number(bet),rows:Number(rows),risk});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">🟡 Plinko</h1>
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" /></div>
          <div><label className="text-xs text-gray-400">Rows</label>
            <select value={rows} onChange={e=>setRows(e.target.value)} className="w-full">
              <option value="8">8</option><option value="12">12</option><option value="16">16</option>
            </select>
          </div>
          <div><label className="text-xs text-gray-400">Risk</label>
            <select value={risk} onChange={e=>setRisk(e.target.value)} className="w-full">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </div>
        </div>
        <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Drop'}</button>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        {res && (
          <div className="bg-gray-900 rounded p-3 text-sm space-y-1">
            <div>Landed slot {res.slot} · path {res.path?.join('')}</div>
            <div>{res.payout>res.bet? <span className="text-casino-green">Won {res.payout?.toFixed(4)} (mult {res.multiplier}x)</span> : <span className="text-casino-red">Won {res.payout?.toFixed(4)} (mult {res.multiplier}x)</span>}</div>
          </div>
        )}
      </div>
    </div>
  );
}
