import {
  LayoutGrid,
  Calendar,
  Bell,
  MessageSquare,
  Users,
  Heart,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useTrustProfile } from "@/features/trust/hooks/useTrustProfile";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useMyScheduleCounts } from "@/features/activities/hooks/useMySchedule";
import api from "@/lib/api";
import { useState, useRef, useEffect } from "react";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarNav } from "./SidebarNav";
import { SidebarFooter } from "./SidebarFooter";

export const Sidebar = () => {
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

  return (
    <aside className="hidden lg:flex w-[260px] bg-surface border-r border-surface-dim h-screen sticky top-0 flex-col z-20 shrink-0 shadow-elevation-1">
      <SidebarHeader
        user={user}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearchSubmit={handleSearchSubmit}
        searchInputRef={searchInputRef}
      />

      <SidebarNav navItems={navItems} />

      <SidebarFooter
        user={user}
        trustProfile={trustProfile}
        handleLogout={handleLogout}
      />
    </aside>
  );
};
