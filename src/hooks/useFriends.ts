import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";

export type FriendshipStatus = "PENDING" | "ACCEPTED" | "BLOCKED";

export interface FriendProfile {
  user_id: string;
  display_name: string;
  username: string;
  profile_photo_url: string | null;
  reliability_score: number;
  identity_tier: number;
  status: FriendshipStatus | null;
  friendship_action_user_id?: string | null;
  created_at?: string;
}

export const useFriends = () => {
  return useQuery({
    queryKey: ["friends"],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get("/friends");
      return response.data.friends;
    },
  });
};

export const useSearchUsers = (query: string) => {
  return useQuery({
    queryKey: ["users", "search", query],
    queryFn: async (): Promise<FriendProfile[]> => {
      if (!query || query.length < 2) return [];
      const response = await api.get(
        `/users/search?q=${encodeURIComponent(query)}`,
      );
      // Map properties from the global search to match FriendProfile interface
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return response.data.users.map((u: any) => ({
        ...u,
        status: u.friendship_status || null,
        friendship_action_user_id: u.friendship_action_user_id || null,
      }));
    },
    enabled: query.length >= 2,
  });
};

export const useFriendRequests = () => {
  return useQuery({
    queryKey: ["friend-requests"],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get("/friends/requests");
      return response.data.requests;
    },
  });
};

export const useMutualFriends = (targetUserId: string) => {
  return useQuery({
    queryKey: ["friends", "mutual", targetUserId],
    queryFn: async (): Promise<FriendProfile[]> => {
      const response = await api.get(`/friends/${targetUserId}/mutual`);
      return response.data.mutuals;
    },
    enabled: !!targetUserId,
  });
};

export const useFriendshipStatus = (targetUserId: string) => {
  return useQuery({
    queryKey: ["friends", "status", targetUserId],
    queryFn: async () => {
      const response = await api.get(`/friends/${targetUserId}/status`);
      return response.data.status;
    },
    enabled: !!targetUserId,
  });
};

export const useSendFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetUserId: string) => {
      const response = await api.post(`/friends/${targetUserId}/request`);
      return response.data;
    },
    onSuccess: (_, targetUserId) => {
      queryClient.invalidateQueries({
        queryKey: ["friends", "status", targetUserId],
      });
    },
  });
};

export const useAcceptFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requesterUserId: string) => {
      const response = await api.post(`/friends/${requesterUserId}/accept`);
      return response.data;
    },
    onSuccess: (_, requesterUserId) => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: ["friend-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["friends", "status", requesterUserId],
      });
    },
  });
};

export const useRemoveFriend = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (friendUserId: string) => {
      const response = await api.delete(`/friends/${friendUserId}`);
      return response.data;
    },
    onSuccess: (_, friendUserId) => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({
        queryKey: ["friends", "status", friendUserId],
      });
    },
  });
};
