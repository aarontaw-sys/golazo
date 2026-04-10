import { motion } from 'framer-motion';

function StatBar({ label, home, away }) {
  const homeVal = parseInt(home) || 0;
  const awayVal = parseInt(away) || 0;
  const total = homeVal + awayVal || 1;
  const homeWidth = (homeVal / total) * 100;
  const awayWidth = (awayVal / total) * 100;

  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-semibold text-text-primary">{homeVal}{typeof home === 'string' && home.includes('%') ? '%' : ''}</span>
        <span className="text-text-secondary text-xs uppercase tracking-wide">{label}</span>
        <span className="font-semibold text-text-primary">{awayVal}{typeof away === 'string' && away.includes('%') ? '%' : ''}</span>
      </div>
      <div className="flex gap-1 h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${homeWidth}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="bg-accent-cyan rounded-l h-full"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${awayWidth}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="bg-accent-argentina rounded-r h-full"
        />
      </div>
    </div>
  );
}

const statLabels = {
  'Ball Possession': 'Posse de Bola',
  'Total Shots': 'Finalizações',
  'Shots on Goal': 'Chutes ao Gol',
  'Shots off Goal': 'Chutes para Fora',
  'Corner Kicks': 'Escanteios',
  'Offsides': 'Impedimentos',
  'Fouls': 'Faltas',
  'Yellow Cards': 'Cartões Amarelos',
  'Red Cards': 'Cartões Vermelhos',
  'Goalkeeper Saves': 'Defesas do Goleiro',
  'Total passes': 'Passes Totais',
  'Passes accurate': 'Passes Certos',
  'Passes %': 'Precisão de Passes',
  'expected_goals': 'xG',
};

export default function MatchStats({ statistics }) {
  if (!statistics || statistics.length < 2) {
    return (
      <div className="text-center py-8 text-text-secondary">
        Estatísticas não disponíveis
      </div>
    );
  }

  const home = statistics[0];
  const away = statistics[1];

  const statsMap = {};
  for (const stat of (home.statistics || [])) {
    statsMap[stat.type] = { home: stat.value };
  }
  for (const stat of (away.statistics || [])) {
    if (statsMap[stat.type]) {
      statsMap[stat.type].away = stat.value;
    }
  }

  return (
    <div className="py-4 px-2">
      {/* Team headers */}
      <div className="flex justify-between mb-6">
        <div className="flex items-center gap-2">
          {home.team?.logo && <img src={home.team.logo} alt="" className="w-6 h-6" />}
          <span className="text-sm font-semibold">{home.team?.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{away.team?.name}</span>
          {away.team?.logo && <img src={away.team.logo} alt="" className="w-6 h-6" />}
        </div>
      </div>

      {Object.entries(statsMap).map(([type, vals]) => (
        <StatBar
          key={type}
          label={statLabels[type] || type}
          home={vals.home ?? 0}
          away={vals.away ?? 0}
        />
      ))}
    </div>
  );
}
