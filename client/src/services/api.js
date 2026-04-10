const API_BASE = '/api';

async function fetchJSON(url) {
  try {
    const res = await fetch(`${API_BASE}${url}`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  } catch (err) {
    console.warn(`[API] Failed to fetch ${url}:`, err.message);
    throw err;
  }
}

// Demo data for when backend is not running
const DEMO_LEAGUES = [
  {
    league: { id: 39, name: 'Premier League', country: 'England', logo: 'https://media.api-sports.io/football/leagues/39.png', flag: 'https://media.api-sports.io/flags/gb.svg' },
    matches: [
      { fixture: { id: 1001, date: new Date().toISOString(), status: { short: '2H', elapsed: 67 } }, league: { id: 39, name: 'Premier League', country: 'England' }, teams: { home: { id: 50, name: 'Manchester City', logo: 'https://media.api-sports.io/football/teams/50.png' }, away: { id: 49, name: 'Chelsea', logo: 'https://media.api-sports.io/football/teams/49.png' } }, goals: { home: 2, away: 1 }, score: {} },
      { fixture: { id: 1002, date: new Date().toISOString(), status: { short: '1H', elapsed: 32 } }, league: { id: 39, name: 'Premier League', country: 'England' }, teams: { home: { id: 42, name: 'Arsenal', logo: 'https://media.api-sports.io/football/teams/42.png' }, away: { id: 33, name: 'Manchester United', logo: 'https://media.api-sports.io/football/teams/33.png' } }, goals: { home: 1, away: 0 }, score: {} },
      { fixture: { id: 1003, date: new Date().toISOString(), status: { short: 'NS', elapsed: null } }, league: { id: 39, name: 'Premier League', country: 'England' }, teams: { home: { id: 47, name: 'Tottenham', logo: 'https://media.api-sports.io/football/teams/47.png' }, away: { id: 40, name: 'Liverpool', logo: 'https://media.api-sports.io/football/teams/40.png' } }, goals: { home: null, away: null }, score: {} },
    ]
  },
  {
    league: { id: 140, name: 'La Liga', country: 'Spain', logo: 'https://media.api-sports.io/football/leagues/140.png', flag: 'https://media.api-sports.io/flags/es.svg' },
    matches: [
      { fixture: { id: 1004, date: new Date().toISOString(), status: { short: 'FT', elapsed: 90 } }, league: { id: 140, name: 'La Liga', country: 'Spain' }, teams: { home: { id: 541, name: 'Real Madrid', logo: 'https://media.api-sports.io/football/teams/541.png' }, away: { id: 529, name: 'Barcelona', logo: 'https://media.api-sports.io/football/teams/529.png' } }, goals: { home: 3, away: 2 }, score: {} },
      { fixture: { id: 1005, date: new Date().toISOString(), status: { short: 'HT', elapsed: 45 } }, league: { id: 140, name: 'La Liga', country: 'Spain' }, teams: { home: { id: 530, name: 'Atletico Madrid', logo: 'https://media.api-sports.io/football/teams/530.png' }, away: { id: 548, name: 'Real Sociedad', logo: 'https://media.api-sports.io/football/teams/548.png' } }, goals: { home: 0, away: 1 }, score: {} },
    ]
  },
  {
    league: { id: 135, name: 'Serie A', country: 'Italy', logo: 'https://media.api-sports.io/football/leagues/135.png', flag: 'https://media.api-sports.io/flags/it.svg' },
    matches: [
      { fixture: { id: 1006, date: new Date().toISOString(), status: { short: '2H', elapsed: 78 } }, league: { id: 135, name: 'Serie A', country: 'Italy' }, teams: { home: { id: 505, name: 'Inter', logo: 'https://media.api-sports.io/football/teams/505.png' }, away: { id: 489, name: 'AC Milan', logo: 'https://media.api-sports.io/football/teams/489.png' } }, goals: { home: 1, away: 0 }, score: {} },
    ]
  },
];

const DEMO_STATS = { total_goals: 14, countries: 8, leagues: 11 };

const DEMO_GOALS = [
  { id: 1, player_id: 278, player_name: 'Julián Álvarez', player_photo: 'https://media.api-sports.io/football/players/278.png', team_name: 'Manchester City', team_logo: 'https://media.api-sports.io/football/teams/50.png', opponent_name: 'Chelsea', opponent_logo: 'https://media.api-sports.io/football/teams/49.png', league_name: 'Premier League', league_country: 'England', league_logo: 'https://media.api-sports.io/football/leagues/39.png', minute: "63'", match_score: '2 - 1', match_id: 1001, video_url: null },
  { id: 2, player_id: 152, player_name: 'Lautaro Martínez', player_photo: 'https://media.api-sports.io/football/players/152.png', team_name: 'Inter', team_logo: 'https://media.api-sports.io/football/teams/505.png', opponent_name: 'AC Milan', opponent_logo: 'https://media.api-sports.io/football/teams/489.png', league_name: 'Serie A', league_country: 'Italy', league_logo: 'https://media.api-sports.io/football/leagues/135.png', minute: "41'", match_score: '1 - 0', match_id: 1006, video_url: null },
  { id: 3, player_id: 900, player_name: 'Alejandro Garnacho', player_photo: null, team_name: 'Manchester United', team_logo: 'https://media.api-sports.io/football/teams/33.png', opponent_name: 'Arsenal', opponent_logo: 'https://media.api-sports.io/football/teams/42.png', league_name: 'Premier League', league_country: 'England', league_logo: 'https://media.api-sports.io/football/leagues/39.png', minute: "22'", match_score: '0 - 1', match_id: 1002, video_url: null },
];

const DEMO_RANKING = [
  { player_name: 'Lautaro Martínez', player_photo: 'https://media.api-sports.io/football/players/152.png', player_id: 152, goals: '4', leagues: 'Serie A', teams: 'Inter' },
  { player_name: 'Julián Álvarez', player_photo: 'https://media.api-sports.io/football/players/278.png', player_id: 278, goals: '3', leagues: 'Premier League', teams: 'Manchester City' },
  { player_name: 'Alejandro Garnacho', player_photo: null, player_id: 900, goals: '2', leagues: 'Premier League', teams: 'Manchester United' },
  { player_name: 'Ángel Di María', player_photo: null, player_id: 35, goals: '2', leagues: 'Liga Profesional Portugal', teams: 'Benfica' },
];

const DEMO_COUNTRIES = [
  { country: 'England', goals: 5, players: ['Álvarez', 'Garnacho', 'Mac Allister'] },
  { country: 'Italy', goals: 3, players: ['Lautaro Martínez', 'Paredes'] },
  { country: 'Spain', goals: 2, players: ['De Paul'] },
  { country: 'Germany', goals: 2, players: ['Palacios'] },
  { country: 'France', goals: 1, players: ['Messi'] },
  { country: 'Portugal', goals: 1, players: ['Di María'] },
];

export async function getMatches(date) {
  try {
    const params = date ? `?date=${date}` : '';
    const data = await fetchJSON(`/matches${params}`);
    if (data.total > 0) return data;
    // API returned empty — likely rate limited, use demo
    return { date: date || new Date().toISOString().split('T')[0], total: DEMO_LEAGUES.reduce((a, l) => a + l.matches.length, 0), leagues: DEMO_LEAGUES, isDemo: true };
  } catch {
    return { date: date || new Date().toISOString().split('T')[0], total: DEMO_LEAGUES.reduce((a, l) => a + l.matches.length, 0), leagues: DEMO_LEAGUES, isDemo: true };
  }
}

export async function getLiveMatches() {
  try {
    return await fetchJSON('/matches/live');
  } catch {
    const live = DEMO_LEAGUES.map(l => ({ ...l, matches: l.matches.filter(m => ['1H','2H','HT','ET','BT'].includes(m.fixture.status.short)) })).filter(l => l.matches.length > 0);
    return { total: live.reduce((a, l) => a + l.matches.length, 0), leagues: live };
  }
}

export async function getMatchDetail(id) {
  try {
    return await fetchJSON(`/matches/${id}`);
  } catch {
    const all = DEMO_LEAGUES.flatMap(l => l.matches);
    const match = all.find(m => m.fixture.id === parseInt(id)) || all[0];
    return { fixture: match, events: [], lineups: [], statistics: [] };
  }
}

export async function getArgentineGoals() {
  try {
    return await fetchJSON('/argentine-goals');
  } catch {
    return { goals: DEMO_GOALS };
  }
}

export async function getArgentineStats() {
  try {
    return await fetchJSON('/argentine-goals/stats');
  } catch {
    return DEMO_STATS;
  }
}

export async function getArgentineRanking() {
  try {
    return await fetchJSON('/argentine-goals/ranking');
  } catch {
    return { ranking: DEMO_RANKING };
  }
}

export async function getArgentineCountries() {
  try {
    return await fetchJSON('/argentine-goals/countries');
  } catch {
    return { countries: DEMO_COUNTRIES };
  }
}
