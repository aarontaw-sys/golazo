const express = require('express');
const router = express.Router();
const youtubeSearch = require('../services/youtubeSearch');

// GET /api/youtube/search?player=X&team=Y&opponent=Z
router.get('/search', async (req, res) => {
  try {
    if (!youtubeSearch.isConfigured()) {
      return res.json({ configured: false, video_url: null });
    }

    const { player, team, opponent } = req.query;
    if (!player || !team) {
      return res.status(400).json({ error: 'player and team are required' });
    }

    const videoUrl = await youtubeSearch.searchGoalVideo(player, team, opponent || '');
    res.json({ configured: true, video_url: videoUrl });
  } catch (err) {
    console.error('[Route] /youtube/search error:', err.message);
    res.status(500).json({ error: 'Failed to search videos' });
  }
});

module.exports = router;
