import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { ChevronLeft, Send, User, MoreVertical, Reply, Trash2, X, Phone, Video } from "lucide-react";
import { format } from "date-fns";
import { useSocket } from "@/hooks/useSocket";
import ChatSkeleton from "@/components/ui/ChatSkeleton";

export default function DirectMessage() {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuthStore();
  const [newMessage, setNewMessage] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; content: string; display_name: string } | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["dm-messages", roomId],
    queryFn: async () => {
      const { data } = await api.get(`/dms/${roomId}/messages`);
      return data.data;
    },
    enabled: !!roomId,
  });

  const socket = useSocket();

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

    socket.on("new_message", handleNewMessage);
    socket.on("message_deleted", handleMessageDeleted);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_deleted", handleMessageDeleted);
      socket.emit("leave_room", roomId);
    };
  }, [roomId, queryClient, socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate(newMessage);
  };

  if (isLoading)
    return (
      <div className="w-full h-full bg-[#F8F9FF] flex flex-col">
        <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Link
              to="/messages"
              className="lg:hidden p-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
            >
              <ChevronLeft size={20} />
            </Link>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Direct Message</h1>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto max-w-3xl mx-auto w-full flex">
          <ChatSkeleton />
        </div>
      </div>
    );

  const otherUserMessage = messages.find((m: any) => m.user_id !== user?.id);
  const otherUserUsername = otherUserMessage?.username;
  const otherUserName = otherUserMessage?.display_name || "Direct Message";
  const otherUserAvatar = otherUserMessage?.profile_photo_url;

  const handleCallClick = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="w-full h-full bg-[#F8F9FF] flex flex-col relative">
      {/* Toast Popup */}
      {showToast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-[#064E3B] text-white px-6 py-3 rounded-full shadow-lg text-sm font-medium animate-in fade-in slide-in-from-top-4">
          Our developers are working on it, it will be available soon
        </div>
      )}

      <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link
            to="/messages"
            className="lg:hidden p-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="flex items-center gap-3">
            <Link 
              to={otherUserUsername ? `/profile/${otherUserUsername}` : "#"} 
              className="w-10 h-10 rounded-full bg-[#F8F9FF] border border-gray-200 overflow-hidden flex items-center justify-center text-[#064E3B] hover:opacity-80 transition-opacity"
            >
              {otherUserAvatar ? (
                <img src={otherUserAvatar} alt={otherUserName} className="w-full h-full object-cover" />
              ) : (
                <User size={20} />
              )}
            </Link>
            <div>
              <Link 
                to={otherUserUsername ? `/profile/${otherUserUsername}` : "#"}
                className="text-lg font-bold text-gray-900 leading-tight hover:underline"
              >
                {otherUserName}
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleCallClick}
            className="p-2 text-gray-400 hover:text-[#064E3B] hover:bg-green-50 transition-colors rounded-full"
          >
            <Phone size={20} />
          </button>
          <button 
            onClick={handleCallClick}
            className="p-2 text-gray-400 hover:text-[#064E3B] hover:bg-green-50 transition-colors rounded-full"
          >
            <Video size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar w-full">
        <div className="p-6 space-y-4 max-w-3xl mx-auto w-full">
          {messages.map((msg: any) => {
          const isMine = msg.user_id === user?.id;
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[80%] ${isMine ? "ml-auto flex-row-reverse" : ""}`}
            >
              {!isMine && (
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                  {msg.profile_photo_url ? (
                    <img
                      src={msg.profile_photo_url}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User size={14} className="text-gray-400" />
                  )}
                </div>
              )}
              <div
                className={`space-y-1 ${isMine ? "items-end" : "items-start"} flex flex-col relative group`}
              >
                {/* Context Menu Button */}
                <button 
                  onClick={() => setActiveMenuId(activeMenuId === msg.id ? null : msg.id)}
                  className={`absolute top-1 p-1 bg-white rounded-full shadow-sm text-gray-400 hover:text-gray-900 z-10 transition-opacity md:opacity-0 md:group-hover:opacity-100 ${isMine ? "-left-8" : "-right-8"}`}
                >
                  <MoreVertical size={14} />
                </button>

                {/* Context Menu Dropdown */}
                {activeMenuId === msg.id && !msg.deleted_at && (
                  <div className={`absolute top-8 ${isMine ? "right-0" : "left-0"} bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20 w-32 flex flex-col text-sm`}>
                    <button 
                      onClick={() => {
                        setReplyTo({ id: msg.id, content: msg.content, display_name: msg.display_name || "User" });
                        setActiveMenuId(null);
                      }}
                      className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Reply size={14} /> Reply
                    </button>
                    {isMine && (
                      <button 
                        onClick={() => deleteMessageMutation.mutate(msg.id)}
                        className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                )}

                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm ${isMine ? "bg-[#064E3B] text-white rounded-br-sm" : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm"}`}
                >
                  {/* Quoted Reply Box */}
                  {msg.reply_to_id && !msg.deleted_at && (
                    <div className="mb-1.5 p-2 rounded-lg bg-black/10 border-l-2 border-l-current flex flex-col gap-0.5 text-xs opacity-90">
                      <span className="font-semibold">
                        {msg.reply_to_display_name || "Unknown"}
                      </span>
                      <span className="line-clamp-2">
                        {msg.reply_to_content || "Message deleted"}
                      </span>
                    </div>
                  )}
                  {msg.deleted_at ? (
                    <span className="italic opacity-60">This message was deleted</span>
                  ) : (
                    msg.content
                  )}
                </div>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {format(new Date(msg.created_at), "h:mm a")}
                </span>
              </div>
            </div>
          );
        })}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="p-4 bg-white border-t border-[#E5E7EB] sticky bottom-0">
        <form
          onSubmit={handleSend}
          className="max-w-3xl mx-auto relative flex flex-col justify-end"
        >
          {replyTo && (
            <div className="bg-gray-50 p-2.5 rounded-t-xl border-x border-t border-gray-200 flex items-start justify-between">
              <div className="flex flex-col text-sm border-l-2 border-[#064E3B] pl-2">
                <span className="text-[#064E3B] font-bold text-xs">Replying to {replyTo.display_name}</span>
                <span className="text-gray-500 text-xs line-clamp-1">{replyTo.content}</span>
              </div>
              <button 
                type="button" 
                onClick={() => setReplyTo(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="relative flex items-center">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className={`w-full bg-gray-50 border border-gray-200 pl-6 pr-14 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all ${replyTo ? "rounded-b-xl border-t-0" : "rounded-full"}`}
            />
          <button
            type="submit"
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="absolute right-2 p-2 bg-[#064E3B] text-white rounded-full hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
          </div>
        </form>
      </div>
    </div>
  );
}
