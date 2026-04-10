let pool = null;
let useMemoryDB = false;

// In-memory storage fallback
const memDB = {
  argentineGoals: [],
  playerCache: new Map(),
  videoQueue: [],
  nextId: 1,
};

// Try to connect to PostgreSQL
try {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
} catch {
  useMemoryDB = true;
}

async function initDB() {
  if (useMemoryDB) {
    console.log('[DB] Using in-memory database (PostgreSQL not available)');
    return;
  }
  const fs = require('fs');
  const path = require('path');
  try {
    await pool.query('SELECT 1');
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('[DB] PostgreSQL schema initialized');
  } catch (err) {
    console.warn('[DB] PostgreSQL not available:', err.message);
    console.log('[DB] Falling back to in-memory database');
    useMemoryDB = true;
  }
}

function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function weekAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ─── Argentine Goals ──────────────────────────────────────

async function insertArgentineGoal(goal) {
  if (useMemoryDB) {
    const existing = memDB.argentineGoals.find(
      (g) => g.player_id === goal.player_id && g.match_id === goal.match_id && g.minute === goal.minute
    );
    if (existing) return existing;
    const row = { ...goal, id: memDB.nextId++, created_at: new Date() };
    memDB.argentineGoals.push(row);
    return row;
  }

  const query = `
    INSERT INTO argentine_goals
    (player_id, player_name, player_photo, team_name, team_logo,
     opponent_name, opponent_logo, league_name, league_country, league_logo,
     minute, match_score, match_id, video_url)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
    ON CONFLICT DO NOTHING
    RETURNING *
  `;
  const values = [
    goal.player_id, goal.player_name, goal.player_photo,
    goal.team_name, goal.team_logo, goal.opponent_name, goal.opponent_logo,
    goal.league_name, goal.league_country, goal.league_logo,
    goal.minute, goal.match_score, goal.match_id, goal.video_url || null,
  ];
  const result = await pool.query(query, values);
  return result.rows[0];
}

async function getArgentineGoalsToday() {
  if (useMemoryDB) {
    const start = todayStart();
    return memDB.argentineGoals
      .filter((g) => g.created_at >= start)
      .sort((a, b) => b.created_at - a.created_at);
  }

  const query = `SELECT * FROM argentine_goals WHERE created_at >= CURRENT_DATE ORDER BY created_at DESC`;
  const result = await pool.query(query);
  return result.rows;
}

async function getArgentineGoalsTodayStats() {
  if (useMemoryDB) {
    const start = todayStart();
    const today = memDB.argentineGoals.filter((g) => g.created_at >= start);
    return {
      total_goals: today.length,
      countries: new Set(today.map((g) => g.league_country)).size,
      leagues: new Set(today.map((g) => g.league_name)).size,
    };
  }

  const query = `
    SELECT COUNT(*) as total_goals, COUNT(DISTINCT league_country) as countries, COUNT(DISTINCT league_name) as leagues
    FROM argentine_goals WHERE created_at >= CURRENT_DATE
  `;
  const result = await pool.query(query);
  return result.rows[0];
}

async function getArgentineRankingWeekly() {
  if (useMemoryDB) {
    const start = weekAgo();
    const week = memDB.argentineGoals.filter((g) => g.created_at >= start);
    const map = {};
    for (const g of week) {
      if (!map[g.player_id]) {
        map[g.player_id] = { player_name: g.player_name, player_photo: g.player_photo, player_id: g.player_id, goals: 0, leaguesSet: new Set(), teamsSet: new Set() };
      }
      map[g.player_id].goals++;
      map[g.player_id].leaguesSet.add(g.league_name);
      map[g.player_id].teamsSet.add(g.team_name);
    }
    return Object.values(map)
      .map((p) => ({ ...p, leagues: [...p.leaguesSet].join(', '), teams: [...p.teamsSet].join(', ') }))
      .sort((a, b) => b.goals - a.goals)
      .slice(0, 20);
  }

  const query = `
    SELECT player_name, player_photo, player_id, COUNT(*) as goals,
           STRING_AGG(DISTINCT league_name, ', ') as leagues, STRING_AGG(DISTINCT team_name, ', ') as teams
    FROM argentine_goals WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
    GROUP BY player_name, player_photo, player_id ORDER BY goals DESC LIMIT 20
  `;
  const result = await pool.query(query);
  return result.rows;
}

