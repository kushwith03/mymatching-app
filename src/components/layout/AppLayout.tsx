import { Outlet, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { FeedbackModal } from '../feedback/FeedbackModal';

export const AppLayout = () => {
  return (
    <div className="flex min-h-screen bg-background w-full">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-end px-8 sticky top-0 z-10">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-trust-blue">Trust Score:</span>
              <span className="text-sm font-bold text-trust-green">4.8</span>
            </div>
            <Link 
              to="/activities/create"
              className="bg-trust-green text-white px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest hover:opacity-90 transition-all shadow-lg shadow-trust-green/10"
            >
              Launch Activity
            </Link>
          </div>
        </header>
        <div className="w-full">
          <Outlet />
        </div>
      </main>
      <FeedbackModal />
    </div>
  );
};
