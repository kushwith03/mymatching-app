import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

import { useAuthStore } from '@/store/authStore';

interface MapEmptyOverlayProps {
  isVisible: boolean;
}

export default function MapEmptyOverlay({ isVisible }: MapEmptyOverlayProps) {
  const user = useAuthStore((state) => state.user);

  if (!isVisible) return null;

  if (!user) {
    return (
      <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/60 backdrop-blur-[4px] pointer-events-none">
        <div className="bg-white p-12 rounded-3xl shadow-2xl border border-[#E5E7EB] text-center space-y-6 max-w-sm pointer-events-auto">
          <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto text-primary">
             <Search size={40} className="opacity-80" />
          </div>
          <div className="space-y-2">
            <h4 className="text-xl font-black text-gray-900 uppercase tracking-tight">Community Map</h4>
            <p className="text-xs text-gray-500 font-medium leading-relaxed uppercase tracking-wider">
              Some activities require a Trust Tier to view. Sign in to explore all hidden activities in this area.
            </p>
          </div>
          <Link to="/auth" className="inline-block w-full bg-primary text-white px-10 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20">
            Log In to Explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/60 backdrop-blur-[2px] pointer-events-none">
      <div className="bg-white p-12 rounded-3xl shadow-2xl border border-[#E5E7EB] text-center space-y-6 max-w-sm pointer-events-auto">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
           <Search size={40} />
        </div>
        <div className="space-y-2">
          <h4 className="text-xl font-bold text-gray-900 uppercase tracking-tight">No activities here</h4>
          <p className="text-xs text-gray-500 font-medium leading-relaxed uppercase tracking-wider">Try expanding your search radius or initiate a new intent.</p>
        </div>
        <Link to="/activities/create" className="inline-block bg-[#064E3B] text-white px-10 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-[#064E3B]/20">
          Launch Activity
        </Link>
      </div>
    </div>
  );
}
