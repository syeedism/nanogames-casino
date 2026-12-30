import React, { useState, useEffect } from 'react';
import { useAuth } from '../App.jsx';
import { Seeds, api } from '../api.js';

export default function Fair(){
  const [info,setInfo]=useState(null); const [clientSeed,setClientSeed]=useState('');
  const [rotated,setRotated]=useState(null); const [msg,setMsg]=useState('');
  const load = async () => { try { const d = await Seeds.get(); setInfo(d); setClientSeed(d.clientSeed); }catch(e){setMsg(e.message);} };
  useEffect(()=>{ load(); },[]);
  const saveClient = async () => { try { await Seeds.client(clientSeed); setMsg('client seed updated'); load(); }catch(e){setMsg(e.message);} };
  const rotate = async () => { try { const r = await Seeds.rotate(); setRotated(r); setMsg('rotated'); load(); }catch(e){setMsg(e.message);} };
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">🔐 Provably Fair</h1>
      <div className="card p-4 space-y-3">
        {info && (
          <div className="text-sm space-y-1">
            <div>Server seed hash: <span className="font-mono text-xs break-all">{info.serverSeedHash}</span></div>
            <div>Client seed: <input value={clientSeed} onChange={e=>setClientSeed(e.target.value)} className="ml-2" /></div>
            <div>Nonce: {info.nonce}</div>
            <button onClick={saveClient} className="bg-gray-700 px-3 py-1 rounded text-xs">Update client seed</button>
          </div>
        )}
        <button onClick={rotate} className="bg-casino-accent text-black px-3 py-1 rounded text-sm font-semibold">Rotate seeds (reveal previous)</button>
        {rotated && (
          <div className="bg-gray-900 rounded p-3 text-xs space-y-1">
            <div>Previous server seed: <span className="font-mono break-all">{rotated.previousServerSeed}</span></div>
            <div>Previous hash: <span className="font-mono break-all">{rotated.previousServerSeedHash}</span></div>
            <div>New hash: <span className="font-mono break-all">{rotated.newServerSeedHash}</span></div>
          </div>
        )}
        {msg && <div className="text-sm text-gray-300">{msg}</div>}
        <div className="text-xs text-gray-500">Each bet uses HMAC-SHA256(serverSeed, clientSeed:nonce). Verify results with the formula.</div>
      </div>
    </div>
  );
}
