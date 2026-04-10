import { motion } from 'framer-motion';

export default function ArgentineRanking({ ranking }) {
  if (!ranking || ranking.length === 0) {
    return (
      <div className="bg-bg-card rounded-xl border border-white/[0.06] p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">🏆 Ranking Semanal</h3>
        <p className="text-text-secondary text-center py-4 text-sm">
          Nenhum gol registrado esta semana.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-bg-card rounded-xl border border-white/[0.06] p-4 md:p-6">
      <h3 className="text-lg font-bold text-text-primary mb-4">🏆 Ranking Semanal</h3>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left text-xs text-text-secondary uppercase tracking-wider py-2 px-2 w-8">#</th>
              <th className="text-left text-xs text-text-secondary uppercase tracking-wider py-2 px-2">Jogador</th>
              <th className="text-center text-xs text-text-secondary uppercase tracking-wider py-2 px-2 w-16">Gols</th>
              <th className="text-left text-xs text-text-secondary uppercase tracking-wider py-2 px-2 hidden sm:table-cell">Liga</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((player, i) => (
              <motion.tr
                key={player.player_id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
              >
                <td className="py-3 px-2">
                  <span className={`text-sm font-bold ${
                    i === 0 ? 'text-accent-gold' :
                    i === 1 ? 'text-gray-300' :
                    i === 2 ? 'text-amber-600' :
                    'text-text-secondary'
                  }`}>
                    {i + 1}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2.5">
                    {player.player_photo ? (
                      <img
                        src={player.player_photo}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-white/10"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-accent-argentina/20 flex items-center justify-center text-xs">
                        🇦🇷
                      </div>
                    )}
                    <div>
                      <span className="text-sm font-semibold text-text-primary">{player.player_name}</span>
                      {player.teams && (
                        <div className="text-xs text-text-secondary">{player.teams}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-2 text-center">
                  <span className="text-accent-gold font-bold">{player.goals}</span>
                </td>
                <td className="py-3 px-2 hidden sm:table-cell">
                  <span className="text-xs text-text-secondary">{player.leagues}</span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
