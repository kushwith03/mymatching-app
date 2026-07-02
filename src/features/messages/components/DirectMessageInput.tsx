import { X, Send } from "lucide-react";

interface DirectMessageInputProps {
  replyTo: { id: string; content: string; display_name: string } | null;
  setReplyTo: (reply: { id: string; content: string; display_name: string } | null) => void;
  editingMessageId?: string | null;
  setEditingMessageId?: (id: string | null) => void;
  newMessage: string;
  setNewMessage: (msg: string) => void;
  handleSend: (e: React.FormEvent) => void;
  isPending: boolean;
}

export default function DirectMessageInput({
  replyTo,
  setReplyTo,
  editingMessageId,
  setEditingMessageId,
  newMessage,
  setNewMessage,
  handleSend,
  isPending,
}: DirectMessageInputProps) {
  return (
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
        {editingMessageId && setEditingMessageId && (
          <div className="bg-blue-50 p-2.5 rounded-t-xl border-x border-t border-blue-200 flex items-start justify-between">
            <div className="flex flex-col text-sm border-l-2 border-blue-600 pl-2">
              <span className="text-blue-600 font-bold text-xs">Editing Message</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingMessageId(null);
                setNewMessage("");
              }}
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
            className={`w-full bg-gray-50 border border-gray-200 pl-6 pr-14 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all ${
              (replyTo || editingMessageId) ? "rounded-b-xl border-t-0" : "rounded-full"
            }`}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isPending}
            className="absolute right-2 p-2 bg-[#064E3B] text-white rounded-full hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
