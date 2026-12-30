const express = require('express');
const { db } = require('../db');
const { authMiddleware } = require('../auth');
const { roll, floats, crashPoint } = require('../fair');
const { getActiveSeed } = require('./seeds');
const C = require('../games/common');

const router = express.Router();
router.use(authMiddleware);

// bet history
router.get('/history', (req, res) => {
  const rows = db.prepare('SELECT * FROM bets WHERE user_id=? ORDER BY id DESC LIMIT 100').all(req.user.userId);
  res.json({ bets: rows });
});

function seedInfo(s) { return { serverSeedHash: s.server_seed_hash, clientSeed: s.client_seed, nonce: s.nonce }; }

// CRASH
router.post('/crash', (req, res) => {
  try {
    const { coin, bet, target } = req.body;
    const t = Math.max(1.01, Math.min(10000, Number(target) || 2));
    const { seed, nonce, newBal: afterBet } = C.startBet(req.user.userId, 'crash', coin, bet);
    const cp = crashPoint(seed.server_seed, seed.client_seed, nonce);
    const win = cp >= t ? Number(bet) * t : 0;
    const profit = win - Number(bet);
    const bal = C.finishBet(req.user.userId, 'crash', coin, Number(bet), win, profit, JSON.stringify({crash:cp,target:t}), seed, nonce);
    res.json({ crash: cp, target: t, win, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// DICE
router.post('/dice', (req, res) => {
  try {
    const { coin, bet, chance, over } = req.body;
    const ch = Math.max(1, Math.min(98, Number(chance) || 50));
    const { seed, nonce } = C.startBet(req.user.userId, 'dice', coin, bet);
    const r = roll(seed.server_seed, seed.client_seed, nonce) * 100;
    const isOver = !!over;
    const win = isOver ? r > (100 - ch) : r < ch;
    const mult = 99 / ch;
    const payout = win ? Number(bet) * mult : 0;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'dice', coin, Number(bet), payout, profit, JSON.stringify({roll: r, chance: ch, over: isOver}), seed, nonce);
    res.json({ roll: r, chance: ch, over: isOver, win, multiplier: mult, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// LIMBO
router.post('/limbo', (req, res) => {
  try {
    const { coin, bet, target } = req.body;
    const t = Math.max(1.01, Math.min(10000, Number(target) || 2));
    const { seed, nonce } = C.startBet(req.user.userId, 'limbo', coin, bet);
    const f = roll(seed.server_seed, seed.client_seed, nonce);
    const mult = f > 0 ? 0.99 / f : 0.99;
    const rollMult = Math.max(1, Math.floor(mult * 100) / 100);
    const win = rollMult >= t;
    const payout = win ? Number(bet) * t : 0;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'limbo', coin, Number(bet), payout, profit, JSON.stringify({roll: rollMult, target: t}), seed, nonce);
    res.json({ roll: rollMult, target: t, win, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// MINES
router.post('/mines', (req, res) => {
  try {
    const { coin, bet, mines, picks } = req.body;
    const m = Math.max(1, Math.min(24, Number(mines) || 3));
    const pickArr = Array.isArray(picks) ? picks : [];
    const total = 25;
    const { seed, nonce } = C.startBet(req.user.userId, 'mines', coin, bet);
    const fs = floats(seed.server_seed, seed.client_seed, nonce, total);
    const arr = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(fs[total - 1 - i] * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const mineSet = new Set(arr.slice(0, m));
    const hit = pickArr.some(p => mineSet.has(Number(p)));
    let prob = 1;
    const safe = total - m;
    for (let i = 0; i < pickArr.length; i++) prob *= (safe - i) / (total - i);
    const mult = prob > 0 ? 0.99 / prob : 0;
    const payout = (!hit && pickArr.length > 0) ? Number(bet) * mult : 0;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'mines', coin, Number(bet), payout, profit, JSON.stringify({mines: [...mineSet], picks: pickArr, hit}), seed, nonce);
    res.json({ mines: [...mineSet], picks: pickArr, hit, multiplier: mult, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// PLINKO
const PLINKO_TABLES = {
  8: { low: [5.6,2.1,1.1,1,0.5,1,1.1,2.1,5.6], medium:[13,3,1.3,0.7,0.4,0.7,1.3,3,13], high:[29,4,1.5,0.3,0.2,0.3,1.5,4,29] },
  12:{ low:[10,3,1.6,1.2,1,0.8,0.7,0.8,1,1.2,1.6,3,10], medium:[33,11,4,2,1.1,0.6,0.3,0.6,1.1,2,4,11,33], high:[170,24,8.1,2,0.7,0.2,0.2,0.2,0.7,2,8.1,24,170] },
  16:{ low:[16,9,2,1.4,1.2,1.1,1,0.5,0.3,0.5,1,1.1,1.2,1.4,2,9,16], medium:[110,41,10,5,3,1.5,1,0.5,0.3,0.5,1,1.5,3,5,10,41,110], high:[1000,130,26,9,4,2,0.2,0.2,0.2,0.2,0.2,2,4,9,26,130,1000] }
};
router.post('/plinko', (req, res) => {
  try {
    const { coin, bet, rows, risk } = req.body;
    const r = [8,12,16].includes(Number(rows)) ? Number(rows) : 16;
    const riskLevel = ['low','medium','high'].includes(risk) ? risk : 'medium';
    const { seed, nonce } = C.startBet(req.user.userId, 'plinko', coin, bet);
    const path = [];
    let pos = 0;
    const f = floats(seed.server_seed, seed.client_seed, nonce, r);
    for (let i = 0; i < r; i++) {
      const dir = f[i] < 0.5 ? 0 : 1; // 0 left, 1 right
      path.push(dir);
      pos += dir;
    }
    const mult = PLINKO_TABLES[r][riskLevel][pos];
    const payout = Number(bet) * mult;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'plinko', coin, Number(bet), payout, profit, JSON.stringify({rows:r,risk:riskLevel,path,pos}), seed, nonce);
    res.json({ rows: r, risk: riskLevel, path, slot: pos, multiplier: mult, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// WHEEL
const WHEEL_SEGMENTS = [
  {mult:0, label:'0', color:'#333'},
  {mult:1.5, label:'1.5', color:'#1f6feb'},
  {mult:0, label:'0', color:'#333'},
  {mult:2, label:'2', color:'#238636'},
  {mult:0, label:'0', color:'#333'},
  {mult:3, label:'3', color:'#a371f7'},
  {mult:0, label:'0', color:'#333'},
  {mult:5, label:'5', color:'#f78166'},
  {mult:0, label:'0', color:'#333'},
  {mult:10, label:'10', color:'#d29922'},
];
router.post('/wheel', (req, res) => {
  try {
    const { coin, bet } = req.body;
    const { seed, nonce } = C.startBet(req.user.userId, 'wheel', coin, bet);
    const f = roll(seed.server_seed, seed.client_seed, nonce);
    const idx = Math.floor(f * WHEEL_SEGMENTS.length);
    const seg = WHEEL_SEGMENTS[idx];
    const payout = Number(bet) * seg.mult;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'wheel', coin, Number(bet), payout, profit, JSON.stringify({segment: idx, mult: seg.mult}), seed, nonce);
    res.json({ segment: idx, multiplier: seg.mult, label: seg.label, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
router.get('/wheel/segments', (req, res) => res.json({ segments: WHEEL_SEGMENTS }));

// KENO
router.post('/keno', (req, res) => {
  try {
    const { coin, bet, picks } = req.body;
    const pickArr = Array.isArray(picks) ? picks.map(Number) : [];
    if (pickArr.length < 1 || pickArr.length > 10) throw new Error('pick 1-10 numbers');
    const { seed, nonce } = C.startBet(req.user.userId, 'keno', coin, bet);
    const f = floats(seed.server_seed, seed.client_seed, nonce, 40);
    // draw 10 unique numbers 1..40
    const pool = Array.from({length:40},(_,i)=>i+1);
    for (let i = pool.length-1; i>0; i--) {
      const j = Math.floor(f[i % f.length] * (i+1));
      // use nth float
    }
    // redo draw with enough floats
    const fs2 = floats(seed.server_seed, seed.client_seed, nonce, 40);
    const arr = Array.from({length:40},(_,i)=>i+1);
    for (let i=39;i>0;i--){
      const j = Math.floor(fs2[39-i] * (i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    const drawn = arr.slice(0,10);
    const drawnSet = new Set(drawn);
    const matches = pickArr.filter(p => drawnSet.has(p)).length;
    // payout table by picks count and matches
    const KENO_TABLE = {
      1: [0,2.9],
      2: [0,0,8.5],
      3: [0,0,2,40],
      4: [0,0,1.5,6,80],
      5: [0,0,0.5,2,12,300],
      6: [0,0,0.5,1,4,30,600],
      7: [0,0,0.5,1,2,15,100,1000],
      8: [0,0,0.5,1,2,5,30,200,1500],
      9: [0,0,0.5,1,1.5,4,15,80,500,2000],
      10:[0,0,0,1,1.5,3,10,50,250,1000,5000],
    };
    const tbl = KENO_TABLE[pickArr.length] || KENO_TABLE[10];
    const mult = tbl[matches] || 0;
    const payout = Number(bet) * mult;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'keno', coin, Number(bet), payout, profit, JSON.stringify({picks:pickArr,drawn,matches}), seed, nonce);
    res.json({ picks: pickArr, drawn, matches, multiplier: mult, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// HILO
router.post('/hilo', (req, res) => {
  try {
    const { coin, bet, guess } = req.body;
    if (!['higher','lower'].includes(guess)) throw new Error('guess higher/lower');
    const { seed, nonce } = C.startBet(req.user.userId, 'hilo', coin, bet);
    const f1 = roll(seed.server_seed, seed.client_seed, nonce);
    const f2 = roll(seed.server_seed, seed.client_seed, nonce + 100);
    const c1 = Math.floor(f1 * 13) + 2; // 2..14
    const c2 = Math.floor(f2 * 13) + 2;
    const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
    const win = (guess === 'higher' && c2 > c1) || (guess === 'lower' && c2 < c1);
    const payout = win ? Number(bet) * 1.96 : 0;
    const profit = payout - Number(bet);
    const bal = C.finishBet(req.user.userId, 'hilo', coin, Number(bet), payout, profit, JSON.stringify({c1,c2,guess}), seed, nonce);
    res.json({ card1: ranks[c1-2], card2: ranks[c2-2], guess, win, payout, profit, balance: bal, ...seedInfo(seed) });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
