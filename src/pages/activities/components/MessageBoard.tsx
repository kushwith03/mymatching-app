import { useState, useRef, useEffect } from 'react';
import { useActivityMessages } from '@/hooks/useActivityMessages';
import { useAuthStore } from '@/store/authStore';
import { Pin, Trash2, Edit2, Send, Clock, ShieldCheck, Reply, X } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MessageBoardProps {
  activityId: string;
  isHost: boolean;
  status: string;
  hostId: string;
}

export default function MessageBoard({ activityId, isHost, status, hostId }: MessageBoardProps) {
  const { user } = useAuthStore();
  const { 
    messages, 
    isLoading, 
    postMessage, 
    deleteMessage, 
    editMessage, 
    togglePin,
    isPosting 
  } = useActivityMessages(activityId, true);

  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [replyTo, setReplyTo] = useState<{id: string, content: string, displayName: string} | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const isReadOnly = ['COMPLETED', 'CANCELLED'].includes(status);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handlePost = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!content.trim() || content.length < 3 || isPosting || isReadOnly) return;
    postMessage({ content: content.trim(), replyToId: replyTo?.id });
    setContent('');
    setReplyTo(null);
  };

  const handleSaveEdit = (msgId: string) => {
    if (!editContent.trim() || editContent.length < 3) return;
    editMessage({ msgId, content: editContent.trim() });
    setEditingId(null);
  };

  const canEdit = (msg: any) => {
    if (msg.user_id !== user?.id) return false;
    const diffMs = Date.now() - new Date(msg.created_at).getTime();
    return diffMs < 5 * 60 * 1000; // 5 mins
  };

  if (isLoading && messages.length === 0) {
    return <div className="p-12 animate-pulse text-text-primary font-medium text-sm text-center">Syncing Coordination Board...</div>;
  }

  return (
    <div className="flex flex-col h-[600px] bg-[#EFEAE2] border border-surface-dim rounded-xl shadow-elevation-1 overflow-hidden relative">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-dim bg-white flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center gap-2">
           <ShieldCheck className="text-primary" size={18} />
           <h3 className="text-sm font-semibold text-gray-900">Coordination Chat</h3>
        </div>
        {isReadOnly && (
          <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2 py-1 rounded">Read Only</span>
        )}
      </div>

      {/* Message List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isMsgHost = msg.user_id === hostId;
            const isMe = msg.user_id === user?.id;
            
            return (
              <div key={msg.id} className={cn(
                "flex w-full group",
                isMe ? "justify-end" : "justify-start"
              )}>
                <div className={cn(
                  "flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative",
                  isMe ? "items-end" : "items-start"
                )}>
                  {!isMe && (
                    <div className="flex items-center gap-1.5 ml-1">
                      <p className="text-[11px] font-semibold text-gray-600">{msg.display_name}</p>
                      {isMsgHost && <ShieldCheck size={12} className="text-primary" />}
                    </div>
                  )}
                  
                  <div className={cn(
                    "relative px-3.5 py-2 shadow-sm group",
                    msg.is_pinned && "border-2 border-amber-400",
                    isMe 
                      ? "bg-[#d9fdd3] text-gray-900 rounded-2xl rounded-tr-sm" 
                      : "bg-white text-gray-900 rounded-2xl rounded-tl-sm border border-gray-100"
                  )}>
                    {/* Quoted Reply Box */}
                    {msg.reply_to_id && (
                      <div className="mb-1.5 p-2 rounded-lg bg-black/5 border-l-4 border-l-primary flex flex-col gap-0.5 cursor-pointer hover:bg-black/10 transition-colors">
                        <span className="text-[11px] font-semibold text-primary">{msg.reply_to_display_name || 'Unknown'}</span>
                        <span className="text-xs opacity-80 line-clamp-3 leading-relaxed">{msg.reply_to_content || 'Message deleted'}</span>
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
                           <button onClick={() => setEditingId(null)} className="text-[10px] font-semibold text-gray-500 hover:text-gray-700 uppercase">Cancel</button>
                           <button onClick={() => handleSaveEdit(msg.id)} className="text-[10px] font-semibold text-primary hover:text-primary-hover uppercase">Save</button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[15px] font-medium leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    )}
                    
                    {/* Timestamp */}
                    <div className={cn(
                      "flex items-center gap-1 mt-0.5 justify-end", 
                      isMe ? "text-green-800/60" : "text-gray-400"
                    )}>
                       {msg.is_pinned && <Pin size={10} className="text-amber-500 fill-amber-500 mr-1" />}
                       {msg.updated_at !== msg.created_at && (
                         <p className="text-[10px] font-medium italic">Edited</p>
                       )}
                       <p className="text-[10px] font-medium">
                         {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </p>
                    </div>

                    {/* Floating Action Menu (Hover) */}
                    <div className={cn(
                      "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-1 py-1 bg-white/90 backdrop-blur-md rounded-xl shadow-md border border-gray-100/50 z-10",
                      isMe ? "right-[102%]" : "left-[102%]"
                    )}>
                       {!isReadOnly && (
                         <button 
                           onClick={() => setReplyTo({ id: msg.id, content: msg.content, displayName: msg.display_name || 'Unknown' })} 
                           className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                           title="Reply"
                         >
                           <Reply size={16} />
                         </button>
                       )}
                       {!isReadOnly && isHost && (
                         <button 
                           onClick={() => togglePin({ msgId: msg.id, isPinned: !msg.is_pinned })} 
                           className={cn("p-1.5 hover:bg-amber-50 rounded-lg transition-colors", msg.is_pinned ? "text-amber-500" : "text-gray-500 hover:text-amber-500")}
                           title="Pin"
                         >
                           <Pin size={16} />
                         </button>
                       )}
                       {!isReadOnly && canEdit(msg) && (
                         <button 
                           onClick={() => { setEditingId(msg.id); setEditContent(msg.content); }} 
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
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center space-y-3 opacity-40">
            <Clock size={32} className="text-gray-500" />
            <p className="text-sm font-medium text-gray-600">No messages yet. Start the conversation!</p>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!isReadOnly ? (
        <form onSubmit={handlePost} className="p-4 bg-[#f0f2f5] flex flex-col gap-2">
          {replyTo && (
            <div className="flex items-start justify-between p-3 bg-white border-l-4 border-l-primary rounded-lg shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="flex flex-col pr-4">
                <span className="text-[11px] font-bold text-primary">Replying to {replyTo.displayName}</span>
                <span className="text-[13px] text-gray-600 line-clamp-1 mt-0.5">{replyTo.content}</span>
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
                if(e.key === 'Enter' && !e.shiftKey) { 
                  e.preventDefault(); 
                  handlePost(e); 
                } 
              }}
              placeholder={isHost ? "Post a coordination update..." : "Message the group..."}
              className="flex-1 min-h-[44px] max-h-[120px] px-4 py-3 rounded-2xl focus:outline-none resize-none text-[15px] font-medium bg-white text-gray-900 shadow-sm leading-relaxed"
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
      ) : (
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-center text-gray-500 gap-2 shadow-inner">
          <Clock size={16} />
          <span className="text-sm font-medium">This activity has ended. The chat is archived and read-only.</span>
        </div>
      )}
    </div>
  );
}
