import { useState, useEffect } from 'react';
import { getLiveMatches } from '../services/api';

export function useLiveMatches() {
  const [leagues, setLeagues] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchLive() {
    try {
      const data = await getLiveMatches();
      setLeagues(data.leagues || []);
      setTotal(data.total || 0);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 60000);
    return () => clearInterval(interval);
  }, []);

  return { leagues, total, loading, error, refetch: fetchLive };
}
