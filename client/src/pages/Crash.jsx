import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Crash(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10'); const [target,setTarget]=useState('2'); const [res,setRes]=useState(null); const [err,setErr]=useState('');
  const [loading,setLoading]=useState(false);
  const play = async () => {
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('crash',{coin:selectedCoin,bet:Number(bet),target:Number(target)});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">🚀 Crash</h1>
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" /></div>
          <div><label className="text-xs text-gray-400">Cashout at (x)</label><input value={target} onChange={e=>setTarget(e.target.value)} className="w-full" /></div>
        </div>
        <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Bet'}</button>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        {res && (
          <div className="bg-gray-900 rounded p-3 text-sm space-y-1">
            <div>Crashed at: <b className="text-casino-red">{res.crash}x</b></div>
            <div>Target: {res.target}x</div>
            <div>{res.win>0 ? <span className="text-casino-green">Won {res.win.toFixed(4)} ({res.profit.toFixed(4)})</span> : <span className="text-casino-red">Lost {Math.abs(res.profit).toFixed(4)}</span>}</div>
            <div className="text-xs text-gray-500">nonce {res.nonce} · {res.serverSeedHash?.slice(0,12)}...</div>
          </div>
        )}
      </div>
    </div>
  );
}
