import {
  LayoutGrid,
  Calendar,
  ShieldCheck,
  Bell,
  MessageSquare,
  Heart,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useNotifications } from "@/hooks/useNotifications";
import { useMyScheduleCounts } from "@/hooks/useMySchedule";
import { useAuthStore } from "@/store/authStore";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BottomNav = () => {
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const { data: scheduleCounts } = useMyScheduleCounts();

  const { user } = useAuthStore();

  const navItems = [
    { icon: LayoutGrid, label: "Explore", path: "/" },
    ...(user
      ? [
          { icon: Heart, label: "Dating", path: "/dating" },
          {
            icon: Calendar,
            label: "Activities",
            path: "/activities",
            badge: scheduleCounts?.pending,
          },
          { icon: MessageSquare, label: "Chat", path: "/messages" },
          { icon: ShieldCheck, label: "Trust", path: "/trust" },
          {
            icon: Bell,
            label: "Alerts",
            path: "/notifications",
            badge: unreadCount,
          },
        ]
      : [{ icon: ShieldCheck, label: "Login", path: "/auth/login" }]),
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-surface-dim z-[100] px-2 py-2.5 flex items-center justify-around pb-safe shadow-[0_-4px_24px_rgba(45,90,76,0.04)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 min-w-[56px] transition-all relative",
              isActive
                ? "text-primary"
                : "text-text-secondary opacity-50 hover:opacity-100",
            )}
          >
            {isActive && (
              <div className="absolute -top-3 w-8 h-0.5 bg-primary rounded-b-full shadow-[0_2px_8px_rgba(45,90,76,0.5)]" />
            )}
            <div className="relative">
              <item.icon
                size={22}
                strokeWidth={isActive ? 2 : 1.5}
                className={cn(isActive && "drop-shadow-sm")}
              />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-destructive-red text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-[10px] font-medium",
                isActive ? "opacity-100" : "opacity-0 h-0 overflow-hidden",
              )}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
