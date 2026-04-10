import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function AnimatedNumber({ value, duration = 1.5 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = parseInt(value) || 0;
    if (target === 0) { setDisplay(0); return; }

    let start = 0;
    const step = Math.max(1, Math.ceil(target / (duration * 60)));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setDisplay(target);
        clearInterval(timer);
      } else {
        setDisplay(start);
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{display}</span>;
}

export default function DashboardStats({ stats }) {
  const cards = [
    { icon: '⚽', label: 'Gols de argentinos hoje', value: stats.total_goals, color: 'accent-gold' },
    { icon: '🌍', label: 'Países onde marcaram', value: stats.countries, color: 'accent-cyan' },
    { icon: '🏆', label: 'Ligas com gols', value: stats.leagues, color: 'accent-argentina' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-bg-card rounded-xl border border-white/[0.06] p-5 text-center"
        >
          <div className="text-2xl mb-2">{card.icon}</div>
          <div className={`text-3xl font-bold text-${card.color}`}>
            <AnimatedNumber value={card.value} />
          </div>
          <div className="text-sm text-text-secondary mt-1">{card.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
