import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMatches, getArgentineStats } from '../services/api';
import LiveMatch from '../components/LiveMatch';
import DashboardStats from '../components/DashboardStats';

export default function Home() {
  const [leagues, setLeagues] = useState([]);
  const [stats, setStats] = useState({ total_goals: 0, countries: 0, leagues: 0 });
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setVisibleCount(10);
      try {
        const [matchData, statsData] = await Promise.all([
          getMatches(date).catch(() => ({ leagues: [], isDemo: true })),
          getArgentineStats().catch(() => ({ total_goals: 0, countries: 0, leagues: 0 })),
        ]);
        setLeagues(matchData.leagues || []);
        setStats(statsData);
        setIsDemo(!!matchData.isDemo);
      } catch {
        // fallback already handled
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [date]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto px-4 py-6"
    >
      {/* Hero - Argentine counter */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl mb-8"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#75AADB] via-white/10 to-[#75AADB] opacity-10" />
        <div className="relative bg-bg-card border border-accent-argentina/20 rounded-2xl p-6 md:p-8 text-center">
          <h1 className="text-xl md:text-2xl font-bold text-text-primary mb-2">
            🇦🇷 ARGENTINOS MARCANDO PELO MUNDO
          </h1>
          <div className="mt-4">
            <DashboardStats stats={stats} />
          </div>
        </div>
      </motion.div>

      {/* Demo mode banner */}
      {isDemo && (
        <div className="mb-4 bg-accent-gold/10 border border-accent-gold/30 rounded-xl px-4 py-3 text-sm text-accent-gold">
          Modo demonstração — o limite diário da API gratuita (100 requests) foi atingido. Os dados abaixo são ilustrativos. O limite reseta à meia-noite UTC.
        </div>
      )}

      {/* Date selector */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => {
            const d = new Date(date);
            d.setDate(d.getDate() - 1);
            setDate(d.toISOString().split('T')[0]);
          }}
          className="p-2 rounded-lg bg-bg-card border border-white/[0.06] text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          ←
        </button>
        <div className="flex-1 text-center">
          <span className="text-sm font-semibold text-text-primary">
            {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </span>
        </div>
        <button
          onClick={() => {
            const d = new Date(date);
            d.setDate(d.getDate() + 1);
            const today = new Date().toISOString().split('T')[0];
            if (d.toISOString().split('T')[0] <= today) {
              setDate(d.toISOString().split('T')[0]);
            }
          }}
          className="p-2 rounded-lg bg-bg-card border border-white/[0.06] text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          →
        </button>
      </div>

      {/* Matches by league */}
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
      ) : leagues.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">⚽</div>
          <p className="text-text-secondary">Nenhum jogo encontrado para esta data.</p>
          <p className="text-text-secondary text-sm mt-1">
            Verifique se a API esportiva está configurada no arquivo .env
          </p>
        </div>
      ) : (
        <div>
          {leagues.slice(0, visibleCount).map((group) => (
            <LiveMatch
              key={group.league?.id}
              league={group.league}
              matches={group.matches}
            />
          ))}
          {visibleCount < leagues.length && (
            <button
              onClick={() => setVisibleCount((c) => c + 10)}
              className="w-full py-3 mt-4 bg-bg-card border border-white/[0.06] rounded-xl text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors text-sm font-semibold"
            >
              Carregar mais ligas ({leagues.length - visibleCount} restantes)
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