async function getGoalsByCountryToday() {
  if (useMemoryDB) {
    const start = todayStart();
    const today = memDB.argentineGoals.filter((g) => g.created_at >= start);
    const map = {};
    for (const g of today) {
      if (!map[g.league_country]) map[g.league_country] = { country: g.league_country, goals: 0, playersSet: new Set() };
      map[g.league_country].goals++;
      map[g.league_country].playersSet.add(g.player_name);
    }
    return Object.values(map).map((c) => ({ ...c, players: [...c.playersSet] }));
  }

  const query = `
    SELECT league_country as country, COUNT(*) as goals, ARRAY_AGG(DISTINCT player_name) as players
    FROM argentine_goals WHERE created_at >= CURRENT_DATE GROUP BY league_country
  `;
  const result = await pool.query(query);
  return result.rows;
}

async function updateGoalVideo(goalId, videoUrl) {
  if (useMemoryDB) {
    const goal = memDB.argentineGoals.find((g) => g.id === goalId);
    if (goal) goal.video_url = videoUrl;
    return goal;
  }
  const result = await pool.query(`UPDATE argentine_goals SET video_url = $1 WHERE id = $2 RETURNING *`, [videoUrl, goalId]);
  return result.rows[0];
}

// ─── Video search queue ───────────────────────────────────

async function addVideoSearchJob(goalId, searchQuery) {
  if (useMemoryDB) {
    const job = { id: memDB.videoQueue.length + 1, goal_id: goalId, search_query: searchQuery, attempts: 0, max_attempts: 12, completed: false, created_at: new Date(), next_attempt_at: new Date() };
    memDB.videoQueue.push(job);
    return job;
  }
  const result = await pool.query(`INSERT INTO video_search_queue (goal_id, search_query) VALUES ($1, $2) RETURNING *`, [goalId, searchQuery]);
  return result.rows[0];
}

async function getPendingVideoSearches() {
  if (useMemoryDB) {
    const now = new Date();
    return memDB.videoQueue
      .filter((j) => !j.completed && j.attempts < j.max_attempts && j.next_attempt_at <= now)
      .slice(0, 5)
      .map((j) => {
        const goal = memDB.argentineGoals.find((g) => g.id === j.goal_id);
        return { ...j, player_name: goal?.player_name, team_name: goal?.team_name, opponent_name: goal?.opponent_name };
      });
  }
  const query = `
    SELECT vsq.*, ag.player_name, ag.team_name, ag.opponent_name
    FROM video_search_queue vsq JOIN argentine_goals ag ON ag.id = vsq.goal_id
    WHERE vsq.completed = FALSE AND vsq.attempts < vsq.max_attempts AND vsq.next_attempt_at <= NOW()
    ORDER BY vsq.created_at ASC LIMIT 5
  `;
  const result = await pool.query(query);
  return result.rows;
}

async function updateVideoSearchAttempt(jobId, completed, nextAttemptMinutes) {
  if (useMemoryDB) {
    const job = memDB.videoQueue.find((j) => j.id === jobId);
    if (job) {
      job.attempts++;
      job.completed = completed;
      job.next_attempt_at = new Date(Date.now() + (nextAttemptMinutes || 5) * 60000);
    }
    return;
  }
  await pool.query(
    `UPDATE video_search_queue SET attempts = attempts + 1, completed = $2, next_attempt_at = NOW() + INTERVAL '${nextAttemptMinutes || 5} minutes' WHERE id = $1`,
    [jobId, completed]
  );
}

// ─── Player cache ─────────────────────────────────────────

async function getCachedPlayer(playerId) {
  if (useMemoryDB) {
    return memDB.playerCache.get(playerId) || null;
  }
  const result = await pool.query(`SELECT * FROM player_cache WHERE player_id = $1`, [playerId]);
  return result.rows[0];
}

async function cachePlayer(player) {
  if (useMemoryDB) {
    memDB.playerCache.set(player.player_id, { ...player, updated_at: new Date() });
    return;
  }
  await pool.query(
    `INSERT INTO player_cache (player_id, name, nationality, photo) VALUES ($1, $2, $3, $4)
     ON CONFLICT (player_id) DO UPDATE SET name = $2, nationality = $3, photo = $4, updated_at = NOW()`,
    [player.player_id, player.name, player.nationality, player.photo]
  );
}

module.exports = {
  pool,
  initDB,
  insertArgentineGoal,
  getArgentineGoalsToday,
  getArgentineGoalsTodayStats,
  getArgentineRankingWeekly,
  getGoalsByCountryToday,
  updateGoalVideo,
  addVideoSearchJob,
  getPendingVideoSearches,
  updateVideoSearchAttempt,
  getCachedPlayer,
  cachePlayer,
};
