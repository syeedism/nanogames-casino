const express = require('express');
const { db } = require('../db');
const { optionalAuth } = require('../auth');

const router = express.Router();
router.get('/history', optionalAuth, (req, res) => {
  const rows = db.prepare('SELECT username, message, created_at FROM chat_messages ORDER BY id DESC LIMIT 50').all();
  res.json({ messages: rows.reverse() });
});
router.post('/send', optionalAuth, (req, res) => {
  const { message } = req.body;
  if (!message || !String(message).trim()) return res.status(400).json({ error: 'empty' });
  const username = req.user ? req.user.username : 'anon';
  db.prepare('INSERT INTO chat_messages (user_id, username, message, created_at) VALUES (?,?,?,?)').run(req.user ? req.user.userId : null, username, String(message).slice(0,500), Date.now());
  res.json({ ok: true });
});
module.exports = router;
