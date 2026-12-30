import React from 'react';
import { Link } from 'react-router-dom';

const GAMES = [
  {name:'Crash', path:'/crash', desc:'Rising multiplier, cash out before crash.', edge:'1%', icon:'🚀'},
  {name:'Classic Dice', path:'/dice', desc:'Roll under/over target.', edge:'1%', icon:'🎲'},
  {name:'Limbo', path:'/limbo', desc:'Hit target multiplier.', edge:'1%', icon:'⚡'},
  {name:'Mines', path:'/mines', desc:'Avoid mines, collect gems.', edge:'1%', icon:'💣'},
  {name:'Plinko', path:'/plinko', desc:'Drop ball for multipliers.', edge:'1%', icon:'🟡'},
  {name:'Wheel', path:'/wheel', desc:'Spin the wheel.', edge:'~', icon:'🎡'},
  {name:'Keno', path:'/keno', desc:'Pick numbers, match draws.', edge:'~', icon:'🎯'},
  {name:'Hilo', path:'/hilo', desc:'Higher or lower next card.', edge:'~', icon:'🃏'},
];

export default function Lobby(){
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">NG Originals</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {GAMES.map(g=>(
          <Link key={g.path} to={g.path} className="card p-4 hover:border-casino-accent transition">
            <div className="text-3xl mb-2">{g.icon}</div>
            <div className="font-semibold">{g.name}</div>
            <div className="text-xs text-gray-400 mt-1">{g.desc}</div>
            <div className="text-xs text-casino-gold mt-2">House edge {g.edge}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
