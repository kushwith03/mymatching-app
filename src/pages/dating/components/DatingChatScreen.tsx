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
} from "@/lib/datingApi";
import {
  ShieldCheck,
  Award,
  Send,
  Image as ImageIcon,
  Check,
  CheckCheck,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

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
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [showImagePrompt, setShowImagePrompt] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync initialRoomId prop if it changes
  useEffect(() => {
    if (initialRoomId) {
      setActiveRoomId(initialRoomId);
    }
  }, [initialRoomId]);

  // Fetch conversations list
  const { data: rooms = [], isLoading: isLoadingRooms } = useQuery({
    queryKey: ["dating-chat-rooms"],
    queryFn: listDatingChatRooms,
    refetchInterval: 10000,
  });

  // Fetch active room messages
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ["dating-chat-messages", activeRoomId],
    queryFn: () =>
      activeRoomId ? getDatingMessages(activeRoomId) : Promise.resolve([]),
    enabled: !!activeRoomId,
  });

  // Active room partner details
  const activeRoomSummary = rooms.find((r) => r.room_id === activeRoomId);

  // Mark room as seen when opened or messages change
  useEffect(() => {
    if (activeRoomId && messages.length > 0) {
      markDatingChatSeen(activeRoomId).then(() => {
        queryClient.invalidateQueries({ queryKey: ["dating-chat-rooms"] });
      });
    }
  }, [activeRoomId, messages.length, queryClient]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  // Socket connection & listeners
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

  // Send message mutation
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
      setImageUrlInput("");
      setShowImagePrompt(false);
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

  const handleSend = (e: React.FormEvent) => {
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
      {/* Left Sidebar: Thread List */}
      <div
        className={`w-full md:w-80 border-r border-surface-dim flex flex-col bg-canvas ${
          activeRoomId ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="p-5 border-b border-surface-dim bg-canvas flex items-center justify-between">
          <h2 className="text-lg font-black text-text-primary tracking-wide">
            Messages
          </h2>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#064E3B] text-emerald-300 border border-emerald-500/30">
            {rooms.length} Active
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-surface-dim custom-scrollbar">
          {isLoadingRooms ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-8 text-center text-text-secondary text-sm">
              <p>No active chat conversations yet.</p>
              <p className="text-xs text-text-secondary mt-1">
                Match with candidates to begin messaging!
              </p>
            </div>
          ) : (
            rooms.map((room) => {
              const isSelected = room.room_id === activeRoomId;
              return (
                <button
                  key={room.room_id}
                  onClick={() => handleSelectRoom(room.room_id)}
                  className={`w-full p-4 flex items-center gap-3 text-left transition-all duration-200 hover:bg-surface ${
                    isSelected
                      ? "bg-surface border-l-4 border-[#064E3B]"
                      : ""
                  }`}
                >
                  <div className="relative">
                    <img
                      src={
                        room.partner.profile_photo_url ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${room.partner.username}`
                      }
                      alt={room.partner.display_name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500/30 shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-[#064E3B] text-emerald-300 text-[10px] font-black px-1.5 py-0.5 rounded-full border border-emerald-500/50 shadow">
                      {room.partner.reliability_score}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-text-primary text-sm truncate">
                        {room.partner.display_name}
                      </span>
                      {room.latest_message && (
                        <span className="text-[11px] text-text-secondary font-medium whitespace-nowrap">
                          {formatDistanceToNow(
                            new Date(room.latest_message.created_at),
                            { addSuffix: false },
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-secondary truncate mt-0.5">
                      {room.latest_message ? (
                        room.latest_message.message_type === "image" ? (
                          <span className="italic flex items-center gap-1">
                            <ImageIcon className="w-3 h-3 text-emerald-400" />{" "}
                            Photo
                          </span>
                        ) : (
                          room.latest_message.content
                        )
                      ) : (
                        <span className="italic text-emerald-400/80">
                          New match! Say hello 👋
                        </span>
                      )}
                    </p>
                  </div>

                  {room.unread_count > 0 && (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg shadow-emerald-500/40 animate-pulse">
                      {room.unread_count}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Panel: Messaging Window */}
      <div
        className={`flex-1 flex flex-col bg-surface ${
          !activeRoomId ? "hidden md:flex items-center justify-center" : "flex"
        }`}
      >
        {!activeRoomId ? (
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
            {/* Chat Header */}
            <div className="p-4 border-b border-surface-dim bg-surface flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveRoomId(null)}
                  className="md:hidden p-2 rounded-xl bg-canvas text-text-secondary hover:text-text-primary border border-surface-dim"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {activeRoomSummary?.partner && (
                  <>
                    <img
                      src={
                        activeRoomSummary.partner.profile_photo_url ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeRoomSummary.partner.username}`
                      }
                      alt={activeRoomSummary.partner.display_name}
                      className="w-10 h-10 rounded-full object-cover border border-emerald-500/40"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-text-primary text-sm">
                          {activeRoomSummary.partner.display_name}
                        </span>
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#064E3B] text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <Award className="w-3 h-3" /> RS{" "}
                          {activeRoomSummary.partner.reliability_score}
                        </span>
                      </div>
                      <span className="text-[11px] text-text-secondary">
                        @{activeRoomSummary.partner.username} • Tier{" "}
                        {activeRoomSummary.partner.identity_tier}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Protected Match
                </span>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar flex flex-col bg-canvas">
              {isLoadingMessages ? (
                <div className="flex justify-center items-center flex-1">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center my-auto p-6 bg-surface rounded-2xl border border-surface-dim shadow-sm max-w-md mx-auto">
                  <p className="text-sm font-semibold text-text-primary">
                    This is the start of your message history.
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    Remember: No-shows after commitment incur a 2x penalty. Plan
                    your date wisely!
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.user_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[75%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                    >
                      <div
                        className={`p-3 rounded-2xl shadow-md ${
                          isMe
                            ? "bg-gradient-to-br from-[#064E3B] to-[#047857] text-white rounded-br-xs shadow-md border border-[#064E3B]/20"
                            : "bg-surface text-text-primary rounded-bl-xs border border-surface-dim shadow-sm"
                        }`}
                      >
                        {msg.message_type === "image" && msg.attachment_url && (
                          <div className="mb-2 rounded-xl overflow-hidden max-h-60 max-w-xs bg-slate-950/40 border border-white/10">
                            <img
                              src={msg.attachment_url}
                              alt="Attachment"
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                              onClick={() =>
                                window.open(msg.attachment_url, "_blank")
                              }
                            />
                          </div>
                        )}
                        {msg.content && (
                          <p className="text-sm leading-relaxed break-words">
                            {msg.content}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-text-secondary font-medium">
                        <span>
                          {formatDistanceToNow(new Date(msg.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                        {isMe && (
                          <span className="ml-0.5">
                            {msg.read_status === "SEEN" ? (
                              <CheckCheck className="w-3.5 h-3.5 text-[#064E3B] inline" />
                            ) : (
                              <Check className="w-3.5 h-3.5 text-text-secondary inline" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isTyping && (
                <div className="self-start bg-surface border border-surface-dim shadow-sm px-4 py-2 rounded-2xl rounded-bl-xs text-xs text-[#064E3B] font-bold animate-pulse flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
                  </span>
                  Partner is typing...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Image Upload URL Prompt */}
            {showImagePrompt && (
              <div className="px-4 py-2 bg-canvas border-t border-surface-dim flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <input
                  type="url"
                  placeholder="Paste direct image URL (https://...)"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="flex-1 bg-surface border border-surface-dim rounded-xl px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
                />
                <button
                  type="button"
                  onClick={() => setShowImagePrompt(false)}
                  className="text-xs text-text-secondary hover:text-white px-2 py-1"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-surface-dim bg-surface z-10 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setShowImagePrompt(!showImagePrompt)}
                className={`p-2.5 rounded-xl border transition-colors ${
                  showImagePrompt || imageUrlInput
                    ? "bg-emerald-50 text-[#064E3B] border-[#064E3B]/30"
                    : "bg-canvas text-text-secondary border-surface-dim hover:text-text-primary hover:bg-surface"
                }`}
                title="Attach Photo URL"
              >
                <ImageIcon className="w-5 h-5" />
              </button>

              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={handleInputChange}
                disabled={sendMutation.isPending}
                className="flex-1 bg-canvas border border-surface-dim rounded-2xl px-4 py-2.5 text-sm text-text-primary placeholder-slate-400 focus:outline-none focus:border-[#064E3B]/60 focus:ring-1 focus:ring-[#064E3B]/20 transition-all"
              />

              <button
                type="submit"
                disabled={
                  sendMutation.isPending ||
                  (!inputText.trim() && !imageUrlInput.trim())
                }
                className="p-2.5 rounded-2xl bg-gradient-to-r from-[#064E3B] to-[#047857] hover:from-[#047857] hover:to-emerald-600 text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center"
              >
                {sendMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
