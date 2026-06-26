import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export const useLogout = () => {
  const logoutStore = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      logoutStore();
      queryClient.clear();
      navigate('/auth/login');
    },
    onError: (error) => {
      console.error('Logout failed', error);
      // Even if API fails (e.g. network error), we should probably clear local state
      logoutStore();
      queryClient.clear();
      navigate('/auth/login');
    },
  });
};
