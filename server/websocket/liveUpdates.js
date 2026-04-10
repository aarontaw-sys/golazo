const sportsApi = require('../services/sportsApi');
const argentineDetector = require('../services/argentineDetector');
const youtubeSearch = require('../services/youtubeSearch');

let io = null;
let pollingInterval = null;

function init(socketIo) {
  io = socketIo;

  io.on('connection', (socket) => {
    console.log(`[WS] Client connected: ${socket.id}`);

    socket.on('subscribe-match', (matchId) => {
      socket.join(`match:${matchId}`);
    });

    socket.on('unsubscribe-match', (matchId) => {
      socket.leave(`match:${matchId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[WS] Client disconnected: ${socket.id}`);
    });
  });

  // Start polling
  startPolling();
  console.log('[WS] Live updates initialized');
}

function startPolling() {
  if (pollingInterval) clearInterval(pollingInterval);

  // Poll every 60 seconds
  pollingInterval = setInterval(async () => {
    await pollLiveMatches();
  }, 60000);

  // Initial poll
  setTimeout(pollLiveMatches, 2000);
}

async function pollLiveMatches() {
  try {
    const liveFixtures = await sportsApi.getLiveFixtures();

    // Emit general matches update
    io.emit('matches-update', liveFixtures);

    // Scan for Argentine goals
    await argentineDetector.scanLiveMatches(async (goalData) => {
      console.log(`[WS] 🇦🇷 Argentine goal detected: ${goalData.player_name}`);

      // Emit to all clients
      io.emit('argentine-goal', goalData);
      io.emit('goal-event', goalData);

      // Emit to match room
      if (goalData.match_id) {
        io.to(`match:${goalData.match_id}`).emit('goal-event', goalData);
      }

      // Search for video asynchronously
      youtubeSearch.searchAndSaveVideo(goalData).then((videoUrl) => {
        if (videoUrl) {
          goalData.video_url = videoUrl;
          io.emit('argentine-goal-video', { goalId: goalData.id, videoUrl });
        }
      });
    });

    // Emit updates to specific match rooms
    for (const fixture of liveFixtures) {
      io.to(`match:${fixture.fixture.id}`).emit('match-update', fixture);
    }
  } catch (err) {
    console.error('[WS] Poll error:', err.message);
  }
}

// Process YouTube search queue every 5 minutes
function startVideoSearchQueue() {
  setInterval(() => {
    youtubeSearch.processVideoSearchQueue();
  }, 300000);
}

module.exports = { init, startVideoSearchQueue };
