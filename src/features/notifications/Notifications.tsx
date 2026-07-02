import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import {
  Bell,
  CheckCircle2,
  UserPlus,
  Star,
  ShieldAlert,
  Clock,
  ChevronRight,
  Inbox,
  MessageSquare,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import NotificationSkeleton from "./components/NotificationSkeleton";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Simple native relative time formatter
function formatRelativeTime(date: Date) {
  const diff = (new Date().getTime() - date.getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Notifications() {
  const { notifications, isLoading, unreadCount, markRead, markAllRead, markAllAsSeen } =
    useNotifications();
  const navigate = useNavigate();

  // Mark all notifications as seen when opening the page
  useEffect(() => {
    if (unreadCount > 0) {
      markAllAsSeen();
    }
  }, [unreadCount, markAllAsSeen]);

  const getIcon = (type: string) => {
    switch (type) {
      case "JOIN_REQUEST":
        return <UserPlus size={18} className="text-primary" />;
      case "JOIN_APPROVED":
        return <CheckCircle2 size={18} className="text-primary" />;
      case "JOIN_REJECTED":
        return <ShieldAlert size={18} className="text-destructive-red" />;
      case "WAITLIST_PROMOTED":
        return <Clock size={18} className="text-reliability-amber" />;
      case "REVIEW_RECEIVED":
        return <Star size={18} className="text-reliability-amber" />;
      case "IDENTITY_VERIFIED":
        return <ShieldAlert size={18} className="text-primary" />;
      case "ACCOUNT_RESTRICTED":
        return <ShieldAlert size={18} className="text-destructive-red" />;
      case "COORDINATION_UPDATE":
        return <MessageSquare size={18} className="text-primary" />;
      default:
        return <Bell size={18} className="text-text-secondary opacity-50" />;
    }
  };

  const handleNotificationClick = (n: any) => {
    if (!n.is_read) markRead(n.id);

    // Deep linking logic
    if (n.type === "COORDINATION_UPDATE") {
      navigate(`/activities/${n.activity_id}?tab=coordination`);
    } else if (n.activity_id) {
      navigate(`/activities/${n.activity_id}`);
    } else if (
      n.type === "IDENTITY_VERIFIED" ||
      n.type === "ACCOUNT_RESTRICTED"
    ) {
      navigate("/profile");
    } else if (n.type === "REVIEW_RECEIVED") {
      navigate("/trust");
    }
  };

  if (isLoading) {
    return <NotificationSkeleton />;
  }

  return (
    <div className="w-full min-h-screen bg-canvas">
      <header className="px-6 py-6 md:px-12 md:py-8 bg-surface border-b border-surface-dim flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 shadow-elevation-1">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-text-primary tracking-tight uppercase">
            Notifications
          </h1>
          <p className="text-primary font-bold text-xs uppercase tracking-widest opacity-60">
            Real-time alerts & activity logs
          </p>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            onClick={() => markAllRead()}
            className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline bg-primary/5 px-3 py-1.5 rounded-md"
          >
            Mark all as read
          </button>
        )}
      </header>

      <div className="p-4 md:p-12 max-w-4xl mx-auto">
        <div className="space-y-3">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={cn(
                  "p-5 md:p-6 rounded-2xl border transition-all cursor-pointer group flex items-start justify-between gap-4 md:gap-6",
                  n.is_read
                    ? "bg-surface border-surface-dim hover:bg-surface-dim/30 shadow-none"
                    : "bg-surface border-primary/20 bg-primary/[0.02] shadow-elevation-1 hover:shadow-elevation-2 ring-1 ring-primary/10",
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm",
                      n.is_read
                        ? "bg-surface-dim/50 border border-surface-dim"
                        : "bg-white border border-primary/20 shadow-primary/10",
                    )}
                  >
                    {getIcon(n.type)}
                  </div>
                  <div className="space-y-1.5 pt-0.5">
                    <h3
                      className={cn(
                        "text-sm font-black uppercase tracking-tight",
                        n.is_read ? "text-text-secondary" : "text-text-primary",
                      )}
                    >
                      {n.title}
                    </h3>
                    <p
                      className={cn(
                        "text-xs font-medium leading-relaxed max-w-2xl",
                        n.is_read
                          ? "text-text-secondary opacity-80"
                          : "text-text-secondary",
                      )}
                    >
                      {n.body}
                    </p>
                    <p className="text-[10px] font-bold text-text-secondary opacity-50 uppercase tracking-widest pt-1 flex items-center gap-1.5">
                      <Clock size={10} />
                      {formatRelativeTime(new Date(n.created_at))}
                    </p>
                  </div>
                </div>
                {!n.is_read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 mt-3 shadow-[0_0_8px_rgba(45,90,76,0.5)]" />
                )}
                <div className="shrink-0 pt-3 opacity-0 md:group-hover:opacity-100 transition-opacity hidden md:block">
                  <ChevronRight
                    size={18}
                    className="text-text-secondary opacity-50"
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="py-32 bg-surface rounded-2xl border border-surface-dim border-dashed text-center space-y-6 shadow-elevation-1">
              <div className="w-20 h-20 bg-canvas rounded-full flex items-center justify-center mx-auto border border-surface-dim shadow-inner">
                <Inbox className="text-text-secondary opacity-50" size={32} />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-black text-text-primary uppercase tracking-tight">
                  All Caught Up
                </p>
                <p className="text-xs text-text-secondary font-bold uppercase tracking-widest">
                  Your marketplace activity is perfectly synced.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
