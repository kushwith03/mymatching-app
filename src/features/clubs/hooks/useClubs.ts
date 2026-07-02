import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

export interface CreateClubPayload {
  name: string;
  description: string;
  category: string;
  city: string;
  is_private: boolean;
  rules?: string;
  cover_image_url?: string;
  logo_url?: string;
}

export interface CreateClubPostPayload {
  content: string;
  is_announcement?: boolean;
}

export const useClubs = (search?: string, category?: string, city?: string) => {
  return useQuery({
    queryKey: ["clubs", search, category, city],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append("query", search);
      if (category) params.append("category", category);
      if (city) params.append("city", city);

      const { data } = await api.get(`/clubs?${params.toString()}`);
      return { clubs: data.clubs, total: data.total }; // Support pagination and total count
    },
  });
};

export const useMyClubs = () => {
  return useQuery({
    queryKey: ["clubs", "me"],
    queryFn: async () => {
      const { data } = await api.get("/clubs/me");
      return data.clubs;
    },
  });
};

export const useClub = (idOrSlug: string) => {
  return useQuery({
    queryKey: ["clubs", idOrSlug],
    queryFn: async () => {
      const { data } = await api.get(`/clubs/${idOrSlug}`);
      return data.club;
    },
    enabled: !!idOrSlug,
  });
};

export const useClubMembers = (clubId: string) => {
  return useQuery({
    queryKey: ["clubs", clubId, "members"],
    queryFn: async () => {
      const { data } = await api.get(`/clubs/${clubId}/members`);
      return data.members;
    },
    enabled: !!clubId,
  });
};

export const useClubFeed = (clubId: string) => {
  return useQuery({
    queryKey: ["clubs", clubId, "feed"],
    queryFn: async () => {
      const { data } = await api.get(`/clubs/${clubId}/feed`);
      return data.posts;
    },
    enabled: !!clubId,
  });
};

export const useClubActivities = (clubId: string) => {
  return useQuery({
    queryKey: ["clubs", clubId, "activities"],
    queryFn: async () => {
      const { data } = await api.get(`/clubs/${clubId}/activities`);
      return data.activities;
    },
    enabled: !!clubId,
  });
};

export const useCreateClub = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateClubPayload) => {
      const { data } = await api.post("/clubs", payload);
      return data.club;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clubs"] });
    },
  });
};

export const useJoinClub = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clubId: string) => {
      const { data } = await api.post(`/clubs/${clubId}/join`);
      return data.member;
    },
    onSuccess: (_, clubId) => {
      queryClient.invalidateQueries({ queryKey: ["clubs", "me"] });
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
    },
  });
};

export const useApproveClubMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      clubId,
      userId,
    }: {
      clubId: string;
      userId: string;
    }) => {
      const { data } = await api.post(
        `/clubs/${clubId}/members/${userId}/approve`,
      );
      return data.member;
    },
    onSuccess: (_, { clubId }) => {
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
    },
  });
};

export const useCreateClubPost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      clubId,
      payload,
    }: {
      clubId: string;
      payload: CreateClubPostPayload;
    }) => {
      const { data } = await api.post(`/clubs/${clubId}/feed`, payload);
      return data.post;
    },
    onSuccess: (_, { clubId }) => {
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "feed"] });
    },
  });
};
