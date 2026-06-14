import { Outlet, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { FeedbackModal } from '../feedback/FeedbackModal';
import { NotificationToast } from '../notifications/NotificationToast';
import { Search, Plus, User } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

export const AppLayout = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('q') || '');
  const debounceTimerRef = useRef<any>(null);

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
    <div className="flex h-screen bg-[#F9FAFB] w-full font-sans overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 pb-[64px] lg:pb-0 relative">
        {/* Content Header: Fully Responsive */}
        <header className="h-16 lg:h-20 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-4 lg:px-10 z-10 shrink-0 sticky top-0">
          
          {/* Mobile Logo & Profile */}
          <div className="flex lg:hidden items-center gap-3">
             <Link to="/profile" className="w-9 h-9 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-[#064E3B]">
                <User size={20} />
             </Link>
          </div>

          {/* Centered Search: Expandable on Mobile, Fixed on Desktop */}
          <div className="flex-1 max-w-2xl relative px-2">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search intents..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/10 focus:border-[#064E3B] transition-all text-xs font-bold uppercase tracking-tight"
            />
          </div>

          {/* Actions: Large on Desktop, Icon-only on Mobile */}
          <div className="flex items-center gap-3">
            <Link 
              to="/activities/create"
              className="flex items-center gap-2 bg-[#064E3B] text-white p-2.5 lg:px-6 lg:py-2.5 rounded-2xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-[#064E3B]/10"
            >
              <Plus size={20} />
              <span className="hidden lg:inline uppercase tracking-widest">Launch Intent</span>
            </Link>
          </div>
        </header>

        {/* Page Content: Stretches to fill available space */}
        <div className="flex-1 min-h-0 relative overflow-y-auto custom-scrollbar">
          <Outlet />
        </div>

        <BottomNav />
      </main>
      <FeedbackModal />
      <NotificationToast />
    </div>
  );
};
