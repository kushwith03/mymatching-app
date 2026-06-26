import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post('/auth/forgot-password', { email });
      return data;
    },
  });
};

export const useResetPassword = (token: string | null) => {
  const navigate = useNavigate();
  
  return useMutation({
    mutationFn: async (newPassword: string) => {
      if (!token) throw new Error('Invalid or missing password reset token.');
      const { data } = await api.post('/auth/reset-password', { token, newPassword });
      return data;
    },
    onSuccess: () => {
      setTimeout(() => {
        navigate('/auth/login');
      }, 3000);
    },
  });
};
