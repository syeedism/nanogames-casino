const express = require('express');
const { db } = require('../db');
const { authMiddleware } = require('../auth');
const { createSeedPair, sha256 } = require('../fair');

const router = express.Router();

function getActiveSeed(userId) {
  let s = db.prepare('SELECT * FROM seeds WHERE user_id=? AND active=1 ORDER BY id DESC LIMIT 1').get(userId);
  if (!s) {
    const p = createSeedPair(userId);
    const info = db.prepare('INSERT INTO seeds (user_id,server_seed,server_seed_hash,client_seed,nonce,active,created_at) VALUES (?,?,?,?,?,?,?)').run(userId, p.serverSeed, p.serverSeedHash, p.clientSeed, 0, 1, Date.now());
    s = db.prepare('SELECT * FROM seeds WHERE id=?').get(info.lastInsertRowid);
  }
  return s;
}

router.get('/', authMiddleware, (req, res) => {
  const s = getActiveSeed(req.user.userId);
  res.json({ serverSeedHash: s.server_seed_hash, clientSeed: s.client_seed, nonce: s.nonce });
});

router.post('/client', authMiddleware, (req, res) => {
  const { clientSeed } = req.body;
  const s = getActiveSeed(req.user.userId);
  if (!s) return res.status(400).json({ error: 'no active seed' });
  const newClient = (clientSeed && String(clientSeed).trim()) || s.client_seed;
  db.prepare('UPDATE seeds SET client_seed=? WHERE id=?').run(newClient, s.id);
  res.json({ clientSeed: newClient });
});

router.post('/rotate', authMiddleware, (req, res) => {
  const s = getActiveSeed(req.user.userId);
  if (s) db.prepare('UPDATE seeds SET active=0 WHERE id=?').run(s.id);
  const p = createSeedPair(req.user.userId);
  const info = db.prepare('INSERT INTO seeds (user_id,server_seed,server_seed_hash,client_seed,nonce,active,created_at) VALUES (?,?,?,?,?,?,?)').run(req.user.userId, p.serverSeed, p.serverSeedHash, p.clientSeed, 0, 1, Date.now());
  const ns = db.prepare('SELECT * FROM seeds WHERE id=?').get(info.lastInsertRowid);
  // reveal previous server seed
  res.json({ previousServerSeed: s ? s.server_seed : null, previousServerSeedHash: s ? s.server_seed_hash : null, newServerSeedHash: ns.server_seed_hash, clientSeed: ns.client_seed, nonce: ns.nonce });
});

router.get('/verify', authMiddleware, (req, res) => {
  // returns active seed info for verification tool (server seed hidden unless rotated)
  const s = getActiveSeed(req.user.userId);
  if (!s) return res.json({});
  res.json({ serverSeedHash: s.server_seed_hash, clientSeed: s.client_seed, nonce: s.nonce });
});

module.exports = { router, getActiveSeed };
