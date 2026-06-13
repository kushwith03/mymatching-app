import { useState, useEffect } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { Bell, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function NotificationToast() {
  const { notifications } = useNotifications();
  const [activeToast, setActiveToast] = useState<any>(null);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  useEffect(() => {
    // Find unread notifications that haven't been shown as toast in this session
    const newUnread = notifications.find(n => !n.is_read && !seenIds.has(n.id));
    
    if (newUnread) {
      setActiveToast(newUnread);
      setSeenIds(prev => new Set(prev).add(newUnread.id));
      
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => setActiveToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notifications, seenIds]);

  if (!activeToast) return null;

  return (
    <div 
      className="fixed bottom-8 right-8 z-50 animate-in slide-in-from-right-8 duration-500"
      onClick={() => {
        if (activeToast.activity_id) navigate(`/activities/${activeToast.activity_id}`);
        setActiveToast(null);
      }}
    >
      <div className="bg-white border-l-4 border-l-trust-green shadow-2xl rounded-lg p-6 max-w-sm cursor-pointer hover:shadow-trust-green/10 transition-all border border-gray-100 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-trust-green/5 flex items-center justify-center shrink-0">
          <Bell className="text-trust-green" size={20} />
        </div>
        <div className="flex-1 space-y-1">
          <h4 className="text-sm font-black text-foreground uppercase tracking-tight">{activeToast.title}</h4>
          <p className="text-xs text-gray-500 font-medium leading-relaxed line-clamp-2">{activeToast.body}</p>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); setActiveToast(null); }}
          className="text-gray-300 hover:text-gray-500 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
