import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { ChevronLeft, Send, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useSocket } from "@/hooks/useSocket";
import ChatSkeleton from "@/components/ui/ChatSkeleton";

export default function DirectMessage() {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuthStore();
  const [newMessage, setNewMessage] = useState("");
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleNewMessage = (msg: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queryClient.setQueryData(["dm-messages", roomId], (old: any) => {
        if (!old) return [msg];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (old.find((m: any) => m.id === msg.id)) return old;
        return [...old, msg];
      });
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.emit("leave_room", roomId);
    };
  }, [roomId, queryClient, socket]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const { data } = await api.post(`/dms/${roomId}/messages`, { content });
      return data;
    },
    onSuccess: () => {
      setNewMessage("");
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
        <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center gap-4 sticky top-0 z-10">
          <Link
            to="/messages"
            className="lg:hidden p-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
          >
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Direct Message</h1>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto max-w-3xl mx-auto w-full flex">
          <ChatSkeleton />
        </div>
      </div>
    );

  return (
    <div className="w-full h-full bg-[#F8F9FF] flex flex-col">
      <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center gap-4 sticky top-0 z-10">
        <Link
          to="/messages"
          className="lg:hidden p-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
        >
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Direct Message</h1>
        </div>
      </header>

      <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar flex flex-col justify-end max-w-3xl mx-auto w-full">
        {messages.map((msg: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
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
                className={`space-y-1 ${isMine ? "items-end" : "items-start"} flex flex-col`}
              >
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm ${isMine ? "bg-[#064E3B] text-white rounded-br-sm" : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm"}`}
                >
                  {msg.content}
                </div>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {formatDistanceToNow(new Date(msg.created_at), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-white border-t border-[#E5E7EB] sticky bottom-0">
        <form
          onSubmit={handleSend}
          className="max-w-3xl mx-auto relative flex items-center"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="w-full bg-gray-50 border border-gray-200 rounded-full pl-6 pr-14 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all"
            disabled={sendMessageMutation.isPending}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="absolute right-2 p-2 bg-[#064E3B] text-white rounded-full hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}