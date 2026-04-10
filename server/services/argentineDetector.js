const sportsApi = require('./sportsApi');
const cache = require('./cache');
const db = require('../db/queries');

// Track processed goals to avoid duplicates
const processedGoals = new Set();

async function getPlayerNationality(playerId) {
  // Check DB cache first
  const dbCached = await db.getCachedPlayer(playerId).catch(() => null);
  if (dbCached) return dbCached;

  // Fetch from API
  const player = await sportsApi.getPlayerInfo(playerId);
  if (player) {
    await db.cachePlayer({
      player_id: player.id,
      name: player.name,
      nationality: player.nationality,
      photo: player.photo,
    }).catch(() => {});
    return { nationality: player.nationality, name: player.name, photo: player.photo };
  }
  return null;
}

async function checkGoalForArgentine(event, fixture) {
  const goalKey = `${fixture.fixture.id}-${event.player.id}-${event.time.elapsed}`;

  if (processedGoals.has(goalKey)) return null;
  processedGoals.add(goalKey);

  // Clean old entries (keep last 1000)
  if (processedGoals.size > 1000) {
    const entries = [...processedGoals];
    entries.slice(0, 500).forEach((k) => processedGoals.delete(k));
  }

  if (event.type !== 'Goal') return null;
  if (event.detail === 'Missed Penalty') return null;

  const playerId = event.player.id;
  if (!playerId) return null;

  const playerInfo = await getPlayerNationality(playerId);
  if (!playerInfo || playerInfo.nationality !== 'Argentina') return null;

  // Check if league is NOT in Argentina
  const leagueCountry = fixture.league?.country;
  if (!leagueCountry || leagueCountry === 'Argentina') return null;

  // It's an Argentine scoring abroad!
  const isHome = event.team.id === fixture.teams.home.id;
  const opponent = isHome ? fixture.teams.away : fixture.teams.home;

  const goalData = {
    player_id: playerId,
    player_name: playerInfo.name || event.player.name,
    player_photo: playerInfo.photo || null,
    team_name: event.team.name,
    team_logo: event.team.logo || null,
    opponent_name: opponent.name,
    opponent_logo: opponent.logo || null,
    league_name: fixture.league.name,
    league_country: leagueCountry,
    league_logo: fixture.league.logo || null,
    minute: `${event.time.elapsed}'${event.time.extra ? `+${event.time.extra}'` : ''}`,
    match_score: `${fixture.goals.home} - ${fixture.goals.away}`,
    match_id: fixture.fixture.id,
  };

  // Save to database
  const saved = await db.insertArgentineGoal(goalData).catch((err) => {
    console.error('[ArgDetector] DB insert error:', err.message);
    return goalData;
  });

  return saved || goalData;
}

async function processFixtureEvents(fixture, onArgentineGoal) {
  const events = await sportsApi.getFixtureEvents(fixture.fixture.id);

  for (const event of events) {
    if (event.type === 'Goal') {
      const result = await checkGoalForArgentine(event, fixture);
      if (result && onArgentineGoal) {
        onArgentineGoal(result);
      }
    }
  }
}

async function scanLiveMatches(onArgentineGoal) {
  try {
    const liveFixtures = await sportsApi.getLiveFixtures();
    console.log(`[ArgDetector] Scanning ${liveFixtures.length} live matches`);

    for (const fixture of liveFixtures) {
      await processFixtureEvents(fixture, onArgentineGoal);
    }
  } catch (err) {
    console.error('[ArgDetector] Scan error:', err.message);
  }
}

module.exports = {
  checkGoalForArgentine,
  processFixtureEvents,
  scanLiveMatches,
};
