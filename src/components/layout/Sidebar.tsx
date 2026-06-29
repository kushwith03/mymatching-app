import {
  LayoutGrid,
  Calendar,
  ShieldCheck,
  Bell,
  MessageSquare,
  LogOut,
  Users,
  Search,
  Plus,
  Heart,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuthStore } from "@/store/authStore";
import { useTrustProfile } from "@/hooks/useTrustProfile";
import { useNotifications } from "@/hooks/useNotifications";
import { useMyScheduleCounts } from "@/hooks/useMySchedule";
import api from "@/lib/api";
import { useState, useRef, useEffect } from "react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuthStore();
  const { data: trustProfile } = useTrustProfile();
  const { unreadCount } = useNotifications();
  const { data: scheduleCounts } = useMyScheduleCounts();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navItems = [
    { icon: LayoutGrid, label: "Explore", path: "/" },
    ...(user
      ? [
          { icon: Heart, label: "Dating", path: "/dating" },
          {
            icon: Calendar,
            label: "My Activities",
            path: "/activities",
            badge: scheduleCounts?.pending,
          },
          { icon: Users, label: "Clubs & Squads", path: "/clubs" },
          { icon: Users, label: "Friends", path: "/friends" },
          { icon: ShieldCheck, label: "Trust Dashboard", path: "/trust" },
          { icon: MessageSquare, label: "Messages", path: "/messages" },
          {
            icon: Bell,
            label: "Notifications",
            path: "/notifications",
            badge: unreadCount,
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      logout();
      navigate("/auth/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/");
    }
  };

  const getTierLabel = (tier: string) => {
    switch (tier) {
      case "NEW_MEMBER":
        return "New Member";
      case "RELIABLE_MEMBER":
        return "Reliable Member";
      case "TRUSTED_MEMBER":
        return "Trusted Member";
      case "ELITE_MEMBER":
        return "Elite Member";
      default:
        return "New Member";
    }
  };

  return (
    <aside className="hidden lg:flex w-[260px] bg-surface border-r border-surface-dim h-screen sticky top-0 flex-col z-20 shrink-0 shadow-elevation-1">
      {/* Top Section: Logo & Actions */}
      <div className="p-6 pb-2 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center">
            <img
              src="/favicon.svg"
              alt="MyMatching Logo"
              className="w-8 h-8 drop-shadow-sm"
            />
          </div>
          <h1 className="text-lg font-black text-text-primary tracking-tight">
            MyMatching
          </h1>
        </div>

        <div className="space-y-2">
          {user && (
            <Link
              to="/activities/create"
              className="flex items-center gap-3 px-3 py-2 bg-primary text-white rounded-md text-sm font-bold hover:bg-primary-hover transition-all shadow-elevation-1 w-full"
            >
              <Plus size={16} />
              <span>Launch Intent</span>
            </Link>
          )}
          <form onSubmit={handleSearchSubmit} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search
                size={16}
                className="text-text-secondary opacity-50 group-focus-within:text-primary group-focus-within:opacity-100 transition-colors"
              />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-12 py-2 bg-surface text-text-primary border border-surface-dim rounded-md text-sm font-medium placeholder:text-text-secondary hover:border-primary/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all outline-none"
            />
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
              <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest border border-surface-dim px-1.5 py-0.5 rounded">
                Ctrl K
              </span>
            </div>
          </form>
        </div>
      </div>

      {/* Middle Section: Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 mt-4 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-md transition-all text-sm font-medium relative group",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-text-secondary hover:bg-canvas hover:text-text-primary",
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  size={16}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={cn(
                    isActive
                      ? "text-primary"
                      : "text-text-secondary opacity-60 group-hover:opacity-100",
                  )}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-primary text-white px-1.5 py-0.5 rounded text-[10px] font-black min-w-[18px] text-center shadow-elevation-1">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section: User Profile */}
      <div className="p-4 border-t border-surface-dim bg-canvas/50">
        {user ? (
          <>
            <Link
              to={`/profile/${user.username}`}
              className="flex items-center justify-between p-2 rounded-md hover:bg-surface border border-transparent hover:border-surface-dim hover:shadow-elevation-1 transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {user.profile_photo_url ? (
                  <img
                    src={user.profile_photo_url}
                    alt={user.display_name || ""}
                    className="w-8 h-8 rounded-full object-cover border border-surface-dim"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-black text-xs uppercase shadow-elevation-1">
                    {user.display_name?.slice(0, 1) || "U"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-black text-text-primary truncate">
                    {user.display_name || "User"}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-[10px] font-bold text-trust-indigo uppercase tracking-widest flex items-center gap-1">
                      <ShieldCheck size={10} />
                      {trustProfile ? getTierLabel(trustProfile.tier) : "New"}
                    </span>
                  </div>
                </div>
              </div>
            </Link>

            <div className="flex flex-col gap-1 mt-2">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-bold text-text-secondary opacity-60 hover:text-destructive-red hover:bg-destructive-red/10 transition-all"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-[10px] text-text-secondary text-center px-2 mb-1 uppercase font-bold tracking-wider">
              Join the community
            </p>
            <Link
              to="/auth/login"
              className="w-full flex items-center justify-center py-2.5 rounded-md text-xs font-black bg-primary text-white hover:bg-primary-hover shadow-elevation-1 transition-all"
            >
              Sign Up or Log In
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
};
