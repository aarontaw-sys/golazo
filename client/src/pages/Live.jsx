import { motion } from 'framer-motion';
import { useLiveMatches } from '../hooks/useLiveMatches';
import LiveMatch from '../components/LiveMatch';

export default function Live() {
  const { leagues, total, loading, error } = useLiveMatches();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto px-4 py-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-accent-live rounded-full animate-pulse-live" />
          <h1 className="text-xl font-bold text-text-primary">AO VIVO</h1>
        </div>
        <span className="text-sm text-text-secondary bg-bg-card px-3 py-1 rounded-full border border-white/[0.06]">
          {total} jogo{total !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-bg-card rounded-xl p-6 animate-pulse">
              <div className="h-4 bg-white/5 rounded w-40 mb-4" />
              <div className="h-12 bg-white/5 rounded mb-2" />
              <div className="h-12 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-accent-live">Erro ao carregar jogos ao vivo</p>
          <p className="text-text-secondary text-sm mt-1">{error}</p>
        </div>
      ) : leagues.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">😴</div>
          <p className="text-text-secondary text-lg">Nenhum jogo ao vivo no momento</p>
          <p className="text-text-secondary text-sm mt-1">
            Os jogos aparecem aqui automaticamente quando começam.
          </p>
        </div>
      ) : (
        <div>
          {leagues.map((group) => (
            <LiveMatch
              key={group.league?.id}
              league={group.league}
              matches={group.matches}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
