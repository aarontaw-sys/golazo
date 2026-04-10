import { motion } from 'framer-motion';
import { useArgentineGoals } from '../hooks/useArgentineGoals';
import DashboardStats from '../components/DashboardStats';
import ArgentineGoalFeed from '../components/ArgentineGoalFeed';
import ArgentineWorldMap from '../components/ArgentineWorldMap';
import ArgentineRanking from '../components/ArgentineRanking';

export default function ArgentinosPage() {
  const { goals, stats, ranking, countries, loading } = useArgentineGoals();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-6xl mx-auto px-4 py-6"
    >
      {/* Page header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
          🇦🇷 Argentinos pelo Mundo
        </h1>
        <p className="text-text-secondary mt-2">
          Gols de argentinos em ligas estrangeiras — atualizado em tempo real
        </p>
      </div>

      {/* Dashboard stats */}
      <div className="mb-8">
        <DashboardStats stats={stats} />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-bg-card rounded-xl p-6 animate-pulse">
              <div className="h-16 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content: goal feed */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-text-primary mb-4">⚽ Gols de Hoje</h2>
              <ArgentineGoalFeed goals={goals} />
            </div>

            {/* World map */}
            <ArgentineWorldMap countries={countries} />
          </div>

          {/* Sidebar: ranking */}
          <div className="space-y-6">
            <ArgentineRanking ranking={ranking} />

            {/* Quick stats sidebar */}
            <div className="bg-bg-card rounded-xl border border-white/[0.06] p-4">
              <h3 className="text-sm font-bold text-text-primary mb-3 uppercase tracking-wide">
                Países com gols hoje
              </h3>
              {countries.length === 0 ? (
                <p className="text-text-secondary text-sm">Nenhum gol registrado hoje</p>
              ) : (
                <div className="space-y-2">
                  {countries.map((c) => (
                    <div key={c.country} className="flex items-center justify-between text-sm">
                      <span className="text-text-primary">{c.country}</span>
                      <span className="text-accent-gold font-semibold">{c.goals} ⚽</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
