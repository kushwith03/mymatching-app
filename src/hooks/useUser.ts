import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export const useUser = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        return data.user;
      } catch (error) {
        setUser(null);
        throw error;
      }
    },
    retry: false,
    enabled: !!user, // Only fetch if we think we are logged in (to hydrate/verify)
  });
};
