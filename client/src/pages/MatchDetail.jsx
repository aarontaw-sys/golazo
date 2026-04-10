import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getMatchDetail } from '../services/api';
import { getMatchStatus } from '../utils/argentineDetector';
import { useMatchSocket } from '../hooks/useWebSocket';
import MatchTimeline from '../components/MatchTimeline';
import MatchStats from '../components/MatchStats';

const tabs = [
  { id: 'timeline', label: 'RESUMO' },
  { id: 'stats', label: 'ESTATÍSTICAS' },
  { id: 'lineups', label: 'ESCALAÇÕES' },
];

export default function MatchDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline');
  const { matchData } = useMatchSocket(id);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      try {
        const result = await getMatchDetail(id);
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [id]);

  // Update with live data
  useEffect(() => {
    if (matchData && data) {
      setData((prev) => ({ ...prev, fixture: matchData }));
    }
  }, [matchData]);

  // Set page title
  useEffect(() => {
    const match = data?.fixture;
    if (match?.teams) {
      document.title = `${match.teams.home.name} vs ${match.teams.away.name} - GOLAZO`;
    }
    return () => { document.title = 'GOLAZO - Resultados ao Vivo'; };
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-bg-card rounded-xl p-8 animate-pulse">
          <div className="h-8 bg-white/5 rounded w-60 mx-auto mb-4" />
          <div className="h-16 bg-white/5 rounded w-40 mx-auto mb-6" />
          <div className="h-4 bg-white/5 rounded w-48 mx-auto" />
        </div>
      </div>
    );
  }

  if (!data || !data.fixture) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 text-center">
        <p className="text-text-secondary">Jogo não encontrado</p>
      </div>
    );
  }

  const { fixture, events, lineups, statistics } = data;
  const match = fixture;
  const status = getMatchStatus(match);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto px-4 py-6"
    >
      {/* Match header */}
      <div className="bg-bg-card rounded-2xl border border-white/[0.06] p-6 md:p-8 mb-6">
        {/* League info */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {match.league?.logo && (
            <img src={match.league.logo} alt="" className="w-5 h-5 object-contain" />
          )}
          <span className="text-sm text-text-secondary">{match.league?.name}</span>
          {match.league?.round && (
            <span className="text-xs text-text-secondary/60">• {match.league.round}</span>
          )}
        </div>

        {/* Teams and score */}
        <div className="flex items-center justify-center gap-6 md:gap-10">
          {/* Home */}
          <div className="flex flex-col items-center gap-2 flex-1">
            {match.teams?.home?.logo && (
              <img src={match.teams.home.logo} alt="" className="w-14 h-14 md:w-20 md:h-20 object-contain" />
            )}
            <span className="text-sm md:text-base font-semibold text-center">{match.teams?.home?.name}</span>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center">
            <div className="text-4xl md:text-5xl font-bold flex items-center gap-3">
              <span>{match.goals?.home ?? '-'}</span>
              <span className="text-text-secondary text-2xl">:</span>
              <span>{match.goals?.away ?? '-'}</span>
            </div>
            {status.isLive ? (
              <span className="mt-2 text-sm font-semibold text-accent-live animate-pulse-live">
                ● AO VIVO {status.text}
              </span>
            ) : (
              <span className="mt-2 text-sm text-text-secondary">{status.text}</span>
            )}
          </div>

          {/* Away */}
          <div className="flex flex-col items-center gap-2 flex-1">
            {match.teams?.away?.logo && (
              <img src={match.teams.away.logo} alt="" className="w-14 h-14 md:w-20 md:h-20 object-contain" />
            )}
            <span className="text-sm md:text-base font-semibold text-center">{match.teams?.away?.name}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-bg-card rounded-xl p-1 border border-white/[0.06]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-accent-cyan/10 text-accent-cyan'
                : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="bg-bg-card rounded-xl border border-white/[0.06] p-4 md:p-6">
        {activeTab === 'timeline' && <MatchTimeline events={events} />}
        {activeTab === 'stats' && <MatchStats statistics={statistics} />}
        {activeTab === 'lineups' && <LineupsView lineups={lineups} />}
      </div>
    </motion.div>
  );
}

function LineupsView({ lineups }) {
  if (!lineups || lineups.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        Escalações não disponíveis
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {lineups.map((team) => (
        <div key={team.team?.id}>
          <div className="flex items-center gap-2 mb-4">
            {team.team?.logo && (
              <img src={team.team.logo} alt="" className="w-6 h-6 object-contain" />
            )}
            <h4 className="font-semibold text-text-primary">{team.team?.name}</h4>
            {team.formation && (
              <span className="text-xs text-text-secondary bg-white/5 px-2 py-0.5 rounded">
                {team.formation}
              </span>
            )}
          </div>

          <div className="mb-3">
            <h5 className="text-xs text-text-secondary uppercase tracking-wide mb-2">Titulares</h5>
            {(team.startXI || []).map((item, i) => (
              <PlayerRow key={i} player={item.player} />
            ))}
          </div>

          <div>
            <h5 className="text-xs text-text-secondary uppercase tracking-wide mb-2">Reservas</h5>
            {(team.substitutes || []).map((item, i) => (
              <PlayerRow key={i} player={item.player} isSub />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PlayerRow({ player, isSub }) {
  const isArgentine = player.nationality === 'Argentina';

  return (
    <div className={`flex items-center gap-2 py-1.5 px-2 rounded text-sm ${
      isArgentine ? 'bg-accent-argentina/5' : ''
    } ${isSub ? 'opacity-70' : ''}`}>
      <span className="w-6 text-center text-xs text-text-secondary font-mono">
        {player.number || '-'}
      </span>
      <span className="text-text-primary">{player.name}</span>
      {isArgentine && <span className="text-xs">🇦🇷</span>}
      {player.pos && (
        <span className="ml-auto text-xs text-text-secondary">{player.pos}</span>
      )}
    </div>
  );
}
