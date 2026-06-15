import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'BLOCKED';

export interface FriendProfile {
  user_id: string;
  display_name: string;
  username: string;
  profile_photo_url: string | null;
  reliability_score: number;
  identity_tier: number;
  status: FriendshipStatus;
  created_at: string;
}

export const useFriends = () => {
  return useQuery({
    queryKey: ['friends'],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get('/v1/friends');
      return response.data.friends;
    },
  });
};

export const useFriendRequests = () => {
  return useQuery({
    queryKey: ['friend-requests'],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get('/v1/friends/requests');
      return response.data.requests;
    },
  });
};

export const useMutualFriends = (targetUserId: string) => {
  return useQuery({
    queryKey: ['friends', 'mutual', targetUserId],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get(`/v1/friends/mutual/${targetUserId}`);
      return response.data.mutuals;
    },
    enabled: !!targetUserId,
  });
};

export const useFriendshipStatus = (targetUserId: string) => {
  return useQuery({
    queryKey: ['friends', 'status', targetUserId],
    queryFn: async () => {
      const response = await api.get(`/v1/friends/status/${targetUserId}`);
      return response.data.status;
    },
    enabled: !!targetUserId,
  });
};

export const useSendFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetUserId: string) => {
      const response = await api.post(`/v1/friends/request/${targetUserId}`);
      return response.data;
    },
    onSuccess: (_, targetUserId) => {
      queryClient.invalidateQueries({ queryKey: ['friends', 'status', targetUserId] });
    },
  });
};

export const useAcceptFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requesterUserId: string) => {
      const response = await api.post(`/v1/friends/accept/${requesterUserId}`);
      return response.data;
    },
    onSuccess: (_, requesterUserId) => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
      queryClient.invalidateQueries({ queryKey: ['friends', 'status', requesterUserId] });
    },
  });
};

export const useRemoveFriend = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (friendUserId: string) => {
      const response = await api.delete(`/v1/friends/${friendUserId}`);
      return response.data;
    },
    onSuccess: (_, friendUserId) => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friends', 'status', friendUserId] });
    },
  });
};
