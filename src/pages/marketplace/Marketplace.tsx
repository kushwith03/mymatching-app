import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Map as MapIcon, List } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ActivitySummary } from '@/components/activities/ActivityCard';
import MarketplaceMap from './components/MarketplaceMap';
import MarketplaceFilterBar from './components/MarketplaceFilterBar';
import MarketplaceFeed from './components/MarketplaceFeed';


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
    subCategory: '',
    sortBy: '',
    distance: 20000000,
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
    isUrgent: undefined as boolean | undefined,
    startingSoon: undefined as boolean | undefined,
    beginnerFriendly: undefined as boolean | undefined,
    verifiedHost: undefined as boolean | undefined,
    highTrust: undefined as boolean | undefined,
    newActivities: undefined as boolean | undefined,
    datePreset: 'all' as 'today' | 'tomorrow' | 'weekend' | 'all',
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
      let startDate, endDate;
      const now = new Date();
      if (filters.datePreset === 'today') {
        startDate = new Date(now.setHours(0,0,0,0)).toISOString();
        endDate = new Date(now.setHours(23,59,59,999)).toISOString();
      } else if (filters.datePreset === 'tomorrow') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        startDate = new Date(tomorrow.setHours(0,0,0,0)).toISOString();
        endDate = new Date(tomorrow.setHours(23,59,59,999)).toISOString();
      } else if (filters.datePreset === 'weekend') {
        const nextSaturday = new Date();
        nextSaturday.setDate(now.getDate() + (6 - now.getDay()) % 7);
        const nextSunday = new Date(nextSaturday);
        nextSunday.setDate(nextSaturday.getDate() + 1);
        startDate = new Date(nextSaturday.setHours(0,0,0,0)).toISOString();
        endDate = new Date(nextSunday.setHours(23,59,59,999)).toISOString();
      }

      const { data } = await api.get('/activities', { 
        params: { 
          ...filters, 
          query: queryParam, 
          startDate,
          endDate,
          subCategory: filters.subCategory,
          sortBy: filters.sortBy,
          isUrgent: filters.isUrgent,
          startingSoon: filters.startingSoon,
          beginnerFriendly: filters.beginnerFriendly,
          verifiedHost: filters.verifiedHost,
          highTrust: filters.highTrust,
          newActivities: filters.newActivities,
        } 
      });
      return data;
    },
    retry: 1,
  });

  const { data: recommendedData } = useQuery({
    queryKey: ['activities-recommended', filters.lat, filters.lng],
    queryFn: async () => {
      const { data } = await api.get('/activities', { 
        params: { sortBy: 'recommended', limit: 5, lat: filters.lat, lng: filters.lng } 
      });
      return data;
    },
  });

  const { data: trendingData } = useQuery({
    queryKey: ['activities-trending', filters.lat, filters.lng],
    queryFn: async () => {
      const { data } = await api.get('/activities', { 
        params: { sortBy: 'trending', limit: 5, lat: filters.lat, lng: filters.lng } 
      });
      return data;
    },
  });

  const activities: ActivitySummary[] = data?.activities || [];
  
  const isDefaultView = !queryParam && !filters.category && !filters.subCategory && filters.datePreset === 'all' && !filters.isUrgent && !filters.startingSoon && !filters.beginnerFriendly && !filters.verifiedHost && !filters.highTrust && !filters.newActivities && (!filters.sortBy || filters.sortBy === 'affinity');

  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({ ...prev, category: category === 'All' ? '' : category.toUpperCase() }));
  };

  const handleFilterToggle = (filterKey: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [filterKey]: prev[filterKey] ? undefined : true }));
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

      {/* Sticky Horizontal Filter Bar */}
      <MarketplaceFilterBar 
        filters={filters as any}
        onFilterToggle={handleFilterToggle as any}
        onCategoryChange={handleCategoryChange}
        onSubCategoryChange={(subCategory) => setFilters(prev => ({ ...prev, subCategory }))}
        onSortChange={(sortBy) => setFilters(prev => ({ ...prev, sortBy }))}
        onDistanceChange={(distance) => setFilters(prev => ({ ...prev, distance }))}
        onDateChange={(datePreset) => setFilters(prev => ({ ...prev, datePreset: datePreset as any }))}
      />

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
            <MarketplaceFeed
              isLoading={isLoading}
              error={error as Error | null}
              activities={activities}
              queryParam={queryParam}
              activeActivityId={activeActivityId}
              hoveredActivityId={hoveredActivityId}
              onHoverActivity={setHoveredActivityId}
              onCardClick={handleCardClick}
              cardRefs={cardRefs}
              onRefetch={() => refetch()}
              onClearSearch={() => {
                const url = new URL(window.location.href);
                url.searchParams.delete('q');
                window.history.pushState({}, '', url);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              currentLat={filters.lat}
              currentLng={filters.lng}
              currentRadius={filters.distance / 1000}
              recommendedActivities={isDefaultView ? (recommendedData?.activities || []) : []}
              trendingActivities={isDefaultView ? (trendingData?.activities || []) : []}
            />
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
            isLoading={isLoading}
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
