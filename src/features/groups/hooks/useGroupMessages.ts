import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { ActivityMessage } from "@/features/activities/hooks/useActivityMessages";

export function useGroupMessages(groupId: string, enabled: boolean) {
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["group-messages", groupId],
    queryFn: async () => {
      const { data } = await api.get(`/groups/${groupId}/messages`);
      return data.messages as ActivityMessage[];
    },
    enabled: enabled && !!groupId,
    refetchInterval: 5000, // 5s polling for active chat updates
  });

  const postMutation = useMutation({
    mutationFn: async (content: string) => {
      const { data } = await api.post(`/groups/${groupId}/messages`, {
        content,
      });
      return data.message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-messages", groupId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (msgId: string) => {
      await api.delete(`/messages/${msgId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-messages", groupId] });
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({
      msgId,
      content,
    }: {
      msgId: string;
      content: string;
    }) => {
      const { data } = await api.patch(`/messages/${msgId}`, { content });
      return data.message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-messages", groupId] });
    },
  });

  const pinMutation = useMutation({
    mutationFn: async ({
      msgId,
      isPinned,
    }: {
      msgId: string;
      isPinned: boolean;
    }) => {
      await api.patch(`/messages/${msgId}/pin`, { is_pinned: isPinned });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-messages", groupId] });
    },
  });

  return {
    messages,
    isLoading,
    postMessage: postMutation.mutate,
    deleteMessage: deleteMutation.mutate,
    editMessage: editMutation.mutate,
    togglePin: pinMutation.mutate,
    isPosting: postMutation.isPending,
  };
}
