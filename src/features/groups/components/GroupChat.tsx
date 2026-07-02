import { useState } from "react";
import { useGroupMessages } from "@/features/groups/hooks/useGroupMessages";
import { useAuthStore } from "@/store/authStore";
import { MessageSquare, Send } from "lucide-react";
import ChatSkeleton from "@/components/ui/ChatSkeleton";

interface GroupChatProps {
  groupId: string;
  isActive: boolean;
}

export default function GroupChat({ groupId, isActive }: GroupChatProps) {
  const { user } = useAuthStore();
  const [messageText, setMessageText] = useState("");

  const {
    messages,
    isLoading: isLoadingMessages,
    postMessage,
    isPosting,
  } = useGroupMessages(groupId, isActive);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    postMessage(messageText.trim(), {
      onSuccess: () => setMessageText(""),
    });
  };

  if (!isActive) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm flex flex-col h-[600px]">
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {isLoadingMessages ? (
          <ChatSkeleton />
        ) : messages && messages.length > 0 ? (
          messages.map((msg) => {
            const isMyMessage = msg.user_id === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isMyMessage ? "flex-row-reverse" : ""}`}
              >
                {msg.profile_photo_url ? (
                  <img
                    src={msg.profile_photo_url}
                    alt={msg.display_name}
                    className="w-8 h-8 rounded-full object-cover shrink-0 mt-1"
                  />
                ) : (
                  <div className="w-8 h-8 bg-[#064E3B]/10 rounded-full flex items-center justify-center text-[#064E3B] font-bold text-xs uppercase shrink-0 mt-1">
                    {msg.display_name?.slice(0, 1) || "U"}
                  </div>
                )}

                <div className="space-y-1 max-w-[70%]">
                  <div
                    className={`flex items-center gap-2 text-[10px] text-gray-400 ${
                      isMyMessage ? "justify-end" : ""
                    }`}
                  >
                    <span className="font-bold text-gray-700">
                      {msg.display_name}
                    </span>
                    <span>
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      isMyMessage
                        ? "bg-[#064E3B] text-white rounded-tr-none"
                        : "bg-white border border-gray-200 text-gray-900 rounded-tl-none"
                    }`}
                  >
                    <p>{msg.content}</p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-6">
            <MessageSquare size={36} className="text-gray-300 mb-2" />
            <p className="text-sm font-semibold">No messages yet</p>
            <p className="text-xs">
              Start the conversation by sending a message below.
            </p>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSendMessage}
        className="p-4 border-t border-gray-200 bg-white flex gap-3"
      >
        <input
          type="text"
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          placeholder="Type your message..."
          disabled={isPosting}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm"
        />
        <button
          type="submit"
          disabled={isPosting || !messageText.trim()}
          className="px-4 py-2 bg-[#064E3B] text-white rounded-xl hover:bg-[#043427] transition-all disabled:opacity-50 flex items-center justify-center"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
