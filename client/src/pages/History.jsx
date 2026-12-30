import React, { useState, useEffect } from 'react';
import { Games } from '../api.js';

export default function History(){
  const [bets,setBets]=useState([]);
  useEffect(()=>{ Games.history().then(d=>setBets(d.bets||[])).catch(()=>{}); },[]);
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">📜 Bet History</h1>
      <div className="card p-4">
        <div className="space-y-1 text-xs max-h-96 overflow-y-auto">
          {bets.map(b=>(
            <div key={b.id} className="flex justify-between border-b border-gray-800 py-1">
              <span>{b.game}</span>
              <span>bet {b.bet} {b.coin}</span>
              <span className={b.profit>=0?'text-casino-green':'text-casino-red'}>{b.profit>=0?'+':''}{b.profit?.toFixed(4)}</span>
              <span className="text-gray-500">{new Date(b.created_at).toLocaleString()}</span>
            </div>
          ))}
          {bets.length===0 && <div className="text-gray-500">No bets yet.</div>}
        </div>
      </div>
    </div>
  );
}
