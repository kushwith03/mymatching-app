import React, { RefObject } from "react";
import { Loader2, Check, CheckCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { DatingChatMessage } from "@/features/dating/api/datingApi";
import { useAuthStore } from "@/store/authStore";

interface DatingChatMessagesProps {
  messages: DatingChatMessage[];
  isLoading: boolean;
  isTyping: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}

export const DatingChatMessages: React.FC<DatingChatMessagesProps> = ({
  messages,
  isLoading,
  isTyping,
  messagesEndRef,
}) => {
  const { user } = useAuthStore();

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar flex flex-col bg-canvas">
      {isLoading ? (
        <div className="flex justify-center items-center flex-1">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
        </div>
      ) : messages.length === 0 ? (
        <div className="text-center my-auto p-6 bg-surface rounded-2xl border border-surface-dim shadow-sm max-w-md mx-auto">
          <p className="text-sm font-semibold text-text-primary">
            This is the start of your message history.
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Remember: No-shows after commitment incur a 2x penalty. Plan your
            date wisely!
          </p>
        </div>
      ) : (
        messages.map((msg) => {
          const isMe = msg.user_id === user?.id;
          return (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[75%] ${
                isMe ? "self-end items-end" : "self-start items-start"
              }`}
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
  );
};
