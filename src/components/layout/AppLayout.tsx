import { Outlet, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Suspense, useState, useEffect, useRef } from 'react';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { FeedbackModal } from '../feedback/FeedbackModal';
import { NotificationToast } from '../notifications/NotificationToast';
import { Search, Plus, User, Settings } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

import { useUser } from '@/hooks/useUser';

export const AppLayout = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('q') || '');
  const debounceTimerRef = useRef<any>(null);
  const { user } = useAuthStore();
  
  // Silently fetch user profile on app load to sync OAuth logins
  useUser();

  // Sync internal state with URL params (e.g. if navigated back)
  useEffect(() => {
    const q = searchParams.get('q') || '';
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
        navigate('/');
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
        <header className="lg:hidden h-16 bg-surface border-b border-surface-dim flex items-center justify-between px-4 z-10 shrink-0 sticky top-0 shadow-elevation-1">
          
          {/* Mobile Logo & Profile */}
          <div className="flex items-center gap-3">
             <Link to={user?.username ? `/profile/${user.username}` : '/profile'} className="w-9 h-9 rounded-full bg-canvas border border-surface-dim flex items-center justify-center text-primary shadow-inner">
                {user?.profile_photo_url ? (
                  <img src={user.profile_photo_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User size={20} />
                )}
             </Link>
          </div>

          {/* Centered Search: Expandable on Mobile */}
          <div className="flex-1 max-w-2xl relative px-2">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-secondary opacity-50" size={16} />
            <input 
              type="text" 
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 bg-canvas border border-surface-dim rounded-md focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-xs font-bold uppercase tracking-tight shadow-inner"
            />
          </div>

          {/* Actions: Icon-only on Mobile */}
          <div className="flex items-center gap-3">
            <Link 
              to="/profile"
              className="text-text-secondary hover:text-primary transition-colors p-2"
            >
              <Settings size={20} />
            </Link>
            <Link 
              to="/activities/create"
              className="flex items-center gap-2 bg-primary text-white p-2 rounded-md hover:bg-primary-hover transition-all shadow-elevation-1"
            >
              <Plus size={20} />
            </Link>
          </div>
        </header>

        {/* Page Content: Stretches to fill available space */}
        <div className="flex-1 min-h-0 relative overflow-y-auto custom-scrollbar">
          <Suspense fallback={<div className="flex items-center justify-center h-full w-full"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>}>
            <Outlet />
          </Suspense>
        </div>

        <BottomNav />
      </main>
      <FeedbackModal />
      <NotificationToast />
    </div>
  );
};
