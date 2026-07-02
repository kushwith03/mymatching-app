import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";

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
  deleted_at?: string | null;
}

export function useActivityMessages(activityId: string, enabled: boolean) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["activity-messages", activityId],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${activityId}/messages`);
      return {
        messages: data.messages as ActivityMessage[],
        roomId: data.roomId as string,
      };
    },
    enabled: enabled && !!activityId,
  });

  const socket = useSocket();

  useEffect(() => {
    if (!socket || !activityId || !enabled || !data?.roomId) return;

    // Join the room for this activity using the actual chat_room ID
    const roomName = data.roomId;
    socket.emit("join_room", roomName);

    const handleNewMessage = (newMessage: ActivityMessage) => {
      // Optimistically add to React Query cache
      queryClient.setQueryData(
        ["activity-messages", activityId],
        (
          oldData: { messages: ActivityMessage[]; roomId: string } | undefined,
        ) => {
          if (!oldData) return { messages: [newMessage], roomId: roomName };
          if (oldData.messages.find((m) => m.id === newMessage.id))
            return oldData;
          return { ...oldData, messages: [...oldData.messages, newMessage] };
        },
      );
    };

    const handleMessageDeleted = (deletedMsgId: string) => {
      queryClient.setQueryData(
        ["activity-messages", activityId],
        (oldData: { messages: ActivityMessage[]; roomId: string } | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            messages: oldData.messages.map((m) =>
              m.id === deletedMsgId
                ? { ...m, deleted_at: new Date().toISOString() }
                : m
            ),
          };
        }
      );
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_deleted", handleMessageDeleted);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_deleted", handleMessageDeleted);
      socket.emit("leave_room", roomName);
    };
  }, [socket, activityId, enabled, queryClient]);

  const postMutation = useMutation({
    mutationFn: async ({
      content,
      replyToId,
    }: {
      content: string;
      replyToId?: string | null;
    }) => {
      const { data } = await api.post(`/activities/${activityId}/messages`, {
        content,
        reply_to_id: replyToId,
      });
      return data.message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activity-messages", activityId],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (msgId: string) => {
      await api.delete(`/messages/${msgId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activity-messages", activityId],
      });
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
      queryClient.invalidateQueries({
        queryKey: ["activity-messages", activityId],
      });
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
      queryClient.invalidateQueries({
        queryKey: ["activity-messages", activityId],
      });
    },
  });

  return {
    messages: data?.messages || [],
    isLoading,
    postMessage: postMutation.mutate,
    deleteMessage: deleteMutation.mutate,
    editMessage: editMutation.mutate,
    togglePin: pinMutation.mutate,
    isPosting: postMutation.isPending,
  };
}
