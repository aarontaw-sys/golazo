import { motion } from 'framer-motion';

function EventIcon({ type, detail }) {
  if (type === 'Goal') {
    if (detail === 'Own Goal') return <span>🔴</span>;
    if (detail === 'Penalty') return <span>⚽🅿️</span>;
    return <span>⚽</span>;
  }
  if (type === 'Card') {
    return detail === 'Yellow Card' ? <span>🟨</span> : <span>🟥</span>;
  }
  if (type === 'subst') return <span>🔄</span>;
  if (type === 'Var') return <span>📺</span>;
  return <span>📋</span>;
}

function EventLabel({ event }) {
  const { type, detail, player, assist } = event;

  if (type === 'Goal') {
    return (
      <div>
        <span className="font-semibold text-accent-gold">Gol</span>
        <span className="text-text-primary"> — {player?.name}</span>
        {player?.nationality === 'Argentina' && <span className="ml-1">🇦🇷</span>}
        {assist?.name && (
          <span className="text-text-secondary text-xs ml-1">(assist: {assist.name})</span>
        )}
        {detail === 'Own Goal' && <span className="text-accent-live text-xs ml-1">(contra)</span>}
        {detail === 'Penalty' && <span className="text-text-secondary text-xs ml-1">(pênalti)</span>}
      </div>
    );
  }

  if (type === 'Card') {
    return (
      <div>
        <span className={detail === 'Yellow Card' ? 'text-yellow-400' : 'text-red-500'}>
          {detail === 'Yellow Card' ? 'Cartão amarelo' : 'Cartão vermelho'}
        </span>
        <span className="text-text-primary"> — {player?.name}</span>
      </div>
    );
  }

  if (type === 'subst') {
    return (
      <div>
        <span className="text-text-secondary">Substituição</span>
        <span className="text-red-400"> — {player?.name}</span>
        <span className="text-text-secondary"> → </span>
        <span className="text-green-400">{assist?.name}</span>
      </div>
    );
  }

  return (
    <div>
      <span className="text-text-secondary">{detail || type}</span>
      {player?.name && <span className="text-text-primary"> — {player.name}</span>}
    </div>
  );
}

export default function MatchTimeline({ events }) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        Nenhum evento registrado
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[52px] top-0 bottom-0 w-px bg-white/10" />

        {events.map((event, i) => (
          <motion.div
            key={`${event.time?.elapsed}-${event.player?.id}-${i}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 mb-4 relative"
          >
            {/* Minute */}
            <div className="w-10 text-right text-sm font-semibold text-accent-cyan flex-shrink-0">
              {event.time?.elapsed}'
              {event.time?.extra && <span className="text-xs">+{event.time.extra}</span>}
            </div>

            {/* Icon dot */}
            <div className="w-6 h-6 flex items-center justify-center flex-shrink-0 z-10 bg-bg-primary rounded-full">
              <EventIcon type={event.type} detail={event.detail} />
            </div>

            {/* Label */}
            <div className="flex-1 text-sm pt-0.5">
              <EventLabel event={event} />
            </div>

            {/* Team badge */}
            {event.team?.logo && (
              <img src={event.team.logo} alt="" className="w-5 h-5 object-contain flex-shrink-0 mt-0.5" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
