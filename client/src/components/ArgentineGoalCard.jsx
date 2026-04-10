import { motion } from 'framer-motion';
import { useState } from 'react';
import VideoPlayer from './VideoPlayer';

export default function ArgentineGoalCard({ goal, index }) {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="bg-bg-card rounded-xl border border-white/[0.06] border-l-4 border-l-accent-argentina hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Player photo */}
          <div className="flex-shrink-0">
            {goal.player_photo ? (
              <img
                src={goal.player_photo}
                alt={goal.player_name}
                className="w-14 h-14 rounded-full object-cover border-2 border-accent-argentina/30"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-accent-argentina/20 flex items-center justify-center text-2xl">
                🇦🇷
              </div>
            )}
          </div>

          {/* Goal info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-text-primary truncate">{goal.player_name}</h4>
              <span className="text-sm">🇦🇷</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              {goal.team_logo && (
                <img src={goal.team_logo} alt="" className="w-4 h-4 object-contain" />
              )}
              <span className="text-sm text-accent-cyan">{goal.team_name}</span>
            </div>
            <div className="mt-2 text-sm">
              <span className="text-accent-gold font-semibold">⚽ Gol aos {goal.minute}</span>
            </div>
            <div className="mt-1 text-sm text-text-secondary">
              {goal.team_name}{' '}
              <span className="text-text-primary font-semibold">{goal.match_score}</span>{' '}
              {goal.opponent_name}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
              {goal.league_logo && (
                <img src={goal.league_logo} alt="" className="w-3.5 h-3.5 object-contain" />
              )}
              <span>🏆 {goal.league_name}</span>
            </div>
          </div>
        </div>

        {/* Video button */}
        {goal.video_url && (
          <button
            onClick={() => setShowVideo(!showVideo)}
            className="mt-3 w-full bg-accent-argentina/10 hover:bg-accent-argentina/20 text-accent-argentina font-semibold text-sm py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {showVideo ? '⏹️ Fechar vídeo' : '▶️ Ver gol'}
          </button>
        )}
      </div>

      {/* Video player */}
      {showVideo && goal.video_url && (
        <VideoPlayer url={goal.video_url} />
      )}
    </motion.div>
  );
}
