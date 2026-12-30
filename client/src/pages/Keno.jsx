import React, { useState } from 'react';
import { useAuth } from '../App.jsx';
import { Games } from '../api.js';

export default function Keno(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10');
  const [picks,setPicks]=useState([]);
  const [res,setRes]=useState(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  const toggle=(n)=>{ if(res) return; setPicks(p=> p.includes(n)? p.filter(x=>x!==n) : (p.length<10? [...p,n]:p)); };
  const play = async () => {
    if(picks.length===0){ setErr('pick 1-10 numbers'); return; }
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('keno',{coin:selectedCoin,bet:Number(bet),picks});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  const reset=()=>{ setRes(null); setPicks([]); };
  const drawn=new Set(res?.drawn||[]);
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">🎯 Keno</h1>
      <div className="card p-4 space-y-3">
        <div className="flex gap-3 items-center">
          <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-24" disabled={!!res} /></div>
          <div className="text-sm text-gray-400">Picks: {picks.length}/10</div>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({length:40}).map((_,i)=>{
            const n=i+1;
            let cls='bg-gray-800 hover:bg-gray-700';
            if(res){
              if(drawn.has(n) && picks.includes(n)) cls='bg-casino-green';
              else if(drawn.has(n)) cls='bg-gray-600';
              else if(picks.includes(n)) cls='bg-casino-red';
            } else if(picks.includes(n)) cls='bg-casino-accent text-black';
            return <button key={n} onClick={()=>toggle(n)} className={`${cls} py-1 rounded text-xs`}>{n}</button>;
          })}
        </div>
        {!res ? (
          <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Draw'}</button>
        ) : (
          <div className="space-y-2">
            <div className="bg-gray-900 rounded p-3 text-sm">
              Matches: {res.matches} · mult {res.multiplier}x · {res.payout>0? <span className="text-casino-green">Won {res.payout?.toFixed(4)}</span>:<span className="text-casino-red">Lost</span>}
            </div>
            <button onClick={reset} className="w-full bg-gray-700 py-2 rounded">Play again</button>
          </div>
        )}
        {err && <div className="text-red-400 text-sm">{err}</div>}
      </div>
    </div>
  );
}
