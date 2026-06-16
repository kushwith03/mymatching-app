import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface ActivityMessage {
  id: string;
  activity_id: string;
  user_id: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  display_name: string;
  username: string;
  profile_photo_url: string | null;
  reply_to_id?: string | null;
  reply_to_content?: string | null;
  reply_to_display_name?: string | null;
}

export function useActivityMessages(activityId: string, enabled: boolean) {
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['activity-messages', activityId],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${activityId}/messages`);
      return data.messages as ActivityMessage[];
    },
    enabled: enabled && !!activityId,
    refetchInterval: 30000, // 30s polling
  });

  const postMutation = useMutation({
    mutationFn: async ({ content, replyToId }: { content: string, replyToId?: string | null }) => {
      const { data } = await api.post(`/activities/${activityId}/messages`, { content, reply_to_id: replyToId });
      return data.message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-messages', activityId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (msgId: string) => {
      await api.delete(`/messages/${msgId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-messages', activityId] });
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({ msgId, content }: { msgId: string, content: string }) => {
      const { data } = await api.patch(`/messages/${msgId}`, { content });
      return data.message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-messages', activityId] });
    },
  });

  const pinMutation = useMutation({
    mutationFn: async ({ msgId, isPinned }: { msgId: string, isPinned: boolean }) => {
      await api.patch(`/messages/${msgId}/pin`, { is_pinned: isPinned });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity-messages', activityId] });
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
