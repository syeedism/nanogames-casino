const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, ensureWallets, getUserByUsername, getUserById } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production-secret';
const JWT_EXPIRES = '30d';

function register(username, password) {
  if (!username || !password) throw new Error('username and password required');
  if (username.length < 3) throw new Error('username too short');
  if (password.length < 4) throw new Error('password too short');
  if (getUserByUsername(username)) throw new Error('username taken');
  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?,?,?)').run(username, hash, Date.now());
  ensureWallets(info.lastInsertRowid);
  return issueToken(info.lastInsertRowid, username);
}
function login(username, password) {
  const u = getUserByUsername(username);
  if (!u) throw new Error('invalid credentials');
  if (!bcrypt.compareSync(password, u.password_hash)) throw new Error('invalid credentials');
  return issueToken(u.id, u.username);
}
function issueToken(userId, username) {
  const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  return { token, user: { id: userId, username } };
}
function authMiddleware(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token' });
  }
}
function optionalAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (token) {
    try { req.user = jwt.verify(token, JWT_SECRET); } catch(e) { req.user = null; }
  } else req.user = null;
  next();
}

module.exports = { register, login, authMiddleware, optionalAuth };
