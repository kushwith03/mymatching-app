import { Outlet, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { FeedbackModal } from '../feedback/FeedbackModal';
import { NotificationToast } from '../notifications/NotificationToast';
import { Search, Plus } from 'lucide-react';

export const AppLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#F9FAFB] w-full font-sans">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Content Header: Global across main area */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 sticky top-0 z-10 shrink-0">
          <div className="flex-1 max-w-2xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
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

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-[1920px] mx-auto min-h-full">
            <Outlet />
          </div>
        </div>
      </main>
      <FeedbackModal />
      <NotificationToast />
    </div>
  );
};
