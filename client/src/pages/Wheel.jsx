import React, { useState, useEffect } from 'react';
import { useAuth } from '../App.jsx';
import { Games, api } from '../api.js';

export default function Wheel(){
  const { selectedCoin, refreshWallet } = useAuth();
  const [bet,setBet]=useState('10');
  const [segs,setSegs]=useState([]);
  const [res,setRes]=useState(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
  useEffect(()=>{ api('/api/games/wheel/segments').then(d=>setSegs(d.segments||[])).catch(()=>{}); },[]);
  const play = async () => {
    setLoading(true); setErr('');
    try {
      const r = await Games.bet('wheel',{coin:selectedCoin,bet:Number(bet)});
      setRes(r); await refreshWallet();
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">🎡 Wheel</h1>
      <div className="card p-4 space-y-3">
        <div><label className="text-xs text-gray-400">Bet</label><input value={bet} onChange={e=>setBet(e.target.value)} className="w-full" /></div>
        <div className="flex flex-wrap gap-2">
          {segs.map((s,i)=><div key={i} className="px-2 py-1 rounded text-xs" style={{background:s.color}}>{s.label}x</div>)}
        </div>
        <button onClick={play} disabled={loading} className="w-full bg-casino-accent text-black py-2 rounded font-semibold">{loading?'...':'Spin'}</button>
        {err && <div className="text-red-400 text-sm">{err}</div>}
        {res && (
          <div className="bg-gray-900 rounded p-3 text-sm">
            Segment {res.segment} · {res.label}x · {res.payout>0? <span className="text-casino-green">Won {res.payout?.toFixed(4)}</span>:<span className="text-casino-red">Lost</span>}
          </div>
        )}
      </div>
    </div>
  );
}
