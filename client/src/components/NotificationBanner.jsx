import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationBanner({ message, type = 'info', visible, onDismiss }) {
  const colors = {
    info: 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan',
    success: 'bg-green-500/10 border-green-500/30 text-green-400',
    warning: 'bg-accent-gold/10 border-accent-gold/30 text-accent-gold',
    error: 'bg-accent-live/10 border-accent-live/30 text-accent-live',
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`border rounded-lg px-4 py-3 mb-4 flex items-center justify-between ${colors[type]}`}
        >
          <span className="text-sm">{message}</span>
          {onDismiss && (
            <button onClick={onDismiss} className="ml-3 opacity-60 hover:opacity-100">✕</button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
