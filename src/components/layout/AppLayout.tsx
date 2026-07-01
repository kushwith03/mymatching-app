import { Outlet, Link, useNavigate, useSearchParams } from "react-router-dom";
import { Suspense, useState, useEffect, useRef } from "react";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { FeedbackModal } from "../feedback/FeedbackModal";
import { NotificationToast } from "../notifications/NotificationToast";
import { Search, Plus, User } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import DemoDataControl from "../admin/DemoDataControl";

import { useUser } from "@/hooks/useUser";

export const AppLayout = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const debounceTimerRef = useRef<any>(null);
  const { user } = useAuthStore();

  // Silently fetch user profile on app load to sync OAuth logins
  useUser();

  // Sync internal state with URL params (e.g. if navigated back)
  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (q !== searchValue) {
      setSearchValue(q);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearch = (val: string) => {
    setSearchValue(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (val.trim()) {
        navigate(`/?q=${encodeURIComponent(val.trim())}`);
      } else {
        navigate("/");
      }
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  return (
    <div className="flex h-screen bg-canvas w-full font-sans overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 pb-[64px] lg:pb-0 relative">
        {/* Content Header: Mobile Only (Desktop moved to Sidebar) */}
        <header className="lg:hidden h-14 bg-surface/95 backdrop-blur-md border-b border-surface-dim flex items-center justify-between px-4 z-10 shrink-0 sticky top-0 shadow-sm">
          {/* Mobile Logo & Profile */}
          <div className="flex items-center gap-3">
            <Link
              to={user?.username ? `/profile/${user.username}` : "/profile"}
              className="w-8 h-8 rounded-full bg-canvas border border-surface-dim flex items-center justify-center text-primary overflow-hidden shadow-sm"
            >
              {user?.profile_photo_url ? (
                <img
                  src={user.profile_photo_url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={18} />
              )}
            </Link>
          </div>

          {/* Centered Search: Expandable on Mobile */}
          <div className="flex-1 max-w-2xl relative px-3">
            <Search
              className="absolute left-6 top-1/2 -translate-y-1/2 text-text-secondary opacity-50"
              size={14}
            />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-1.5 bg-canvas border border-surface-dim rounded-full focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-[13px] font-medium shadow-inner"
            />
          </div>

          {/* Actions: Icon-only on Mobile */}
          <div className="flex items-center">
            <Link
              to="/activities/create"
              className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full hover:bg-primary-hover transition-all shadow-sm"
            >
              <Plus size={18} />
            </Link>
          </div>
        </header>

        {/* Page Content: Stretches to fill available space */}
        <div className="flex-1 min-h-0 relative overflow-y-auto custom-scrollbar">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full w-full">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </div>

        <BottomNav />
      </main>
      <FeedbackModal />
      <NotificationToast />
      <DemoDataControl />
    </div>
  );
};