const crypto = require('crypto');

function randomHex(bytes = 32) { return crypto.randomBytes(bytes).toString('hex'); }
function sha256(s) { return crypto.createHash('sha256').update(s).digest('hex'); }

// float in [0,1) from server/client/nonce
function roll(serverSeed, clientSeed, nonce) {
  const hmac = crypto.createHmac('sha256', serverSeed);
  hmac.update(`${clientSeed}:${nonce}`);
  const hex = hmac.digest('hex');
  // use first 8 hex chars (32 bits)
  const int = parseInt(hex.slice(0, 8), 16);
  return int / 0x100000000;
}

function floats(serverSeed, clientSeed, nonce, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(roll(serverSeed, clientSeed, nonce + i));
  return out;
}

function crashPoint(serverSeed, clientSeed, nonce, houseEdge = 0.01) {
  const r = roll(serverSeed, clientSeed, nonce);
  // avoid division by zero
  if (r >= 1 - 1e-12) return 1.0;
  const raw = (1 - houseEdge) / (1 - r);
  const cp = Math.floor(raw * 100) / 100;
  return Math.max(1.0, cp);
}

function createSeedPair(userId) {
  const serverSeed = randomHex(32);
  const serverSeedHash = sha256(serverSeed);
  const clientSeed = randomHex(16);
  return { serverSeed, serverSeedHash, clientSeed };
}

module.exports = { randomHex, sha256, roll, floats, crashPoint, createSeedPair };
