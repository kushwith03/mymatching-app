import { Outlet, Link, useNavigate, useSearchParams } from "react-router-dom";
import { Suspense, useState, useEffect, useRef } from "react";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { FeedbackModal } from "../feedback/FeedbackModal";
import { NotificationToast } from "../notifications/NotificationToast";
import { UpdateModal } from "./UpdateModal";
import { Search, Bell } from "lucide-react";
import DemoDataControl from "../admin/DemoDataControl";
import { MobileMenu } from "./MobileMenu";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";

import { useUser } from "@/features/auth/hooks/useUser";

export const AppLayout = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");
  const debounceTimerRef = useRef<any>(null);
  const { unreadCount } = useNotifications();

  // Silently fetch user profile on app load to sync OAuth logins
  useUser();

  // Sync internal state with URL params (e.g. if navigated back)
  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (q !== searchValue) {
      setSearchValue(q);
    }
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
          {/* Mobile Logo */}
          <div className="flex items-center gap-2">
            <Link to="/" className="w-8 h-8 flex items-center justify-center">
              <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="Logo" className="w-7 h-7 drop-shadow-sm" />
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

          {/* Actions: Notifications & Menu */}
          <div className="flex items-center gap-1">
            <Link
              to="/notifications"
              className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-full transition-colors relative"
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-destructive-red text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <MobileMenu />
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
      <UpdateModal />
      <DemoDataControl />
    </div>
  );
};
