import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { useSocket } from "@/hooks/useSocket";
import {
  listDatingChatRooms,
  getDatingMessages,
  sendDatingMessage,
  markDatingChatSeen,
  DatingChatMessage,
} from "@/features/dating/api/datingApi";
import { ShieldCheck } from "lucide-react";
import { DatingChatHeader } from "./DatingChatHeader";
import { DatingChatMessages } from "./DatingChatMessages";
import { DatingChatInput } from "./DatingChatInput";
import { DatingChatSidebar } from "./DatingChatSidebar";

interface DatingChatScreenProps {
  initialRoomId?: string | null;
  onSelectRoom?: (roomId: string | null) => void;
}

export const DatingChatScreen: React.FC<DatingChatScreenProps> = ({
  initialRoomId,
  onSelectRoom,
}) => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const socket = useSocket();

  const [activeRoomId, setActiveRoomId] = useState<string | null>(
    initialRoomId || null,
  );
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialRoomId) {
      setActiveRoomId(initialRoomId);
    }
  }, [initialRoomId]);

  const { data: rooms = [], isLoading: isLoadingRooms } = useQuery({
    queryKey: ["dating-chat-rooms"],
    queryFn: listDatingChatRooms,
    refetchInterval: 10000,
  });

  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ["dating-chat-messages", activeRoomId],
    queryFn: () =>
      activeRoomId ? getDatingMessages(activeRoomId) : Promise.resolve([]),
    enabled: !!activeRoomId,
  });

  const activeRoomSummary = rooms.find((r) => r.room_id === activeRoomId);

  useEffect(() => {
    if (activeRoomId && messages.length > 0) {
      markDatingChatSeen(activeRoomId).then(() => {
        queryClient.invalidateQueries({ queryKey: ["dating-chat-rooms"] });
      });
    }
  }, [activeRoomId, messages.length, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  useEffect(() => {
    if (!activeRoomId || !socket) return;

    socket.emit("join_room", activeRoomId);

    const handleNewMessage = (msg: DatingChatMessage) => {
      queryClient.setQueryData(
        ["dating-chat-messages", activeRoomId],
        (old: DatingChatMessage[] = []) => {
          if (old.some((m) => m.id === msg.id)) return old;
          return [...old, msg];
        },
      );
      queryClient.invalidateQueries({ queryKey: ["dating-chat-rooms"] });
      markDatingChatSeen(activeRoomId);
    };

    const handleTypingUpdate = (data: {
      roomId: string;
      userId: string;
      isTyping: boolean;
    }) => {
      if (data.roomId === activeRoomId && data.userId !== user?.id) {
        setIsTyping(data.isTyping);
      }
    };

    const handleMessagesSeen = (data: { roomId: string }) => {
      if (data.roomId === activeRoomId) {
        queryClient.setQueryData(
          ["dating-chat-messages", activeRoomId],
          (old: DatingChatMessage[] = []) => {
            return old.map((m) =>
              m.user_id === user?.id
                ? { ...m, read_status: "SEEN" as const }
                : m,
            );
          },
        );
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("typing_update", handleTypingUpdate);
    socket.on("messages_seen", handleMessagesSeen);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("typing_update", handleTypingUpdate);
      socket.off("messages_seen", handleMessagesSeen);
      socket.emit("leave_room", activeRoomId);
    };
  }, [activeRoomId, socket, queryClient, user?.id]);

  const sendMutation = useMutation({
    mutationFn: async ({
      content,
      type,
      url,
    }: {
      content: string;
      type: "text" | "image";
      url?: string;
    }) => {
      if (!activeRoomId) throw new Error("No active room");
      return sendDatingMessage(activeRoomId, content, type, url);
    },
    onSuccess: (newMsg) => {
      queryClient.setQueryData(
        ["dating-chat-messages", activeRoomId],
        (old: DatingChatMessage[] = []) => {
          if (old.some((m) => m.id === newMsg.id)) return old;
          return [...old, newMsg];
        },
      );
      queryClient.invalidateQueries({ queryKey: ["dating-chat-rooms"] });
      setInputText("");
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    if (socket && activeRoomId) {
      socket.emit("typing", { roomId: activeRoomId });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("stop_typing", { roomId: activeRoomId });
      }, 2000);
    }
  };

  const handleSend = (e: React.FormEvent, imageUrlInput: string, showImagePrompt: boolean) => {
    e.preventDefault();
    if (!inputText.trim() && !imageUrlInput.trim()) return;

    if (showImagePrompt && imageUrlInput.trim()) {
      sendMutation.mutate({
        content: inputText.trim() || "Sent a photo",
        type: "image",
        url: imageUrlInput.trim(),
      });
    } else {
      sendMutation.mutate({ content: inputText.trim(), type: "text" });
    }
  };

  const handleSelectRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    if (onSelectRoom) onSelectRoom(roomId);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] w-full max-w-6xl mx-auto rounded-3xl overflow-hidden bg-surface border border-surface-dim shadow-elevation-2">
      <DatingChatSidebar
        rooms={rooms}
        isLoadingRooms={isLoadingRooms}
        activeRoomId={activeRoomId}
        onSelectRoom={handleSelectRoom}
      />

      {/* Right Panel: Messaging Window */}
      <div
        className={`flex-1 flex flex-col bg-surface ${
          !activeRoomId ? "hidden md:flex items-center justify-center" : "flex"
        }`}
      >
        {!activeRoomId || !activeRoomSummary ? (
          <div className="text-center p-8 max-w-sm">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-100 shadow-sm flex items-center justify-center mx-auto mb-4 text-[#064E3B]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">Trust Engine Chat</h3>
            <p className="text-xs text-text-secondary mt-2 leading-relaxed">
              Select a conversation from the sidebar. Messages are protected by
              location blurring until Date Commitment.
            </p>
          </div>
        ) : (
          <>
            <DatingChatHeader
              onBack={() => setActiveRoomId(null)}
              partnerSummary={activeRoomSummary}
            />

            <DatingChatMessages
              messages={messages}
              isLoading={isLoadingMessages}
              isTyping={isTyping}
              messagesEndRef={messagesEndRef}
            />

            <DatingChatInput
              inputText={inputText}
              onInputChange={handleInputChange}
              onSend={handleSend}
              isPending={sendMutation.isPending}
            />
          </>
        )}
      </div>
    </div>
  );
};
