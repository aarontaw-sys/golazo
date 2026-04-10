require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const path = require('path');

const matchesRouter = require('./routes/matches');
const argentineGoalsRouter = require('./routes/argentine-goals');
const youtubeRouter = require('./routes/youtube');
const liveUpdates = require('./websocket/liveUpdates');
const db = require('./db/queries');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/matches', matchesRouter);
app.use('/api/argentine-goals', argentineGoalsRouter);
app.use('/api/youtube', youtubeRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDist, 'index.html'));
  }
});

const PORT = process.env.PORT || 3001;

async function start() {
  // Initialize database
  await db.initDB().catch((err) => {
    console.warn('[Server] DB init warning:', err.message);
    console.warn('[Server] Continuing without database - some features may not work');
  });

  // Initialize WebSocket live updates
  liveUpdates.init(io);
  liveUpdates.startVideoSearchQueue();

  server.listen(PORT, () => {
    console.log(`[Server] GOLAZO running on port ${PORT}`);
    console.log(`[Server] API: http://localhost:${PORT}/api`);
    console.log(`[Server] Health: http://localhost:${PORT}/api/health`);
  });
}

start();
