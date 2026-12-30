import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Mines(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10'); const [mines,setMines]=useState('3');
  const [picks,setPicks]=useState([]); const [res,setRes]=useState(null);
  const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const toggle = (i) => { if(res) return; setPicks(p=> p.includes(i)? p.filter(x=>x!==i) : [...p,i]); };
  const play = async () => {
    if(picks.length===0){ setErr('pick at least one tile'); return; }
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('mines',{coin:selectedCoin,bet:Number(bet),mines:Number(mines),picks});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  const reset = () => { setRes(null); setPicks([]); };
  const mineSet = new Set(res?.mines||[]);
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">💣 Mines</h1>
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" disabled={!!res} /></div>
          <div><label className="text-xs text-gray-400">Mines</label><input value={mines} onChange={e=>setMines(e.target.value)} className="w-full" disabled={!!res} /></div>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({length:25}).map((_,i)=>{
            let cls='bg-gray-800 hover:bg-gray-700';
            if(res){
              if(mineSet.has(i)) cls='bg-casino-red';
              else if(picks.includes(i)) cls='bg-casino-green';
            } else if(picks.includes(i)) cls='bg-casino-accent text-black';
            return <button key={i} onClick={()=>toggle(i)} className={`${cls} aspect-square rounded text-sm font-bold`}>{i+1}</button>;
          })}
        </div>
        {!res ? (
          <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':`Reveal (${picks.length} picks)`}</button>
        ) : (
          <div className="space-y-2">
            <div className="bg-gray-900 rounded p-3 text-sm">
              {res.hit ? <span className="text-casino-red">Hit a mine! Lost</span> : <span className="text-casino-green">Safe! Won {res.payout?.toFixed(4)} (mult {res.multiplier?.toFixed(4)}x)</span>}
            </div>
            <button onClick={reset} className="w-full bg-gray-700 py-2 rounded">Play again</button>
          </div>
        )}
        {err && <div className="text-red-400 text-sm">{err}</div>}
      </div>
    </div>
  );
}
