import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { ChevronLeft, User, MoreVertical, Reply, Trash2, Pen } from "lucide-react";
import { format } from "date-fns";
import ChatSkeleton from "@/components/ui/ChatSkeleton";
import { useDirectMessage } from "@/features/messages/hooks/useDirectMessage";
import DirectMessageHeader from "./components/DirectMessageHeader";
import DirectMessageInput from "./components/DirectMessageInput";

export default function DirectMessage() {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuthStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useDirectMessage(roomId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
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
  }

  const otherUserMessage = messages.find((m: any) => m.user_id !== user?.id);
  const otherUserUsername = otherUserMessage?.username;
  const otherUserName = otherUserMessage?.display_name || "Direct Message";
  const otherUserAvatar = otherUserMessage?.profile_photo_url;

  return (
    <div className="w-full h-full bg-[#F8F9FF] flex flex-col relative">
      <DirectMessageHeader 
        otherUserName={otherUserName}
        otherUserUsername={otherUserUsername}
        otherUserAvatar={otherUserAvatar}
      />

      <div className="flex-1 overflow-y-auto custom-scrollbar w-full">
        <div className="p-6 space-y-4 max-w-3xl mx-auto w-full">
          {messages.map((msg: any, index: number) => {
            const isMine = msg.user_id === user?.id;
            const isWithin15Mins = (Date.now() - new Date(msg.created_at).getTime()) < 15 * 60 * 1000;
            const isEdited = new Date(msg.updated_at).getTime() > new Date(msg.created_at).getTime() + 1000;
            const isLastMessages = index >= messages.length - 2;
            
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
                    <div className={`absolute ${isLastMessages ? "bottom-8 mb-1" : "top-8"} ${isMine ? "right-0" : "left-0"} bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20 w-32 flex flex-col text-sm`}>
                      <button 
                        onClick={() => {
                          setReplyTo({ id: msg.id, content: msg.content, display_name: msg.display_name || "User" });
                          setActiveMenuId(null);
                        }}
                        className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Reply size={14} /> Reply
                      </button>
                      {isMine && isWithin15Mins && (
                        <>
                          <button 
                            onClick={() => {
                              setEditingMessageId(msg.id);
                              setNewMessage(msg.content);
                              setActiveMenuId(null);
                            }}
                            className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Pen size={14} /> Edit
                          </button>
                          <button 
                            onClick={() => deleteMessageMutation.mutate(msg.id)}
                            className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </>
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
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                      {format(new Date(msg.created_at), "h:mm a")}
                    </span>
                    {isEdited && !msg.deleted_at && (
                      <span className="text-[9px] text-gray-400 italic">
                        (edited)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      <DirectMessageInput 
        replyTo={replyTo}
        setReplyTo={setReplyTo}
        editingMessageId={editingMessageId}
        setEditingMessageId={setEditingMessageId}
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        handleSend={handleSend}
        isPending={sendMessageMutation.isPending || editMessageMutation.isPending}
      />
    </div>
  );
}
