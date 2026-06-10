import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export const useTrustProfile = (userId?: string) => {
  const loggedInUser = useAuthStore((state) => state.user);
  const targetId = userId || loggedInUser?.id;

  return useQuery({
    queryKey: ['trust-profile', targetId],
    queryFn: async () => {
      const { data } = await api.get(`/trust/${targetId === loggedInUser?.id ? 'me' : targetId}`);
      return data.profile;
    },
    enabled: !!targetId,
  });
};
