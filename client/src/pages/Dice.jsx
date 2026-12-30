import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Dice(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10'); const [chance,setChance]=useState('50'); const [over,setOver]=useState(false);
  const [res,setRes]=useState(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const play = async () => {
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('dice',{coin:selectedCoin,bet:Number(bet),chance:Number(chance),over});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">🎲 Classic Dice</h1>
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" /></div>
          <div><label className="text-xs text-gray-400">Chance %</label><input value={chance} onChange={e=>setChance(e.target.value)} className="w-full" /></div>
          <div><label className="text-xs text-gray-400">Mode</label>
            <select value={over?'over':'under'} onChange={e=>setOver(e.target.value==='over')} className="w-full">
              <option value="under">Roll Under</option><option value="over">Roll Over</option>
            </select>
          </div>
        </div>
        <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Roll'}</button>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        {res && (
          <div className="bg-gray-900 rounded p-3 text-sm space-y-1">
            <div>Roll: <b>{res.roll?.toFixed(2)}</b> (chance {res.chance}%)</div>
            <div>{res.win ? <span className="text-casino-green">Won {res.payout?.toFixed(4)}</span> : <span className="text-casino-red">Lost</span>} · mult {res.multiplier?.toFixed(4)}x</div>
          </div>
        )}
      </div>
    </div>
  );
}
