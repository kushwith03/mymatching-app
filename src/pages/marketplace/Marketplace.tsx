import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { Search, AlertCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ActivityCard from '@/components/activities/ActivityCard';
import MarketplaceMap from './components/MarketplaceMap';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
  const [filters, setFilters] = useState({
    category: '',
    distance: 500000,
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
  });

  // Correctly handle geolocation side effect
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFilters(prev => ({
          ...prev,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }));
      });
    }
  }, []);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['activities', filters, queryParam],
    queryFn: async () => {
      const { data } = await api.get('/activities', { 
        params: { ...filters, query: queryParam } 
      });
      return data;
    },
    retry: 1,
  });

  const activities = data?.activities || [];

  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({ ...prev, category: category === 'All' ? '' : category.toUpperCase() }));
  };

  const handleMarkerClick = (id: string) => {
    setActiveActivityId(id);
    const element = cardRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="h-full w-full bg-[#F9FAFB] flex flex-col overflow-hidden relative">
      {/* Page Split-View */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Column: Activity Feed (40%) */}
        <div className="w-[40%] h-full flex flex-col border-r border-[#E5E7EB] bg-white min-w-[400px]">
          {/* Sub-header: Filter Chips */}
          <div className="p-6 border-b border-[#E5E7EB] shrink-0 overflow-x-auto scrollbar-hide flex gap-2 bg-white z-10 shadow-sm">
            {['All', 'Trekking', 'Sports', 'Study Groups', 'Indoor'].map(cat => {
              const isActive = (cat === 'All' && filters.category === '') || (filters.category === cat.toUpperCase());
              return (
                <button 
                  key={cat} 
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "px-4 py-1.5 text-[11px] font-bold rounded-full border transition-all uppercase tracking-widest shrink-0",
                    isActive
                      ? "bg-[#064E3B] text-white border-[#064E3B] shadow-sm"
                      : "bg-white text-gray-500 border-[#E5E7EB] hover:border-gray-300"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[#F9FAFB]/30">
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="aspect-video bg-white border border-[#E5E7EB] rounded-[32px] animate-pulse shadow-soft" />
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 px-10">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-400">
                   <AlertCircle size={32} />
                </div>
                <div className="space-y-1">
                   <p className="font-bold text-gray-900 uppercase tracking-tight">Sync Failure</p>
                   <p className="text-xs text-gray-500 leading-relaxed">We could not sync with the activity registry. Please check your connection.</p>
                </div>
                <button onClick={() => refetch()} className="px-8 py-3 bg-white text-[#064E3B] border border-[#E5E7EB] rounded-2xl font-bold text-xs uppercase tracking-widest hover:shadow-soft transition-all mt-4">Retry Connection</button>
              </div>
            ) : activities.length > 0 ? (
              <>
                <div className="flex items-center justify-between px-2">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Verified Results</p>
                   {queryParam && <p className="text-[10px] font-bold text-[#064E3B] uppercase italic">"{queryParam}"</p>}
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {activities.map((activity: any) => (
                    <ActivityCard 
                      key={activity.id} 
                      ref={el => { cardRefs.current[activity.id] = el; }}
                      activity={activity} 
                      isActive={activeActivityId === activity.id}
                      onHover={setActiveActivityId}
                      onClick={setActiveActivityId}
                    />
                  ))}
                </div>
                <div className="h-20" />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-in fade-in duration-700 px-10">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-soft border border-gray-100">
                  <Search size={32} className="text-gray-200" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-bold text-gray-900 uppercase tracking-tight">Marketplace Clear</p>
                  <p className="text-xs text-gray-500 leading-relaxed max-w-[280px] mx-auto">
                    {queryParam 
                      ? `No intents match "${queryParam}". Try broadening your search or change categories.` 
                      : "No active activities in this area. Be the first to launch an intent!"}
                  </p>
                </div>
                {queryParam && (
                  <button 
                    onClick={() => {
                      const url = new URL(window.location.href);
                      url.searchParams.delete('q');
                      window.history.pushState({}, '', url);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                    className="text-[10px] font-black text-[#064E3B] uppercase tracking-widest hover:underline"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Map (60%) */}
        <div className="w-[60%] h-full bg-gray-50 relative overflow-hidden flex-1">
          <MarketplaceMap 
            activities={activities} 
            userLocation={filters.lat && filters.lng ? { lat: filters.lat, lng: filters.lng } : undefined}
            activeActivityId={activeActivityId}
            onActivityHover={setActiveActivityId}
            onMarkerClick={handleMarkerClick}
          />
        </div>
      </div>
    </div>
  );
}
