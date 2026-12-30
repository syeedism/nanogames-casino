const express = require('express');
const { db, COINS } = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT coin, balance FROM wallets WHERE user_id=?').all(req.user.userId);
  const map = {};
  for (const c of COINS) map[c] = 0;
  for (const r of rows) map[r.coin] = r.balance;
  res.json({ coins: COINS, balances: map });
});

router.get('/transactions', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM transactions WHERE user_id=? ORDER BY id DESC LIMIT 100').all(req.user.userId);
  res.json({ transactions: rows });
});

// mock deposit: credits play money for demo
router.post('/deposit', authMiddleware, (req, res) => {
  const { coin, amount } = req.body;
  const amt = Number(amount);
  if (!COINS.includes(coin) || !isFinite(amt) || amt <= 0) return res.status(400).json({ error: 'invalid' });
  if (coin === 'CUB') return res.status(400).json({ error: 'CUB is play money, already granted' });
  const w = db.prepare('SELECT balance FROM wallets WHERE user_id=? AND coin=?').get(req.user.userId, coin);
  const newBal = (w?.balance || 0) + amt;
  db.prepare('INSERT INTO wallets (user_id,coin,balance) VALUES (?,?,?) ON CONFLICT(user_id,coin) DO UPDATE SET balance=excluded.balance').run(req.user.userId, coin, newBal);
  db.prepare('INSERT INTO transactions (user_id,coin,type,amount,balance_after,note,created_at) VALUES (?,?,?,?,?,?,?)').run(req.user.userId, coin, 'deposit', amt, newBal, 'demo deposit', Date.now());
  res.json({ balance: newBal });
});

router.post('/withdraw', authMiddleware, (req, res) => {
  const { coin, amount, address } = req.body;
  const amt = Number(amount);
  if (!COINS.includes(coin) || !isFinite(amt) || amt <= 0) return res.status(400).json({ error: 'invalid' });
  const w = db.prepare('SELECT balance FROM wallets WHERE user_id=? AND coin=?').get(req.user.userId, coin);
  if (!w || w.balance < amt) return res.status(400).json({ error: 'insufficient balance' });
  const newBal = w.balance - amt;
  db.prepare('UPDATE wallets SET balance=? WHERE user_id=? AND coin=?').run(newBal, req.user.userId, coin);
  db.prepare('INSERT INTO transactions (user_id,coin,type,amount,balance_after,note,created_at) VALUES (?,?,?,?,?,?,?)').run(req.user.userId, coin, 'withdraw', -amt, newBal, `to ${address || 'external'}`, Date.now());
  res.json({ balance: newBal });
});

router.post('/transfer', authMiddleware, (req, res) => {
  // internal transfer between coins not implemented; placeholder
  res.status(501).json({ error: 'not implemented' });
});

module.exports = router;
