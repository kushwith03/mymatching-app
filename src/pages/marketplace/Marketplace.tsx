import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Search, AlertCircle, Map as MapIcon, List } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ActivityCard, { ActivitySummary } from '@/components/activities/ActivityCard';
import ActivityCardSkeleton from '@/components/activities/ActivityCardSkeleton';
import MarketplaceMap from './components/MarketplaceMap';
import { Button } from '@/components/ui/Button';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MemoizedMap = React.memo(MarketplaceMap);

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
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

  const activities: ActivitySummary[] = data?.activities || [];

  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({ ...prev, category: category === 'All' ? '' : category.toUpperCase() }));
  };

  const handleUrgentToggle = () => {
    setFilters(prev => ({ ...prev, isUrgent: prev.isUrgent ? undefined : true }));
  };

  const handleCardClick = (id: string) => {
    if (window.innerWidth < 1024) {
      // On mobile, tapping a feed card goes straight to details
      navigate(`/activities/${id}`);
    } else {
      // On desktop, it highlights the card and flies to the map marker
      setActiveActivityId(id);
      const element = cardRefs.current[id];
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  };

  const handleMarkerClick = (id: string) => {
    setActiveActivityId(id);
    // Do NOT switch to list view on mobile! The user wants to see the map popup to join.
    const element = cardRefs.current[id];
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  };

  return (
    <div className="h-full w-full bg-canvas flex flex-col overflow-hidden relative">
      
      {/* Mobile View Toggle: Floating Action Button */}
      <div className="lg:hidden fixed bottom-20 right-6 z-[110] animate-in slide-in-from-bottom-4 duration-500">
         <button 
           onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
           className="bg-primary text-surface px-6 py-3.5 rounded-full font-black text-xs uppercase tracking-widest shadow-elevation-3 flex items-center gap-3 active:scale-95 transition-all border border-surface/20"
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

      {/* Sticky Horizontal Filter Bar (Airbnb style) */}
      <div className="w-full bg-surface border-b border-surface-dim shrink-0 z-[105] shadow-elevation-1 sticky top-0">
        <div className="flex items-center gap-2 p-4 lg:px-6 overflow-x-auto custom-scrollbar">
          <button 
            onClick={handleUrgentToggle}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest shrink-0 flex items-center gap-2",
              filters.isUrgent
                ? "bg-reliability-amber text-surface border-reliability-amber shadow-elevation-2"
                : "bg-surface text-reliability-amber border-surface-dim hover:border-reliability-amber/50"
            )}
          >
            <div className={cn("w-2 h-2 rounded-full", filters.isUrgent ? "bg-surface animate-ping" : "bg-reliability-amber animate-pulse")} />
            Need Players Now
          </button>

          <div className="w-px h-6 bg-surface-dim mx-2 shrink-0" />

          {['All', 'Trekking', 'Sports', 'Study Groups', 'Indoor'].map(cat => {
            const isActive = (cat === 'All' && filters.category === '') || (filters.category === cat.toUpperCase());
            return (
              <button 
                key={cat} 
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest shrink-0",
                  isActive
                    ? "bg-primary text-surface border-primary shadow-elevation-1"
                    : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Split-View */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Column: Activity Feed (Stacked on Mobile) */}
        <div className={cn(
          "h-full flex flex-col border-r border-surface-dim bg-canvas transition-all duration-500",
          "lg:w-[45%] lg:max-w-[600px] xl:w-[40%] xl:max-w-[500px]",
          mobileView === 'list' ? "w-full flex" : "hidden lg:flex"
        )}>


          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 custom-scrollbar bg-canvas/50">
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <ActivityCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 px-10">
                <div className="w-16 h-16 bg-destructive-red/10 rounded-full flex items-center justify-center text-destructive-red">
                   <AlertCircle size={32} />
                </div>
                <div className="space-y-1">
                   <p className="font-bold text-text-primary uppercase tracking-tight text-sm">Sync Failure</p>
                   <p className="text-[10px] text-text-secondary leading-relaxed">We could not sync with the activity registry.</p>
                </div>
                <Button variant="secondary" onClick={() => refetch()} className="mt-4">
                  Retry
                </Button>
              </div>
            ) : activities.length > 0 ? (
              <>
                <div className="flex items-center justify-between px-2">
                   <p className="text-[9px] font-black text-text-secondary uppercase tracking-[0.2em]">Verified Results</p>
                   {queryParam && <p className="text-[9px] font-bold text-primary uppercase italic">"{queryParam}"</p>}
                </div>

                {activities.filter(a => a.is_urgent).length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center gap-2 px-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-reliability-amber animate-pulse" />
                      <h4 className="text-[11px] font-black text-reliability-amber uppercase tracking-widest">Need Players Now</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      {activities.filter(a => a.is_urgent).map(activity => (
                        <ActivityCard 
                          key={activity.id} 
                          ref={el => { cardRefs.current[activity.id] = el; }}
                          activity={activity} 
                          isActive={activeActivityId === activity.id || hoveredActivityId === activity.id}
                          onHover={setHoveredActivityId}
                          onClick={handleCardClick}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {activities.filter(a => !a.is_urgent).length > 0 && (
                  <div className="grid grid-cols-1 gap-6">
                    {activities.filter(a => !a.is_urgent).map(activity => (
                      <ActivityCard 
                        key={activity.id} 
                        ref={el => { cardRefs.current[activity.id] = el; }}
                        activity={activity} 
                        isActive={activeActivityId === activity.id || hoveredActivityId === activity.id}
                        onHover={setHoveredActivityId}
                        onClick={handleCardClick}
                      />
                    ))}
                  </div>
                )}

                <div className="h-20" />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-in fade-in duration-700 px-10">
                <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center shadow-elevation-1 border border-surface-dim">
                  <Search size={28} className="text-surface-dim" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-bold text-text-primary uppercase tracking-tight">No results</p>
                  <p className="text-[10px] text-text-secondary leading-relaxed max-w-[240px] mx-auto uppercase font-bold tracking-widest opacity-60">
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
                    className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Map (Hidden on mobile via opacity/z-index to preserve Leaflet sizing) */}
        <div className={cn(
          "h-full bg-canvas relative overflow-hidden transition-all duration-500 lg:flex-1 lg:flex",
          mobileView === 'map' 
            ? "w-full flex absolute inset-0 z-50 lg:static lg:z-auto" 
            : "opacity-0 pointer-events-none absolute inset-0 z-[-1] lg:opacity-100 lg:pointer-events-auto lg:static lg:z-auto lg:flex"
        )}>
          <MemoizedMap 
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
