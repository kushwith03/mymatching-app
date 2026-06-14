import { useEffect } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { Bell, CheckCircle2, UserPlus, Star, ShieldAlert, Clock, ChevronRight, Inbox, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Simple native relative time formatter
function formatRelativeTime(date: Date) {
  const diff = (new Date().getTime() - date.getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Notifications() {
  const { notifications, isLoading, markRead, markAllRead } = useNotifications();
  const navigate = useNavigate();

  // Automatically mark all as read when user visits the page
  useEffect(() => {
    const unreadNotifications = notifications.filter(n => !n.is_read);
    if (unreadNotifications.length > 0) {
      markAllRead();
    }
  }, [notifications.length, markAllRead]); // Trigger on mount and when new notifications arrive

  const getIcon = (type: string) => {
    switch (type) {
      case 'JOIN_REQUEST': return <UserPlus size={18} className="text-trust-blue" />;
      case 'JOIN_APPROVED': return <CheckCircle2 size={18} className="text-trust-green" />;
      case 'JOIN_REJECTED': return <ShieldAlert size={18} className="text-trust-red" />;
      case 'WAITLIST_PROMOTED': return <Clock size={18} className="text-amber-500" />;
      case 'REVIEW_RECEIVED': return <Star size={18} className="text-amber-400" />;
      case 'IDENTITY_VERIFIED': return <ShieldAlert size={18} className="text-trust-green" />;
      case 'ACCOUNT_RESTRICTED': return <ShieldAlert size={18} className="text-trust-red" />;
      case 'COORDINATION_UPDATE': return <MessageSquare size={18} className="text-trust-green" />;
      default: return <Bell size={18} className="text-gray-400" />;
    }
  };

  const handleNotificationClick = (n: any) => {
    if (!n.is_read) markRead(n.id);
    
    // Deep linking logic
    if (n.type === 'COORDINATION_UPDATE') {
      navigate(`/activities/${n.activity_id}?tab=coordination`);
    } else if (n.activity_id) {
      navigate(`/activities/${n.activity_id}`);
    } else if (n.type === 'IDENTITY_VERIFIED' || n.type === 'ACCOUNT_RESTRICTED') {
      navigate('/profile');
    } else if (n.type === 'REVIEW_RECEIVED') {
      navigate('/trust');
    }
  };

  if (isLoading) {
    return <div className="p-12 animate-pulse text-trust-blue font-black uppercase tracking-widest text-center">Syncing Marketplace Alerts...</div>;
  }

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      <header className="px-12 py-8 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Notifications</h1>
          <p className="text-trust-blue font-bold text-xs uppercase tracking-widest opacity-60">Real-time alerts & activity logs</p>
        </div>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={() => markAllRead()}
            className="text-[10px] font-black text-trust-green uppercase tracking-widest hover:underline"
          >
            Mark all as read
          </button>
        )}
      </header>

      <div className="p-12 max-w-4xl">
        <div className="space-y-3">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div 
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={cn(
                  "p-6 rounded-xl border transition-all cursor-pointer group flex items-start justify-between gap-6 shadow-sm",
                  n.is_read 
                    ? "bg-white border-gray-100 opacity-60 shadow-none" 
                    : "bg-white border-trust-green/20 border-l-4 border-l-trust-green hover:shadow-md"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform",
                    n.is_read ? "bg-gray-50" : "bg-trust-green/5"
                  )}>
                    {getIcon(n.type)}
                  </div>
                  <div className="space-y-1">
                    <h3 className={cn(
                      "text-sm font-black uppercase tracking-tight",
                      n.is_read ? "text-gray-400" : "text-foreground"
                    )}>{n.title}</h3>
                    <p className={cn(
                      "text-xs font-medium leading-relaxed",
                      n.is_read ? "text-gray-400" : "text-gray-500"
                    )}>{n.body}</p>
                    <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest pt-1">
                      {formatRelativeTime(new Date(n.created_at))}
                    </p>
                  </div>
                </div>
                {!n.is_read && (
                  <div className="w-2 h-2 rounded-full bg-trust-green shrink-0 mt-2" />
                )}
                <div className="shrink-0 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              </div>
            ))
          ) : (
            <div className="py-32 bg-white rounded-2xl border border-gray-100 border-dashed text-center space-y-6 shadow-sm">
               <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                 <Inbox className="text-gray-200" size={32} />
               </div>
               <div className="space-y-1">
                 <p className="text-lg font-black text-foreground uppercase tracking-tight">All Caught Up</p>
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Your marketplace activity is perfectly synced.</p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
