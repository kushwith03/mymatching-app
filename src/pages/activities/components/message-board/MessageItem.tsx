import { Pin, Trash2, Edit2, ShieldCheck, Reply } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MessageItemProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  msg: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  hostId: string;
  isReadOnly: boolean;
  editingId: string | null;
  editContent: string;
  setEditContent: (content: string) => void;
  setEditingId: (id: string | null) => void;
  handleSaveEdit: (msgId: string) => void;
  setReplyTo: (
    reply: { id: string; content: string; displayName: string } | null,
  ) => void;
  togglePin: (data: { msgId: string; isPinned: boolean }) => void;
  deleteMessage: (msgId: string) => void;
  isHost: boolean;
}

export default function MessageItem({
  msg,
  user,
  hostId,
  isReadOnly,
  editingId,
  editContent,
  setEditContent,
  setEditingId,
  handleSaveEdit,
  setReplyTo,
  togglePin,
  deleteMessage,
  isHost,
}: MessageItemProps) {
  const isMsgHost = msg.user_id === hostId;
  const isMe = msg.user_id === user?.id;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const canEdit = (m: any) => {
    if (m.user_id !== user?.id) return false;
    const diffMs = Date.now() - new Date(m.created_at).getTime();
    return diffMs < 5 * 60 * 1000; // 5 mins
  };

  return (
    <div
      className={cn(
        "flex w-full group",
        isMe ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative",
          isMe ? "items-end" : "items-start",
        )}
      >
        {!isMe && (
          <div className="flex items-center gap-1.5 ml-1">
            <p className="text-[11px] font-semibold text-gray-600">
              {msg.display_name}
            </p>
            {isMsgHost && <ShieldCheck size={12} className="text-primary" />}
          </div>
        )}

        <div
          className={cn(
            "relative px-3.5 py-2 shadow-sm group",
            msg.is_pinned && "border-2 border-amber-400",
            isMe
              ? "bg-[#2D5A4C] text-white rounded-[12px] rounded-tr-[4px]"
              : "bg-[#D9E3F4] text-[#121C28] rounded-[12px] rounded-tl-[4px]",
          )}
        >
          {/* Quoted Reply Box */}
          {msg.reply_to_id && (
            <div className="mb-1.5 p-2 rounded-lg bg-black/5 border-l-4 border-l-primary flex flex-col gap-0.5 cursor-pointer hover:bg-black/10 transition-colors">
              <span className="text-[11px] font-semibold text-primary">
                {msg.reply_to_display_name || "Unknown"}
              </span>
              <span className="text-xs opacity-80 line-clamp-3 leading-relaxed">
                {msg.reply_to_content || "Message deleted"}
              </span>
            </div>
          )}

          {/* Message Content */}
          {editingId === msg.id ? (
            <div className="space-y-2 min-w-[200px]">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 bg-white/50 border border-primary/30 rounded-lg text-sm focus:outline-none resize-none font-medium"
                maxLength={500}
              />
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setEditingId(null)}
                  className="text-[10px] font-semibold text-gray-500 hover:text-gray-700 uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveEdit(msg.id)}
                  className="text-[10px] font-semibold text-primary hover:text-primary-hover uppercase"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[15px] font-medium leading-relaxed whitespace-pre-wrap">
              {msg.content}
            </p>
          )}

          {/* Timestamp */}
          <div
            className={cn(
              "flex items-center gap-1 mt-0.5 justify-end",
              isMe ? "text-white/70" : "text-[#404945]",
            )}
          >
            {msg.is_pinned && (
              <Pin size={10} className="text-amber-500 fill-amber-500 mr-1" />
            )}
            {msg.updated_at !== msg.created_at && (
              <p className="text-[10px] font-medium italic">Edited</p>
            )}
            <p className="text-[10px] font-medium">
              {new Date(msg.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {/* Floating Action Menu (Hover) */}
          <div
            className={cn(
              "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-1 py-1 bg-white/90 backdrop-blur-md rounded-xl shadow-md border border-gray-100/50 z-10",
              isMe ? "right-[102%]" : "left-[102%]",
            )}
          >
            {!isReadOnly && (
              <button
                onClick={() =>
                  setReplyTo({
                    id: msg.id,
                    content: msg.content,
                    displayName: msg.display_name || "Unknown",
                  })
                }
                className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                title="Reply"
              >
                <Reply size={16} />
              </button>
            )}
            {!isReadOnly && isHost && (
              <button
                onClick={() =>
                  togglePin({ msgId: msg.id, isPinned: !msg.is_pinned })
                }
                className={cn(
                  "p-1.5 hover:bg-amber-50 rounded-lg transition-colors",
                  msg.is_pinned
                    ? "text-amber-500"
                    : "text-gray-500 hover:text-amber-500",
                )}
                title="Pin"
              >
                <Pin size={16} />
              </button>
            )}
            {!isReadOnly && canEdit(msg) && (
              <button
                onClick={() => {
                  setEditingId(msg.id);
                  setEditContent(msg.content);
                }}
                className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit2 size={16} />
              </button>
            )}
            {(isHost || isMe) && (
              <button
                onClick={() => deleteMessage(msg.id)}
                className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
