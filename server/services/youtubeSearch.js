const axios = require('axios');
const db = require('../db/queries');

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/search';

function isConfigured() {
  return YOUTUBE_API_KEY && YOUTUBE_API_KEY !== 'COLE_AQUI';
}

async function searchGoalVideo(playerName, teamName, opponentName) {
  if (!isConfigured()) return null;

  const queries = [
    `${playerName} goal ${teamName} vs ${opponentName}`,
    `${playerName} gol ${teamName} hoy`,
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const query of queries) {
    try {
      const response = await axios.get(YOUTUBE_API_URL, {
        params: {
          key: YOUTUBE_API_KEY,
          q: query,
          part: 'snippet',
          type: 'video',
          order: 'date',
          publishedAfter: today.toISOString(),
          maxResults: 5,
        },
        timeout: 10000,
      });

      const items = response.data.items || [];

      // Find first relevant result
      for (const item of items) {
        const title = (item.snippet.title || '').toLowerCase();
        const playerLower = playerName.toLowerCase();
        const teamLower = teamName.toLowerCase();

        // Check relevance: title should contain player name or team name
        const lastName = playerLower.split(' ').pop();
        if (title.includes(lastName) || title.includes(teamLower)) {
          return `https://www.youtube.com/watch?v=${item.id.videoId}`;
        }
      }
    } catch (err) {
      console.error(`[YouTube] Search error for "${query}":`, err.message);
    }
  }

  return null;
}

async function searchAndSaveVideo(goalData) {
  if (!isConfigured()) return;

  const videoUrl = await searchGoalVideo(
    goalData.player_name,
    goalData.team_name,
    goalData.opponent_name
  );

  if (videoUrl && goalData.id) {
    await db.updateGoalVideo(goalData.id, videoUrl).catch(() => {});
    console.log(`[YouTube] Found video for ${goalData.player_name}: ${videoUrl}`);
    return videoUrl;
  }

  // Queue for retry if no video found
  if (goalData.id) {
    const searchQuery = `${goalData.player_name} goal ${goalData.team_name} vs ${goalData.opponent_name}`;
    await db.addVideoSearchJob(goalData.id, searchQuery).catch(() => {});
    console.log(`[YouTube] Queued retry search for ${goalData.player_name}`);
  }

  return null;
}

async function processVideoSearchQueue() {
  if (!isConfigured()) return;

  try {
    const pendingJobs = await db.getPendingVideoSearches();

    for (const job of pendingJobs) {
      const videoUrl = await searchGoalVideo(
        job.player_name,
        job.team_name,
        job.opponent_name
      );

      if (videoUrl) {
        await db.updateGoalVideo(job.goal_id, videoUrl);
        await db.updateVideoSearchAttempt(job.id, true, 0);
        console.log(`[YouTube] Retry found video for ${job.player_name}: ${videoUrl}`);
      } else {
        await db.updateVideoSearchAttempt(job.id, false, 5);
      }
    }
  } catch (err) {
    console.error('[YouTube] Queue processing error:', err.message);
  }
}

module.exports = {
  isConfigured,
  searchGoalVideo,
  searchAndSaveVideo,
  processVideoSearchQueue,
};
