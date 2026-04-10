import MatchCard from './MatchCard';

export default function LiveMatch({ league, matches }) {
  return (
    <div className="mb-6">
      {/* League header */}
      <div className="flex items-center gap-3 mb-3 px-1">
        {league?.logo && (
          <img src={league.logo} alt="" className="w-5 h-5 object-contain" />
        )}
        <div>
          <h3 className="text-sm font-semibold text-text-primary">{league?.name}</h3>
          <span className="text-xs text-text-secondary">{league?.country}</span>
        </div>
        {league?.flag && (
          <img src={league.flag} alt="" className="w-4 h-3 object-contain ml-1" />
        )}
      </div>

      {/* Matches */}
      <div className="flex flex-col gap-2">
        {matches.map((match) => (
          <MatchCard key={match.fixture?.id} match={match} />
        ))}
      </div>
    </div>
  );
}
