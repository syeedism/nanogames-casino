const express = require('express');
const { register, login } = require('../auth');

const router = express.Router();
router.post('/register', (req, res) => {
  try {
    const { username, password } = req.body;
    const r = register(username, password);
    res.json(r);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    const r = login(username, password);
    res.json(r);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
module.exports = router;
