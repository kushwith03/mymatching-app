import { useState, lazy, Suspense, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, AlertCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ActivityCard from '@/components/activities/ActivityCard';

const MarketplaceMap = lazy(() => import('./components/MarketplaceMap'));

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Marketplace() {
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
  const [filters, setFilters] = useState({
    category: '',
    distance: 500000,
    query: '',
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
  });

  useState(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFilters(prev => ({
          ...prev,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }));
      });
    }
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['activities', filters],
    queryFn: async () => {
      const { data } = await api.get('/activities', { params: filters });
      return data;
    },
    retry: 1,
  });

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
    <div className="h-full w-full bg-[#F9FAFB] flex flex-col overflow-hidden">
      {/* Page Split-View */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Column: Activity Feed (40%) */}
        <div className="w-[40%] h-full flex flex-col border-r border-[#E5E7EB] bg-white">
          {/* Sub-header: Filter Chips */}
          <div className="p-6 border-b border-[#E5E7EB] shrink-0 overflow-x-auto scrollbar-hide flex gap-2">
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
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="aspect-video bg-gray-50 border border-[#E5E7EB] rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <AlertCircle size={40} className="text-red-400" />
                <p className="font-bold text-gray-900">Sync Failure</p>
                <button onClick={() => refetch()} className="text-[#064E3B] font-bold text-sm uppercase">Retry</button>
              </div>
            ) : data?.activities?.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6">
                  {data.activities.map((activity: any) => (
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
                <div className="h-12" />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <Search size={24} className="text-gray-200" />
                </div>
                <p className="text-sm font-bold text-gray-900 uppercase tracking-tight">No intents found</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Map (60%) */}
        <div className="w-[60%] h-full bg-[#F3F4F6] relative">
          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
              <div className="w-8 h-8 border-4 border-[#064E3B] border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <MarketplaceMap 
              activities={data?.activities || []} 
              userLocation={filters.lat && filters.lng ? { lat: filters.lat, lng: filters.lng } : undefined}
              activeActivityId={activeActivityId}
              onActivityHover={setActiveActivityId}
              onMarkerClick={handleMarkerClick}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
