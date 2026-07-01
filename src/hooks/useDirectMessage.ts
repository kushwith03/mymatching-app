import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";

export function useDirectMessage(roomId: string | undefined) {
  const [newMessage, setNewMessage] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; display_name: string } | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const socket = useSocket();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["dm-messages", roomId],
    queryFn: async () => {
      const { data } = await api.get(`/dms/${roomId}/messages`);
      return data.data;
    },
    enabled: !!roomId,
  });

  useEffect(() => {
    if (!roomId || !socket) return;

    // Join the room for this DM
    socket.emit("join_room", roomId);

    const handleNewMessage = (msg: any) => {
      queryClient.setQueryData(["dm-messages", roomId], (old: any) => {
        if (!old) return [msg];
        if (old.find((m: any) => m.id === msg.id)) return old;
        return [...old, msg];
      });
    };

    const handleMessageDeleted = (deletedMsgId: string) => {
      queryClient.setQueryData(["dm-messages", roomId], (old: any) => {
        if (!old) return [];
        return old.map((m: any) =>
          m.id === deletedMsgId ? { ...m, deleted_at: new Date().toISOString() } : m
        );
      });
    };

    const handleMessageEdited = (editedMsg: { id: string; content: string; updated_at: string }) => {
      queryClient.setQueryData(["dm-messages", roomId], (old: any) => {
        if (!old) return [];
        return old.map((m: any) =>
          m.id === editedMsg.id ? { ...m, content: editedMsg.content, updated_at: editedMsg.updated_at } : m
        );
      });
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_deleted", handleMessageDeleted);
    socket.on("message_edited", handleMessageEdited);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_deleted", handleMessageDeleted);
      socket.off("message_edited", handleMessageEdited);
      socket.emit("leave_room", roomId);
    };
  }, [roomId, queryClient, socket]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const { data } = await api.post(`/dms/${roomId}/messages`, {
        content,
        reply_to_id: replyTo?.id,
      });
      return data;
    },
    onSuccess: () => {
      setNewMessage("");
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ["dm-messages", roomId] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (msgId: string) => {
      await api.delete(`/dms/${roomId}/messages/${msgId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dm-messages", roomId] });
      setActiveMenuId(null);
    },
  });

  const editMessageMutation = useMutation({
    mutationFn: async ({ messageId, content }: { messageId: string; content: string }) => {
      const { data } = await api.put(`/dms/${roomId}/messages/${messageId}`, { content });
      return data;
    },
    onSuccess: () => {
      setNewMessage("");
      setEditingMessageId(null);
      queryClient.invalidateQueries({ queryKey: ["dm-messages", roomId] });
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (editingMessageId) {
      editMessageMutation.mutate({ messageId: editingMessageId, content: newMessage });
    } else {
      sendMessageMutation.mutate(newMessage);
    }
  };

  return {
    messages,
    isLoading,
    newMessage,
    setNewMessage,
    replyTo,
    setReplyTo,
    editingMessageId,
    setEditingMessageId,
    activeMenuId,
    setActiveMenuId,
    handleSend,
    sendMessageMutation,
    editMessageMutation,
    deleteMessageMutation
  };
}
