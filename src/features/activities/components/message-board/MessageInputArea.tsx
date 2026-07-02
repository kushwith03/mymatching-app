import { Send, X } from "lucide-react";

interface MessageInputAreaProps {
  content: string;
  setContent: (val: string) => void;
  replyTo: { id: string; content: string; displayName: string } | null;
  setReplyTo: (
    val: { id: string; content: string; displayName: string } | null,
  ) => void;
  handlePost: (e: React.FormEvent | React.KeyboardEvent) => void;
  isHost: boolean;
  isPosting: boolean;
}

export default function MessageInputArea({
  content,
  setContent,
  replyTo,
  setReplyTo,
  handlePost,
  isHost,
  isPosting,
}: MessageInputAreaProps) {
  return (
    <form
      onSubmit={handlePost}
      className="p-4 bg-white border-t border-gray-200 flex flex-col gap-2"
    >
      {replyTo && (
        <div className="flex items-start justify-between p-3 bg-white border-l-4 border-l-primary rounded-lg shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex flex-col pr-4">
            <span className="text-[11px] font-bold text-primary">
              Replying to {replyTo.displayName}
            </span>
            <span className="text-[13px] text-gray-600 line-clamp-1 mt-0.5">
              {replyTo.content}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="relative flex items-end gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handlePost(e);
            }
          }}
          placeholder={
            isHost ? "Post a coordination update..." : "Message the group..."
          }
          className="flex-1 min-h-[44px] max-h-[120px] px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10 resize-none text-[14px] font-normal bg-white text-gray-900 transition-colors leading-relaxed"
          rows={1}
          maxLength={500}
        />
        <button
          type="submit"
          disabled={!content.trim() || content.length < 3 || isPosting}
          className="h-[44px] w-[44px] shrink-0 flex items-center justify-center bg-primary text-white rounded-full shadow-sm hover:bg-primary-hover active:scale-95 transition-all disabled:opacity-40 disabled:hover:bg-primary"
        >
          <Send size={18} className="ml-1" />
        </button>
      </div>
    </form>
  );
}
