import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { Search, AlertCircle, Map as MapIcon, List } from 'lucide-react';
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
  const [hoveredActivityId, setHoveredActivityId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
  const [filters, setFilters] = useState({
    category: '',
    distance: 500000,
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
    isUrgent: undefined as boolean | undefined,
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
        params: { ...filters, query: queryParam, isUrgent: filters.isUrgent } 
      });
      return data;
    },
    retry: 1,
  });

  const activities = data?.activities || [];

  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({ ...prev, category: category === 'All' ? '' : category.toUpperCase() }));
  };

  const handleUrgentToggle = () => {
    setFilters(prev => ({ ...prev, isUrgent: prev.isUrgent ? undefined : true }));
  };

  const handleMarkerClick = (id: string) => {
    setActiveActivityId(id);
    if (window.innerWidth < 1024) {
      setMobileView('list');
    }
    const element = cardRefs.current[id];
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  };

  return (
    <div className="h-full w-full bg-[#F9FAFB] flex flex-col overflow-hidden relative">
      
      {/* Mobile View Toggle: Floating Action Button */}
      <div className="lg:hidden fixed bottom-20 right-6 z-[110] animate-in slide-in-from-bottom-4 duration-500">
         <button 
           onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
           className="bg-[#064E3B] text-white px-6 py-3.5 rounded-full font-black text-[10px] uppercase tracking-widest shadow-2xl flex items-center gap-3 active:scale-95 transition-all border border-white/20"
         >
           {mobileView === 'list' ? (
             <>
               <MapIcon size={18} />
               Show Map
             </>
           ) : (
             <>
               <List size={18} />
               Show List
             </>
           )}
         </button>
      </div>

      {/* Page Split-View */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Column: Activity Feed (Stacked on Mobile) */}
        <div className={cn(
          "h-full flex flex-col border-r border-[#E5E7EB] bg-white transition-all duration-500",
          "lg:w-[40%] lg:min-w-[400px]",
          mobileView === 'list' ? "w-full flex" : "hidden lg:flex"
        )}>
          {/* Sub-header: Filter Chips */}
          <div className="p-4 lg:p-6 border-b border-[#E5E7EB] shrink-0 overflow-x-auto scrollbar-hide flex gap-2 bg-white z-10 items-center">
            <button 
              onClick={handleUrgentToggle}
              className={cn(
                "px-4 py-1.5 text-[10px] font-black rounded-full border transition-all uppercase tracking-widest shrink-0 flex items-center gap-2",
                filters.isUrgent
                  ? "bg-red-600 text-white border-red-600 shadow-lg shadow-red-200"
                  : "bg-white text-red-600 border-red-200 hover:border-red-400"
              )}
            >
              <div className={cn("w-1.5 h-1.5 rounded-full", filters.isUrgent ? "bg-white animate-ping" : "bg-red-600 animate-pulse")} />
              Need Players Now
            </button>

            <div className="w-px h-6 bg-gray-200 mx-2 shrink-0" />

            {['All', 'Trekking', 'Sports', 'Study Groups', 'Indoor'].map(cat => {
              const isActive = (cat === 'All' && filters.category === '') || (filters.category === cat.toUpperCase());
              return (
                <button 
                  key={cat} 
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "px-4 py-1.5 text-[10px] font-bold rounded-full border transition-all uppercase tracking-widest shrink-0",
                    isActive
                      ? "bg-[#064E3B] text-white border-[#064E3B] shadow-sm"
                      : "bg-white text-gray-500 border-[#E5E7EB] hover:border-gray-400"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 custom-scrollbar bg-[#F9FAFB]/30">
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
                   <p className="font-bold text-gray-900 uppercase tracking-tight text-sm">Sync Failure</p>
                   <p className="text-[10px] text-gray-500 leading-relaxed">We could not sync with the activity registry.</p>
                </div>
                <button onClick={() => refetch()} className="px-8 py-3 bg-white text-[#064E3B] border border-[#E5E7EB] rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:shadow-soft transition-all mt-4">Retry</button>
              </div>
            ) : activities.length > 0 ? (
              <>
                <div className="flex items-center justify-between px-2">
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Verified Results</p>
                   {queryParam && <p className="text-[9px] font-bold text-[#064E3B] uppercase italic">"{queryParam}"</p>}
                </div>

                {activities.filter((a: any) => a.is_urgent).length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center gap-2 px-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                      <h4 className="text-[11px] font-black text-red-600 uppercase tracking-widest">Need Players Now</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      {activities.filter((a: any) => a.is_urgent).map((activity: any) => (
                        <ActivityCard 
                          key={activity.id} 
                          ref={el => { cardRefs.current[activity.id] = el; }}
                          activity={activity} 
                          isActive={activeActivityId === activity.id || hoveredActivityId === activity.id}
                          onHover={setHoveredActivityId}
                          onClick={handleMarkerClick}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {activities.filter((a: any) => !a.is_urgent).length > 0 && (
                  <div className="grid grid-cols-1 gap-6">
                    {activities.filter((a: any) => !a.is_urgent).map((activity: any) => (
                      <ActivityCard 
                        key={activity.id} 
                        ref={el => { cardRefs.current[activity.id] = el; }}
                        activity={activity} 
                        isActive={activeActivityId === activity.id || hoveredActivityId === activity.id}
                        onHover={setHoveredActivityId}
                        onClick={handleMarkerClick}
                      />
                    ))}
                  </div>
                )}

                <div className="h-20" />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-in fade-in duration-700 px-10">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-soft border border-gray-100">
                  <Search size={28} className="text-gray-200" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-bold text-gray-900 uppercase tracking-tight">No results</p>
                  <p className="text-[10px] text-gray-500 leading-relaxed max-w-[240px] mx-auto uppercase font-bold tracking-widest opacity-60">
                    {queryParam 
                      ? `No intents match "${queryParam}"` 
                      : "No active intents nearby"}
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

        {/* Right Column: Interactive Map (Hidden on mobile unless toggled) */}
        <div className={cn(
          "h-full bg-gray-50 relative overflow-hidden transition-all duration-500",
          "lg:flex-1 lg:flex",
          mobileView === 'map' ? "w-full flex" : "hidden lg:flex"
        )}>
          <MarketplaceMap 
            activities={activities} 
            userLocation={filters.lat && filters.lng ? { lat: filters.lat, lng: filters.lng } : undefined}
            activeActivityId={activeActivityId}
            hoveredActivityId={hoveredActivityId}
            onActivityHover={setHoveredActivityId}
            onMarkerClick={handleMarkerClick}
          />
        </div>
      </div>
    </div>
  );
}
