import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useNavigate } from 'react-router-dom';

export function useInitiateDm() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (targetUserId: string) => {
      const { data } = await api.post('/dms/initiate', { targetUserId });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-dms'] });
      navigate(`/messages/dm/${data.roomId}`);
    },
  });
}
