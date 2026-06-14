import { Outlet, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { FeedbackModal } from '../feedback/FeedbackModal';
import { NotificationToast } from '../notifications/NotificationToast';
import { Search, Plus } from 'lucide-react';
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

    // Clear previous timer if user is still typing
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Standard 500ms debounce
    debounceTimerRef.current = setTimeout(() => {
      if (val.trim()) {
        navigate(`/?q=${encodeURIComponent(val.trim())}`);
      } else {
        navigate('/');
      }
    }, 500);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  return (
    <div className="flex h-screen bg-[#F9FAFB] w-full font-sans overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {/* Content Header: Global across main area */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 z-10 shrink-0">
          <div className="flex-1 max-w-2xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search activities, locations, hosts..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-[#064E3B]/10 focus:border-[#064E3B] transition-all text-sm font-medium"
            />
          </div>

          <div className="flex items-center gap-6">
            <Link 
              to="/activities/create"
              className="flex items-center gap-2 bg-[#064E3B] text-white px-6 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-all shadow-lg shadow-[#064E3B]/10"
            >
              <Plus size={18} />
              Launch Activity
            </Link>
          </div>
        </header>

        {/* Page Content: Stretches to fill available space */}
        <div className="flex-1 min-h-0 relative overflow-y-auto custom-scrollbar">
          <Outlet />
        </div>
      </main>
      <FeedbackModal />
      <NotificationToast />
    </div>
  );
};
