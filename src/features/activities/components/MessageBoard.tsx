import { useState, useRef, useEffect } from "react";
import { useActivityMessages } from "@/features/activities/hooks/useActivityMessages";
import { useAuthStore } from "@/store/authStore";
import { Clock, ShieldCheck, ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import MessageItem from "./message-board/MessageItem";
import MessageInputArea from "./message-board/MessageInputArea";

interface MessageBoardProps {
  activityId: string;
  isHost: boolean;
  status: string;
  hostId: string;
}

export default function MessageBoard({
  activityId,
  isHost,
  status,
  hostId,
}: MessageBoardProps) {
  const { user } = useAuthStore();
  const {
    messages,
    isLoading,
    postMessage,
    deleteMessage,
    editMessage,
    togglePin,
    isPosting,
  } = useActivityMessages(activityId, true);

  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [replyTo, setReplyTo] = useState<{
    id: string;
    content: string;
    displayName: string;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const isReadOnly = ["COMPLETED", "CANCELLED"].includes(status);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handlePost = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!content.trim() || content.length < 3 || isPosting || isReadOnly)
      return;
    postMessage({ content: content.trim(), replyToId: replyTo?.id });
    setContent("");
    setReplyTo(null);
  };

  const handleSaveEdit = (msgId: string) => {
    if (!editContent.trim() || editContent.length < 3) return;
    editMessage({ msgId, content: editContent.trim() });
    setEditingId(null);
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="p-12 animate-pulse text-text-primary font-medium text-sm text-center">
        Syncing Coordination Board...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F8F9FF] border-none rounded-none overflow-hidden relative">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Link
            to="/messages"
            className="lg:hidden p-1 -ml-2 text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft size={24} />
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-primary" size={18} />
            <h3 className="text-sm font-semibold text-gray-900">
              Coordination Chat
            </h3>
          </div>
        </div>
        {isReadOnly && (
          <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2 py-1 rounded">
            Read Only
          </span>
        )}
      </div>

      {/* Message List */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        {messages.length > 0 ? (
          messages.map((msg) => (
            <MessageItem
              key={msg.id}
              msg={msg}
              user={user}
              hostId={hostId}
              isReadOnly={isReadOnly}
              editingId={editingId}
              editContent={editContent}
              setEditContent={setEditContent}
              setEditingId={setEditingId}
              handleSaveEdit={handleSaveEdit}
              setReplyTo={setReplyTo}
              togglePin={togglePin}
              deleteMessage={deleteMessage}
              isHost={isHost}
            />
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center space-y-3 opacity-40">
            <Clock size={32} className="text-gray-500" />
            <p className="text-sm font-medium text-gray-600">
              No messages yet. Start the conversation!
            </p>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!isReadOnly ? (
        <MessageInputArea
          content={content}
          setContent={setContent}
          replyTo={replyTo}
          setReplyTo={setReplyTo}
          handlePost={handlePost}
          isHost={isHost}
          isPosting={isPosting}
        />
      ) : (
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-center text-gray-500 gap-2 shadow-inner">
          <Clock size={16} />
          <span className="text-sm font-medium">
            This activity has ended. The chat is archived and read-only.
          </span>
        </div>
      )}
    </div>
  );
}
