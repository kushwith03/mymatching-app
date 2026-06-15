import { useEffect } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { Bell, CheckCircle2, UserPlus, Star, ShieldAlert, Clock, ChevronRight, Inbox, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NotificationSkeleton from './components/NotificationSkeleton';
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
      case 'JOIN_REQUEST': return <UserPlus size={18} className="text-primary" />;
      case 'JOIN_APPROVED': return <CheckCircle2 size={18} className="text-primary" />;
      case 'JOIN_REJECTED': return <ShieldAlert size={18} className="text-destructive-red" />;
      case 'WAITLIST_PROMOTED': return <Clock size={18} className="text-reliability-amber" />;
      case 'REVIEW_RECEIVED': return <Star size={18} className="text-reliability-amber" />;
      case 'IDENTITY_VERIFIED': return <ShieldAlert size={18} className="text-primary" />;
      case 'ACCOUNT_RESTRICTED': return <ShieldAlert size={18} className="text-destructive-red" />;
      case 'COORDINATION_UPDATE': return <MessageSquare size={18} className="text-primary" />;
      default: return <Bell size={18} className="text-text-secondary opacity-50" />;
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
    return <NotificationSkeleton />;
  }

  return (
    <div className="w-full min-h-screen bg-canvas">
      <header className="px-12 py-8 bg-surface border-b border-surface-dim flex items-center justify-between shadow-elevation-1">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-text-primary tracking-tight uppercase">Notifications</h1>
          <p className="text-primary font-bold text-xs uppercase tracking-widest opacity-60">Real-time alerts & activity logs</p>
        </div>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={() => markAllRead()}
            className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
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
                  "p-6 rounded-xl border transition-all cursor-pointer group flex items-start justify-between gap-6 shadow-elevation-1",
                  n.is_read 
                    ? "bg-surface border-surface-dim opacity-60 shadow-none" 
                    : "bg-surface border-primary/20 border-l-4 border-l-primary hover:shadow-elevation-2"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform",
                    n.is_read ? "bg-surface-dim" : "bg-primary/10"
                  )}>
                    {getIcon(n.type)}
                  </div>
                  <div className="space-y-1">
                    <h3 className={cn(
                      "text-sm font-black uppercase tracking-tight",
                      n.is_read ? "text-text-secondary" : "text-text-primary"
                    )}>{n.title}</h3>
                    <p className={cn(
                      "text-xs font-medium leading-relaxed",
                      n.is_read ? "text-text-secondary opacity-70" : "text-text-secondary"
                    )}>{n.body}</p>
                    <p className="text-[9px] font-bold text-text-secondary opacity-50 uppercase tracking-widest pt-1">
                      {formatRelativeTime(new Date(n.created_at))}
                    </p>
                  </div>
                </div>
                {!n.is_read && (
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                )}
                <div className="shrink-0 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight size={18} className="text-text-secondary opacity-50" />
                </div>
              </div>
            ))
          ) : (
            <div className="py-32 bg-surface rounded-2xl border border-surface-dim border-dashed text-center space-y-6 shadow-elevation-1">
               <div className="w-20 h-20 bg-canvas rounded-full flex items-center justify-center mx-auto border border-surface-dim shadow-inner">
                 <Inbox className="text-text-secondary opacity-50" size={32} />
               </div>
               <div className="space-y-1">
                 <p className="text-lg font-black text-text-primary uppercase tracking-tight">All Caught Up</p>
                 <p className="text-xs text-text-secondary font-bold uppercase tracking-widest">Your marketplace activity is perfectly synced.</p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
