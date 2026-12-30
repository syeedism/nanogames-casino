const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const walletRoutes = require('./routes/wallet');
const seedsRoutes = require('./routes/seeds').router;
const gamesRoutes = require('./routes/games');
const chatRoutes = require('./routes/chat');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// API
app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/seeds', seedsRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/chat', chatRoutes);

// health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// socket chat
io.on('connection', (socket) => {
  socket.on('chat:send', (data) => {
    io.emit('chat:message', data);
  });
});

// serve client build
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
const fs = require('fs');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return res.status(404).end();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('Server listening on', PORT);
});
