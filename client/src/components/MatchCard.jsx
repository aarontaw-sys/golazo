import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { getMatchStatus, isFavorite, toggleFavorite } from '../utils/argentineDetector';

export default function MatchCard({ match, hasArgentineGoal, showFavStar = true }) {
  const { fixture, teams, goals, league } = match;
  const status = getMatchStatus(match);
  const [prevScore, setPrevScore] = useState({ home: goals?.home, away: goals?.away });
  const [flash, setFlash] = useState(null);
  const [goalBadge, setGoalBadge] = useState(false);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    const homeId = teams?.home?.id;
    const awayId = teams?.away?.id;
    setFav(isFavorite(homeId) || isFavorite(awayId));
  }, [teams]);

  useEffect(() => {
    if (goals?.home !== prevScore.home) {
      setFlash('home');
      setGoalBadge(true);
      setTimeout(() => { setFlash(null); setGoalBadge(false); }, 5000);
    }
    if (goals?.away !== prevScore.away) {
      setFlash('away');
      setGoalBadge(true);
      setTimeout(() => { setFlash(null); setGoalBadge(false); }, 5000);
    }
    setPrevScore({ home: goals?.home, away: goals?.away });
  }, [goals?.home, goals?.away]);

  const handleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const homeId = teams?.home?.id;
    toggleFavorite(homeId);
    setFav(!fav);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        to={`/match/${fixture?.id}`}
        className="block bg-bg-card rounded-lg border border-white/[0.06] hover:bg-bg-hover transition-all duration-200 hover:shadow-lg relative overflow-hidden"
      >
        {/* Goal badge */}
        {goalBadge && (
          <div className="absolute top-2 right-2 bg-accent-gold text-bg-primary text-xs font-bold px-2 py-0.5 rounded animate-pulse">
            ⚽ GOOL
          </div>
        )}

        {/* Argentine goal badge */}
        {hasArgentineGoal && (
          <div className="absolute top-2 left-2 text-sm animate-shake-flag">
            🇦🇷
          </div>
        )}

        <div className="p-4 flex items-center gap-3">
          {/* Home team */}
          <div className="flex-1 flex items-center justify-end gap-2">
            <span className="text-sm font-medium text-right truncate">{teams?.home?.name}</span>
            {teams?.home?.logo && (
              <img src={teams.home.logo} alt="" className="w-7 h-7 object-contain flex-shrink-0" />
            )}
          </div>

          {/* Score / Time */}
          <div className="flex flex-col items-center min-w-[70px]">
            {goals?.home != null ? (
              <div className="flex items-center gap-2 text-lg font-bold">
                <span className={flash === 'home' ? 'animate-flash-score rounded px-1' : ''}>
                  {goals.home}
                </span>
                <span className="text-text-secondary">-</span>
                <span className={flash === 'away' ? 'animate-flash-score rounded px-1' : ''}>
                  {goals.away}
                </span>
              </div>
            ) : (
              <span className="text-sm text-text-secondary">{status.text}</span>
            )}
            {status.isLive ? (
              <span className="text-xs font-semibold text-accent-live animate-pulse-live mt-0.5">
                ● AO VIVO {status.text}
              </span>
            ) : goals?.home != null ? (
              <span className="text-xs text-text-secondary mt-0.5">{status.text}</span>
            ) : null}
          </div>

          {/* Away team */}
          <div className="flex-1 flex items-center gap-2">
            {teams?.away?.logo && (
              <img src={teams.away.logo} alt="" className="w-7 h-7 object-contain flex-shrink-0" />
            )}
            <span className="text-sm font-medium truncate">{teams?.away?.name}</span>
          </div>

          {/* Favorite star */}
          {showFavStar && (
            <button
              onClick={handleFav}
              className={`ml-1 text-sm transition-colors ${fav ? 'text-accent-gold' : 'text-text-secondary/30 hover:text-text-secondary'}`}
            >
              {fav ? '★' : '☆'}
            </button>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
