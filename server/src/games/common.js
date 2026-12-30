const { db } = require('../db');
const { getActiveSeed } = require('../routes/seeds');

function getBalance(userId, coin) {
  const w = db.prepare('SELECT balance FROM wallets WHERE user_id=? AND coin=?').get(userId, coin);
  return w ? w.balance : 0;
}
function setBalance(userId, coin, bal) {
  db.prepare('INSERT INTO wallets (user_id,coin,balance) VALUES (?,?,?) ON CONFLICT(user_id,coin) DO UPDATE SET balance=excluded.balance').run(userId, coin, bal);
}
function recordTx(userId, coin, type, amount, balanceAfter, note) {
  db.prepare('INSERT INTO transactions (user_id,coin,type,amount,balance_after,note,created_at) VALUES (?,?,?,?,?,?,?)').run(userId, coin, type, amount, balanceAfter, note, Date.now());
}
function recordBet(userId, game, coin, bet, payout, profit, result, serverSeedHash, clientSeed, nonce) {
  db.prepare('INSERT INTO bets (user_id,game,coin,bet,payout,profit,result,server_seed_hash,client_seed,nonce,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(userId, game, coin, bet, payout, profit, result, serverSeedHash, clientSeed, nonce, Date.now());
}

function startBet(userId, game, coin, betAmount) {
  const bet = Number(betAmount);
  if (!isFinite(bet) || bet <= 0) throw new Error('invalid bet');
  const bal = getBalance(userId, coin);
  if (bal < bet) throw new Error('insufficient balance');
  const newBal = bal - bet;
  setBalance(userId, coin, newBal);
  recordTx(userId, coin, 'bet', -bet, newBal, game);
  const seed = getActiveSeed(userId);
  if (!seed) throw new Error('no seed');
  const nonce = seed.nonce;
  return { seed, nonce, newBal };
}

function finishBet(userId, game, coin, bet, payout, profit, result, seed, nonce) {
  const bal = getBalance(userId, coin);
  const newBal = bal + payout;
  setBalance(userId, coin, newBal);
  if (payout > 0) recordTx(userId, coin, 'win', payout, newBal, game);
  recordBet(userId, game, coin, bet, payout, profit, result, seed.server_seed_hash, seed.client_seed, nonce);
  db.prepare('UPDATE seeds SET nonce=? WHERE id=?').run(nonce + 1, seed.id);
  return newBal;
}

module.exports = { getBalance, setBalance, recordTx, recordBet, startBet, finishBet };
