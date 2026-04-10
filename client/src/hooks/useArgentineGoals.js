import { useState, useEffect } from 'react';
import { getArgentineGoals, getArgentineStats, getArgentineRanking, getArgentineCountries } from '../services/api';

export function useArgentineGoals() {
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({ total_goals: 0, countries: 0, leagues: 0 });
  const [ranking, setRanking] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchAll() {
    try {
      const [goalsData, statsData, rankingData, countriesData] = await Promise.all([
        getArgentineGoals().catch(() => ({ goals: [] })),
        getArgentineStats().catch(() => ({ total_goals: 0, countries: 0, leagues: 0 })),
        getArgentineRanking().catch(() => ({ ranking: [] })),
        getArgentineCountries().catch(() => ({ countries: [] })),
      ]);

      setGoals(goalsData.goals || []);
      setStats(statsData);
      setRanking(rankingData.ranking || []);
      setCountries(countriesData.countries || []);
    } catch (err) {
      console.error('Failed to fetch argentine data:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 120000);
    return () => clearInterval(interval);
  }, []);

  return { goals, stats, ranking, countries, loading, refetch: fetchAll };
}
