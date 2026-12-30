import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../App.jsx';
import { Chat } from '../api.js';
import { io } from 'socket.io-client';

export default function ChatPanel(){
  const { user } = useAuth();
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const bottom = useRef(null);
  useEffect(()=>{
    Chat.history().then(d=>setMsgs(d.messages||[])).catch(()=>{});
    const s = io();
    s.on('chat:message', (m)=> setMsgs(prev=>[...prev,m].slice(-100)));
    return ()=>s.disconnect();
  },[]);
  useEffect(()=>{ bottom.current?.scrollIntoView({behavior:'smooth'}); },[msgs]);
  const send = async (e) => {
    e.preventDefault();
    if(!text.trim()) return;
    const m = { username: user.username, message: text, created_at: Date.now() };
    await Chat.send(text).catch(()=>{});
    // emit via socket for live
    const s = io(); s.emit('chat:send', m); s.disconnect();
    setText('');
  };
  return (
    <aside className="w-72 bg-casino-card border-l border-gray-800 flex flex-col">
      <div className="p-3 border-b border-gray-800 font-semibold text-sm">Live Chat</div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2 text-sm">
        {msgs.map((m,i)=>(
          <div key={i} className="bg-gray-900 rounded p-2">
            <span className="text-casino-accent font-semibold">{m.username}</span>
            <span className="text-gray-300 ml-2">{m.message}</span>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="p-2 border-t border-gray-800 flex gap-1">
        <input value={text} onChange={e=>setText(e.target.value)} className="flex-1 text-xs" placeholder="Message..." />
        <button className="bg-casino-accent text-black px-2 rounded text-xs">Send</button>
      </form>
    </aside>
  );
}
