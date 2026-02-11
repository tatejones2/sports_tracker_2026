import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';

const API_BASE = import.meta.env.DEV ? 'http://localhost:3001' : '';

export function useScores(league, selectedDate) {
  return useQuery({
    queryKey: ['scores', league, selectedDate],
    queryFn: async () => {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const { data } = await axios.get(`${API_BASE}/api/scores/${league}?date=${dateStr}`);
      return data.games || [];
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 25000, // Data is stale after 25 seconds
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

export function useAllScores() {
  return useQuery({
    queryKey: ['all-scores'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE}/api/scores`);
      return data.data || {};
    },
    refetchInterval: 30000,
    staleTime: 25000,
    retry: 2,
  });
}
