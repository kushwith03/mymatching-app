import {
  LayoutGrid,
  MessageSquare,
  Heart,
  Plus,
  User,
  ShieldCheck,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuthStore } from "@/store/authStore";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useMyScheduleCounts } from "@/features/activities/hooks/useMySchedule";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BottomNav = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { unreadCount } = useNotifications();
  const { data: scheduleCounts } = useMyScheduleCounts();

  const navItems = [
    { icon: LayoutGrid, label: "Explore", path: "/", badge: scheduleCounts?.pending },
    ...(user
      ? [
          { icon: Heart, label: "Dating", path: "/dating" },
          { 
            icon: Plus, 
            label: "Create", 
            path: "/activities/create",
            isCreate: true 
          },
          { icon: MessageSquare, label: "Chat", path: "/messages" },
          {
            icon: () => (
              <div className={cn("w-6 h-6 rounded-full overflow-hidden flex items-center justify-center relative", location.pathname.startsWith("/profile") ? "ring-2 ring-primary ring-offset-1 ring-offset-surface" : "border border-surface-dim")}>
                {user.profile_photo_url ? (
                  <img src={user.profile_photo_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={14} className="text-primary" />
                )}
              </div>
            ),
            label: "Profile",
            path: user.username ? `/profile/${user.username}` : "/profile",
            isProfile: true,
            badge: unreadCount,
          },
        ]
      : [{ icon: ShieldCheck, label: "Login", path: "/auth/login" }]),
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-surface-dim z-[100] px-2 py-2.5 flex items-center justify-around pb-safe shadow-[0_-4px_24px_rgba(45,90,76,0.04)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path || (item.isProfile && location.pathname.startsWith("/profile"));
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 min-w-[56px] transition-all relative",
              isActive && !item.isCreate
                ? "text-primary"
                : "text-text-secondary opacity-50 hover:opacity-100",
              (item.isCreate || item.isProfile) && "opacity-100" // Ensure Create and Profile are always fully opaque
            )}
          >
            {isActive && !item.isProfile && !item.isCreate && (
              <div className="absolute -top-3 w-8 h-0.5 bg-primary rounded-b-full shadow-[0_2px_8px_rgba(45,90,76,0.5)]" />
            )}
            <div className="relative">
              {item.isCreate ? (
                <div className="w-10 h-10 -mt-3 bg-primary text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                  <item.icon size={22} strokeWidth={2.5} />
                </div>
              ) : item.isProfile ? (
                <item.icon />
              ) : (
                <item.icon
                  size={24}
                  strokeWidth={isActive ? 2 : 1.5}
                  className={cn(isActive && "drop-shadow-sm")}
                />
              )}
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-destructive-red text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm z-10">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
            </div>
            {!item.isCreate && (
              <span
                className={cn(
                  "text-[10px] font-medium mt-0.5",
                  isActive ? "block" : "hidden"
                )}
              >
                {item.label}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};
