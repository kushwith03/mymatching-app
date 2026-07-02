import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Group, GroupDetails, CreateGroupDTO } from "@/types/group";

export const useGroups = (searchQuery?: string) => {
  return useQuery<Group[]>({
    queryKey: ["groups", searchQuery],
    queryFn: async () => {
      const { data } = await api.get("/groups", {
        params: searchQuery ? { query: searchQuery } : {},
      });
      return data.groups;
    },
  });
};

export const useMyGroups = () => {
  return useQuery<Group[]>({
    queryKey: ["my-groups"],
    queryFn: async () => {
      const { data } = await api.get("/groups/me");
      return data.groups;
    },
  });
};

export const useGroupDetails = (groupId: string) => {
  return useQuery<GroupDetails>({
    queryKey: ["group-details", groupId],
    queryFn: async () => {
      const { data } = await api.get(`/groups/${groupId}`);
      return data;
    },
    enabled: !!groupId,
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newGroup: CreateGroupDTO) => {
      const { data } = await api.post("/groups", newGroup);
      return data.group;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
    },
  });
};

export const useJoinGroup = (boundGroupId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dynamicGroupId?: string) => {
      const id = dynamicGroupId || boundGroupId;
      if (!id) throw new Error("Group ID is required");
      const { data } = await api.post(`/groups/${id}/join`);
      return data.membership;
    },
    onSuccess: (_, dynamicGroupId) => {
      const id = dynamicGroupId || boundGroupId;
      if (id) {
        queryClient.invalidateQueries({ queryKey: ["group-details", id] });
      }
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useLeaveGroup = (boundGroupId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dynamicGroupId?: string) => {
      const id = dynamicGroupId || boundGroupId;
      if (!id) throw new Error("Group ID is required");
      const { data } = await api.post(`/groups/${id}/leave`);
      return data;
    },
    onSuccess: (_, dynamicGroupId) => {
      const id = dynamicGroupId || boundGroupId;
      if (id) {
        queryClient.invalidateQueries({ queryKey: ["group-details", id] });
      }
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useKickMember = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await api.delete(`/groups/${groupId}/members/${userId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-details", groupId] });
    },
  });
};

export const useUpdateMemberRole = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string;
      role: "ADMIN" | "MEMBER";
    }) => {
      const { data } = await api.patch(
        `/groups/${groupId}/members/${userId}/role`,
        { role },
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-details", groupId] });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: string) => {
      const { data } = await api.delete(`/groups/${groupId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
    },
  });
};
