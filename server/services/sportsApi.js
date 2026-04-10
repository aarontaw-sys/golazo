const axios = require('axios');
const cache = require('./cache');

const API_KEY = process.env.SPORTS_API_KEY;
const BASE_URL = process.env.SPORTS_API_BASE_URL || 'https://v3.football.api-sports.io';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'x-apisports-key': API_KEY,
  },
  timeout: 15000,
});

// Rate limiting: track requests
let requestCount = 0;
let requestResetTime = Date.now() + 60000;
const MAX_REQUESTS_PER_MINUTE = 30;

async function rateLimitedRequest(endpoint, params = {}) {
  const now = Date.now();
  if (now > requestResetTime) {
    requestCount = 0;
    requestResetTime = now + 60000;
  }

  if (requestCount >= MAX_REQUESTS_PER_MINUTE) {
    console.warn('[SportsAPI] Rate limit reached, waiting...');
    await new Promise((resolve) => setTimeout(resolve, requestResetTime - now + 100));
    requestCount = 0;
    requestResetTime = Date.now() + 60000;
  }

  requestCount++;

  try {
    const response = await api.get(endpoint, { params });
    return response.data.response || [];
  } catch (err) {
    console.error(`[SportsAPI] Error fetching ${endpoint}:`, err.message);
    return [];
  }
}

// Get today's date in YYYY-MM-DD
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Fixtures by date
async function getFixturesByDate(date = todayStr()) {
  const cacheKey = `fixtures:${date}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures', { date });
  const ttl = date === todayStr() ? 30 : 300;
  await cache.set(cacheKey, data, ttl);
  return data;
}

// Live fixtures
async function getLiveFixtures() {
  const cacheKey = 'fixtures:live';
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures', { live: 'all' });
  await cache.set(cacheKey, data, 30);
  return data;
}

// Fixture events (goals, cards, subs)
async function getFixtureEvents(fixtureId) {
  const cacheKey = `events:${fixtureId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures/events', { fixture: fixtureId });
  await cache.set(cacheKey, data, 30);
  return data;
}

// Fixture lineups
async function getFixtureLineups(fixtureId) {
  const cacheKey = `lineups:${fixtureId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures/lineups', { fixture: fixtureId });
  await cache.set(cacheKey, data, 300);
  return data;
}

// Fixture statistics
async function getFixtureStatistics(fixtureId) {
  const cacheKey = `stats:${fixtureId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures/statistics', { fixture: fixtureId });
  await cache.set(cacheKey, data, 60);
  return data;
}

// Player info (including nationality)
async function getPlayerInfo(playerId) {
  const cacheKey = `player:${playerId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/players', { id: playerId, season: new Date().getFullYear() });
  if (data.length > 0) {
    const player = data[0].player;
    const playerData = {
      id: player.id,
      name: player.name,
      firstname: player.firstname,
      lastname: player.lastname,
      nationality: player.nationality,
      photo: player.photo,
    };
    await cache.set(cacheKey, playerData, 86400); // 24h cache
    return playerData;
  }
  return null;
}

// Get fixture details (single match)
async function getFixtureById(fixtureId) {
  const cacheKey = `fixture:${fixtureId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const data = await rateLimitedRequest('/fixtures', { id: fixtureId });
  if (data.length > 0) {
    await cache.set(cacheKey, data[0], 30);
    return data[0];
  }
  return null;
}

module.exports = {
  getFixturesByDate,
  getLiveFixtures,
  getFixtureEvents,
  getFixtureLineups,
  getFixtureStatistics,
  getPlayerInfo,
  getFixtureById,
};
