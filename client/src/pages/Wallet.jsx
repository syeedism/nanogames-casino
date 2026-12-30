import React, { useState, useEffect } from 'react';
import { useAuth } from '../App.jsx';
import { Wallet, COINS } from '../api.js';

export default function WalletPage(){
  const { balances, refreshWallet, selectedCoin } = useAuth();
  const [txs,setTxs]=useState([]);
  const [coin,setCoin]=useState(selectedCoin);
  const [amt,setAmt]=useState(''); const [addr,setAddr]=useState(''); const [msg,setMsg]=useState('');
  useEffect(()=>{ Wallet.tx().then(d=>setTxs(d.transactions||[])).catch(()=>{}); },[]);
  const dep=async()=>{ try { await Wallet.deposit(coin,Number(amt)); setMsg('Deposited (demo)'); await refreshWallet(); const d=await Wallet.tx(); setTxs(d.transactions||[]);}catch(e){setMsg(e.message);} };
  const wd=async()=>{ try { await Wallet.withdraw(coin,Number(amt),addr); setMsg('Withdrawn (demo)'); await refreshWallet(); const d=await Wallet.tx(); setTxs(d.transactions||[]);}catch(e){setMsg(e.message);} };
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">💰 Wallet</h1>
      <div className="card p-4 space-y-3 mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {COINS.map(c=>(
            <div key={c} className="bg-gray-900 rounded p-2 text-xs">
              <div className="text-gray-400">{c}</div>
              <div className="font-mono text-casino-gold">{(balances[c]||0).toFixed(6)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card p-4 space-y-3 mb-4">
        <div className="grid grid-cols-3 gap-3">
          <select value={coin} onChange={e=>setCoin(e.target.value)}>{COINS.map(c=><option key={c}>{c}</option>)}</select>
          <input value={amt} onChange={e=>setAmt(e.target.value)} placeholder="Amount" />
          <input value={addr} onChange={e=>setAddr(e.target.value)} placeholder="Address (withdraw)" />
        </div>
        <div className="flex gap-2">
          <button onClick={dep} className="flex-1 bg-casino-green text-black py-2 rounded font-semibold">Demo Deposit</button>
          <button onClick={wd} className="flex-1 bg-casino-red text-white py-2 rounded font-semibold">Withdraw</button>
        </div>
        {msg && <div className="text-sm text-gray-300">{msg}</div>}
        <div className="text-xs text-gray-500">Demo deposits credit play balance. Real crypto deposits would use generated addresses.</div>
      </div>
      <div className="card p-4">
        <h2 className="font-semibold mb-2">Transactions</h2>
        <div className="space-y-1 max-h-64 overflow-y-auto text-xs">
          {txs.map(t=>(
            <div key={t.id} className="flex justify-between border-b border-gray-800 py-1">
              <span>{t.type} {t.coin}</span>
              <span className={t.amount>=0?'text-casino-green':'text-casino-red'}>{t.amount}</span>
              <span className="text-gray-500">{new Date(t.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
