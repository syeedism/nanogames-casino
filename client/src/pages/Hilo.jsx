import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Hilo(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10'); const [guess,setGuess]=useState('higher');
  const [res,setRes]=useState(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const play = async () => {
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('hilo',{coin:selectedCoin,bet:Number(bet),guess});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">🃏 Hilo</h1>
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" /></div>
          <div><label className="text-xs text-gray-400">Guess</label>
            <select value={guess} onChange={e=>setGuess(e.target.value)} className="w-full">
              <option value="higher">Higher</option><option value="lower">Lower</option>
            </select>
          </div>
        </div>
        <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Draw'}</button>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        {res && (
          <div className="bg-gray-900 rounded p-3 text-sm">
            Card1: {res.card1} → Card2: {res.card2} · {res.win? <span className="text-casino-green">Won {res.payout?.toFixed(4)}</span>:<span className="text-casino-red">Lost</span>}
          </div>
        )}
      </div>
    </div>
  );
}
