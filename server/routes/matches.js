const express = require('express');
const router = express.Router();
const sportsApi = require('../services/sportsApi');

// GET /api/matches?date=YYYY-MM-DD
router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const fixtures = await sportsApi.getFixturesByDate(date);

    // Group by league
    const grouped = {};
    for (const f of fixtures) {
      const key = `${f.league.id}`;
      if (!grouped[key]) {
        grouped[key] = {
          league: f.league,
          matches: [],
        };
      }
      grouped[key].matches.push(f);
    }

    res.json({
      date,
      total: fixtures.length,
      leagues: Object.values(grouped),
    });
  } catch (err) {
    console.error('[Route] /matches error:', err.message);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// GET /api/matches/live
router.get('/live', async (req, res) => {
  try {
    const fixtures = await sportsApi.getLiveFixtures();

    const grouped = {};
    for (const f of fixtures) {
      const key = `${f.league.id}`;
      if (!grouped[key]) {
        grouped[key] = {
          league: f.league,
          matches: [],
        };
      }
      grouped[key].matches.push(f);
    }

    res.json({
      total: fixtures.length,
      leagues: Object.values(grouped),
    });
  } catch (err) {
    console.error('[Route] /matches/live error:', err.message);
    res.status(500).json({ error: 'Failed to fetch live matches' });
  }
});

// GET /api/matches/:id
router.get('/:id', async (req, res) => {
  try {
    const fixture = await sportsApi.getFixtureById(req.params.id);
    if (!fixture) return res.status(404).json({ error: 'Match not found' });

    const [events, lineups, statistics] = await Promise.all([
      sportsApi.getFixtureEvents(req.params.id),
      sportsApi.getFixtureLineups(req.params.id),
      sportsApi.getFixtureStatistics(req.params.id),
    ]);

    res.json({ fixture, events, lineups, statistics });
  } catch (err) {
    console.error('[Route] /matches/:id error:', err.message);
    res.status(500).json({ error: 'Failed to fetch match details' });
  }
});

module.exports = router;
