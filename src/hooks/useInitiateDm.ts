import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';

export const useInitiateDm = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (targetUserId: string) => {
      const response = await api.post('/dms/initiate', { targetUserId });
      return response.data; // { roomId: string }
    },
    onSuccess: (data) => {
      // Invalidate the DM list so the inbox shows the new DM
      queryClient.invalidateQueries({ queryKey: ['my-dms'] });
      // Navigate straight into the DM room
      navigate(`/messages/dm/${data.roomId}`);
    },
  });
};
