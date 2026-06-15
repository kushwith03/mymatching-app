import { useState, useRef, useEffect } from 'react';
import { useActivityMessages } from '@/hooks/useActivityMessages';
import { useAuthStore } from '@/store/authStore';
import { Pin, Trash2, Edit2, Send, Clock, ShieldCheck } from 'lucide-react';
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
  const [isTyping, setIsTyping] = useState(false); // Simulated typing state
  const scrollRef = useRef<HTMLDivElement>(null);

  const isReadOnly = ['COMPLETED', 'CANCELLED'].includes(status);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || content.length < 3 || isPosting || isReadOnly) return;
    postMessage(content.trim());
    setContent('');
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
    return <div className="p-12 animate-pulse text-text-primary font-black uppercase tracking-widest text-center">Syncing Coordination Board...</div>;
  }

  return (
    <div className="flex flex-col h-[600px] bg-surface border border-surface-dim rounded-xl shadow-elevation-1 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-surface-dim bg-canvas/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <ShieldCheck className="text-primary" size={18} />
           <h3 className="text-xs font-black uppercase tracking-widest text-text-primary">Coordination & Updates</h3>
        </div>
        {isReadOnly && (
          <span className="text-[8px] font-black bg-surface-dim text-text-secondary px-2 py-1 rounded uppercase tracking-tighter">Read Only</span>
        )}
      </div>

      {/* Message List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isMsgHost = msg.user_id === hostId;
            return (
              <div key={msg.id} className={cn(
                "flex items-start gap-4 group",
                msg.is_pinned && "bg-amber-50/50 p-4 -mx-4 rounded-lg border-y border-amber-100",
                isMsgHost && !msg.is_pinned && "bg-primary/5 p-4 -mx-4 rounded-lg border-l-4 border-l-primary"
              )}>
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-black text-xs uppercase shadow-elevation-1",
                  isMsgHost ? "bg-primary text-white border border-primary/20" : "bg-surface text-text-secondary border border-surface-dim"
                )}>
                  {msg.display_name?.slice(0, 2) || '??'}
                </div>
                
                <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-black text-text-primary uppercase tracking-tight">{msg.display_name}</p>
                    {isMsgHost && <ShieldCheck size={12} className="text-primary" />}
                    <p className="text-[8px] font-black text-text-secondary uppercase tracking-widest opacity-60">@{msg.username}</p>
                    {msg.user_id === user?.id && <span className="text-[7px] font-black text-primary uppercase tracking-tighter opacity-50">(You)</span>}
                    {msg.is_pinned && <Pin size={10} className="text-amber-500 fill-amber-500" />}
                  </div>
                  <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!isReadOnly && isHost && (
                      <button onClick={() => togglePin({ msgId: msg.id, isPinned: !msg.is_pinned })} className={cn("text-text-secondary hover:text-amber-500", msg.is_pinned && "text-amber-500")}>
                        <Pin size={12} />
                      </button>
                    )}
                    {!isReadOnly && canEdit(msg) && (
                      <button onClick={() => { setEditingId(msg.id); setEditContent(msg.content); }} className="text-text-secondary hover:text-primary">
                        <Edit2 size={12} />
                      </button>
                    )}
                    {(isHost || msg.user_id === user?.id) && (
                      <button onClick={() => deleteMessage(msg.id)} className="text-text-secondary hover:text-destructive-red">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {editingId === msg.id ? (
                  <div className="space-y-2 pt-1">
                    <textarea 
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full p-3 bg-canvas border border-primary/30 rounded-lg text-sm focus:outline-none resize-none font-medium"
                      maxLength={500}
                    />
                    <div className="flex gap-2">
                       <button onClick={() => handleSaveEdit(msg.id)} className="text-[9px] font-black text-primary uppercase tracking-widest hover:underline">Save</button>
                       <button onClick={() => setEditingId(null)} className="text-[9px] font-black text-text-secondary uppercase tracking-widest hover:underline">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-text-primary font-medium leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                )}
                
                <div className="flex items-center gap-2 pt-1">
                   <p className="text-[8px] font-bold text-text-secondary opacity-60 uppercase tracking-widest">
                     {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </p>
                   {msg.updated_at !== msg.created_at && (
                     <p className="text-[8px] font-bold text-text-secondary opacity-40 uppercase tracking-widest italic">Edited</p>
                   )}
                </div>
              </div>
            </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30 italic">
            <Clock size={40} className="text-text-secondary" />
            <p className="text-xs font-black text-text-primary uppercase tracking-[0.2em]">Queue Empty</p>
          </div>
        )}
        
        {/* Typing Indicator Placeholder */}
        {isTyping && (
          <div className="flex items-start gap-4 opacity-50 animate-in fade-in duration-300">
             <div className="w-10 h-10 rounded-lg bg-surface-dim flex items-center justify-center shrink-0 border border-surface-dim">
                <div className="flex gap-1">
                   <div className="w-1.5 h-1.5 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                   <div className="w-1.5 h-1.5 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                   <div className="w-1.5 h-1.5 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
             </div>
             <div className="pt-2">
                <p className="text-[10px] font-black text-text-secondary uppercase tracking-tight">Someone is typing...</p>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!isReadOnly && (
        <form onSubmit={handlePost} className="p-6 border-t border-surface-dim bg-canvas">
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => {
                 setContent(e.target.value);
                 // Simulate typing indicator for local UX preview (would be real socket event)
                 if (e.target.value.length > 0 && !isTyping) setIsTyping(true);
                 if (e.target.value.length === 0) setIsTyping(false);
              }}
              onBlur={() => setIsTyping(false)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePost(e); setIsTyping(false); } }}
              placeholder={isHost ? "Post coordination instruction..." : "Post an update (e.g. running 5 mins late)..."}
              className="w-full pl-5 pr-14 py-4 rounded-xl border border-surface-dim focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none text-sm font-medium leading-relaxed bg-surface text-text-primary"
              rows={2}
              maxLength={500}
            />
            <button 
              type="submit"
              disabled={!content.trim() || content.length < 3 || isPosting}
              className="absolute right-3 bottom-3 p-3 bg-primary text-surface rounded-lg shadow-elevation-1 hover:bg-primary-hover active:scale-[0.95] transition-all disabled:opacity-30"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="flex justify-between items-center mt-2 px-1">
            <p className="text-[8px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
              {content.length} / 500 characters
            </p>
            {isHost && (
              <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest">
                Host Post: All participants notified
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
