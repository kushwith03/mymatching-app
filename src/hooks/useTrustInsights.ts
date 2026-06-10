import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export const useTrustOutcomes = () => {
  return useQuery({
    queryKey: ['trust-outcomes'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me/outcomes');
      return data.outcomes;
    },
  });
};

export const useTrustRestrictions = () => {
  return useQuery({
    queryKey: ['trust-restrictions'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me/restrictions');
      return data.restrictions;
    },
  });
};
