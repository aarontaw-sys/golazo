import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function GoalAlert({ goal, onDismiss }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (goal?.match_id) {
      navigate(`/match/${goal.match_id}`);
    }
    onDismiss();
  };

  return (
    <AnimatePresence>
      {goal && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-16 left-0 right-0 z-40 flex justify-center px-4"
        >
          <div
            onClick={handleClick}
            className="relative max-w-2xl w-full cursor-pointer overflow-hidden rounded-xl shadow-2xl"
          >
            {/* Argentina gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#75AADB] via-white/20 to-[#75AADB] opacity-20" />
            <div className="relative bg-bg-card/95 backdrop-blur-sm border border-accent-argentina/30 rounded-xl px-6 py-4">
              <div className="flex items-center gap-4">
                <div className="text-3xl animate-shake-flag">🇦🇷</div>
                <div className="flex-1">
                  <div className="text-accent-gold font-bold text-sm uppercase tracking-wide">
                    GOL ARGENTINO! ⚽
                  </div>
                  <div className="text-text-primary font-semibold mt-0.5">
                    {goal.player_name}
                    <span className="text-text-secondary font-normal"> — </span>
                    {goal.team_name} {goal.match_score}
                  </div>
                  <div className="text-text-secondary text-xs mt-0.5">
                    {goal.league_name} • {goal.minute}
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onDismiss(); }}
                  className="text-text-secondary hover:text-text-primary p-1"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
