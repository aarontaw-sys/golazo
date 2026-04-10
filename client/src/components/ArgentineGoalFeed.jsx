import ArgentineGoalCard from './ArgentineGoalCard';

export default function ArgentineGoalFeed({ goals }) {
  if (!goals || goals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">🇦🇷</div>
        <p className="text-text-secondary">
          Nenhum gol de argentino no exterior registrado hoje.
        </p>
        <p className="text-text-secondary text-sm mt-1">
          Os gols aparecem aqui automaticamente quando acontecem.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {goals.map((goal, i) => (
        <ArgentineGoalCard key={goal.id || i} goal={goal} index={i} />
      ))}
    </div>
  );
}
