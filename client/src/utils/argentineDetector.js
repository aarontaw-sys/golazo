// Client-side utilities for Argentine goal detection and display

export function isArgentineGoalInMatch(events) {
  if (!events || !Array.isArray(events)) return false;
  return events.some(
    (e) => e.type === 'Goal' && e.player?.nationality === 'Argentina'
  );
}

export function getArgentinePlayersInLineup(lineups) {
  if (!lineups || !Array.isArray(lineups)) return [];
  const players = [];
  for (const team of lineups) {
    const allPlayers = [
      ...(team.startXI || []).map((p) => p.player),
      ...(team.substitutes || []).map((p) => p.player),
    ];
    for (const p of allPlayers) {
      if (p.nationality === 'Argentina') {
        players.push({ ...p, team: team.team?.name });
      }
    }
  }
  return players;
}

export function formatMinute(minute, extra) {
  if (!minute) return '';
  return extra ? `${minute}+${extra}'` : `${minute}'`;
}

export function getMatchStatus(fixture) {
  if (!fixture) return { text: '', isLive: false };
  const status = fixture.fixture?.status?.short;
  const elapsed = fixture.fixture?.status?.elapsed;

  switch (status) {
    case '1H': case '2H': case 'ET':
      return { text: `${elapsed}'`, isLive: true };
    case 'HT':
      return { text: 'INT', isLive: true };
    case 'FT': case 'AET': case 'PEN':
      return { text: 'Encerrado', isLive: false };
    case 'NS':
      return {
        text: new Date(fixture.fixture.date).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        isLive: false,
      };
    case 'PST':
      return { text: 'Adiado', isLive: false };
    case 'CANC':
      return { text: 'Cancelado', isLive: false };
    case 'BT':
      return { text: 'Intervalo', isLive: true };
    default:
      return { text: status || '', isLive: false };
  }
}

// Favorites management
export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('golazo-favorites') || '[]');
  } catch {
    return [];
  }
}

export function toggleFavorite(teamId) {
  const favs = getFavorites();
  const idx = favs.indexOf(teamId);
  if (idx >= 0) {
    favs.splice(idx, 1);
  } else {
    favs.push(teamId);
  }
  localStorage.setItem('golazo-favorites', JSON.stringify(favs));
  return favs;
}

export function isFavorite(teamId) {
  return getFavorites().includes(teamId);
}
