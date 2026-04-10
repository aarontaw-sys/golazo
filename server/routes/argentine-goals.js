const express = require('express');
const router = express.Router();
const db = require('../db/queries');

// GET /api/argentine-goals
router.get('/', async (req, res) => {
  try {
    const goals = await db.getArgentineGoalsToday();
    res.json({ goals });
  } catch (err) {
    console.error('[Route] /argentine-goals error:', err.message);
    res.status(500).json({ error: 'Failed to fetch argentine goals' });
  }
});

// GET /api/argentine-goals/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await db.getArgentineGoalsTodayStats();
    res.json({
      total_goals: parseInt(stats.total_goals) || 0,
      countries: parseInt(stats.countries) || 0,
      leagues: parseInt(stats.leagues) || 0,
    });
  } catch (err) {
    console.error('[Route] /argentine-goals/stats error:', err.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/argentine-goals/ranking
router.get('/ranking', async (req, res) => {
  try {
    const ranking = await db.getArgentineRankingWeekly();
    res.json({ ranking });
  } catch (err) {
    console.error('[Route] /argentine-goals/ranking error:', err.message);
    res.status(500).json({ error: 'Failed to fetch ranking' });
  }
});

// GET /api/argentine-goals/countries
router.get('/countries', async (req, res) => {
  try {
    const countries = await db.getGoalsByCountryToday();
    res.json({ countries });
  } catch (err) {
    console.error('[Route] /argentine-goals/countries error:', err.message);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
});

module.exports = router;
