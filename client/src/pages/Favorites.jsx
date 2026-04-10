import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMatches } from '../services/api';
import { getFavorites } from '../utils/argentineDetector';
import MatchCard from '../components/MatchCard';

export default function Favorites() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(getFavorites());

  useEffect(() => {
    async function fetchMatches() {
      setLoading(true);
      try {
        const data = await getMatches();
        const allMatches = (data.leagues || []).flatMap((l) => l.matches);
        const favMatches = allMatches.filter(
          (m) =>
            favorites.includes(m.teams?.home?.id) ||
            favorites.includes(m.teams?.away?.id)
        );
        setMatches(favMatches);
      } catch {
        setMatches([]);
      } finally {
        setLoading(false);
      }
    }
    fetchMatches();
  }, [favorites]);

  // Listen for localStorage changes
  useEffect(() => {
    const handler = () => setFavorites(getFavorites());
    window.addEventListener('storage', handler);
    const interval = setInterval(() => {
      const current = getFavorites();
      if (JSON.stringify(current) !== JSON.stringify(favorites)) {
        setFavorites(current);
      }
    }, 2000);
    return () => {
      window.removeEventListener('storage', handler);
      clearInterval(interval);
    };
  }, [favorites]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto px-4 py-6"
    >
      <h1 className="text-xl font-bold text-text-primary mb-6 flex items-center gap-2">
        <span className="text-accent-gold">★</span> Meus Favoritos
      </h1>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="bg-bg-card rounded-xl p-6 animate-pulse">
              <div className="h-12 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">⭐</div>
          <p className="text-text-secondary text-lg">Nenhum time favoritado</p>
          <p className="text-text-secondary text-sm mt-2">
            Clique na estrela ☆ nos jogos para adicionar times aos favoritos
          </p>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📅</div>
          <p className="text-text-secondary">Seus times favoritos não jogam hoje</p>
          <p className="text-text-secondary text-sm mt-1">
            {favorites.length} time{favorites.length > 1 ? 's' : ''} favoritado{favorites.length > 1 ? 's' : ''}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <MatchCard key={match.fixture?.id} match={match} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
