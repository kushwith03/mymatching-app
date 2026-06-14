import { useState, lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, Filter, AlertCircle, LayoutGrid, Map as MapIcon, Grid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ActivityCard from '@/components/activities/ActivityCard';

const MarketplaceMap = lazy(() => import('./components/MarketplaceMap'));

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Marketplace() {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  
  // FEATURE FLAG: Set to true to enable the Map View toggle
  const SHOW_MAP_VIEW = false;

  const [filters, setFilters] = useState({
    category: '',
    distance: 500000, // 500km for Beta
    query: '',
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
  });

  // Get user location for distance calculations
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

  const handleSearch = (val: string) => {
    setSearch(val);
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, query: val }));
    }, 500);
    return () => clearTimeout(timer);
  };

  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({ ...prev, category: category.toUpperCase() }));
  };

  return (
    <div className="min-h-screen w-full bg-gray-50/30 flex flex-col">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 z-20">
        <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Marketplace</h1>
              <p className="text-[10px] font-bold text-trust-blue uppercase tracking-[0.2em] opacity-60">Verified Intent-First Discovery</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  maxLength={100}
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search activities..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm"
                />
              </div>

              {/* View Toggle */}
              {SHOW_MAP_VIEW && (
                <div className="flex bg-gray-100 p-1 rounded-xl shrink-0">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                      viewMode === 'grid' ? "bg-white text-trust-green shadow-sm" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Grid size={16} />
                    Grid
                  </button>
                  <button 
                    onClick={() => setViewMode('map')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                      viewMode === 'map' ? "bg-white text-trust-green shadow-sm" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <MapIcon size={16} />
                    Map
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 text-[10px] font-black rounded-lg shrink-0 uppercase tracking-widest transition-all border",
                filters.category === '' 
                  ? "bg-trust-green text-white border-trust-green shadow-lg shadow-trust-green/20" 
                  : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50 shadow-sm"
              )}
            >
              <Filter size={12} />
              All
            </button>
            {['Indoor', 'Outdoor', 'Travel'].map(cat => (
              <button 
                key={cat} 
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "px-5 py-2.5 text-[10px] font-black rounded-lg shrink-0 transition-all uppercase tracking-widest border",
                  filters.category === cat.toUpperCase()
                    ? "bg-trust-green text-white border-trust-green shadow-lg shadow-trust-green/20"
                    : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50 shadow-sm"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-80 bg-white border border-gray-100 rounded-xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : error ? (
          <div className="max-w-2xl mx-auto px-6 py-20 text-center space-y-6">
            <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto text-trust-red">
              <AlertCircle size={40} />
            </div>
            <div className="space-y-2">
              <p className="text-xl font-black text-gray-900 uppercase tracking-tight">Sync Failure</p>
              <p className="text-sm text-trust-blue font-medium">Unable to connect to the marketplace registry.</p>
            </div>
            <button 
              onClick={() => refetch()}
              className="bg-trust-green text-white px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-trust-green/20"
            >
              Attempt Reconnection
            </button>
          </div>
        ) : data?.activities?.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-y-auto h-full">
              {data.activities.map((activity: any) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          ) : (
            <div className="flex h-full w-full">
              {/* 40% List */}
              <div className="w-[40%] min-w-[400px] border-r border-gray-100 overflow-y-auto p-6 space-y-6 bg-white shadow-xl z-10">
                 {data.activities.map((activity: any) => (
                    <ActivityCard 
                      key={activity.id} 
                      activity={activity} 
                      isActive={activeActivityId === activity.id}
                      onHover={setActiveActivityId}
                    />
                 ))}
              </div>
              {/* 60% Map */}
              <div className="flex-1 bg-gray-100">
                <Suspense fallback={
                  <div className="w-full h-full flex items-center justify-center bg-gray-50">
                    <div className="text-center space-y-4">
                      <div className="w-10 h-10 border-4 border-trust-green border-t-transparent rounded-full animate-spin mx-auto" />
                      <p className="text-[10px] font-black text-trust-blue uppercase tracking-widest">Loading Geospatial Layer...</p>
                    </div>
                  </div>
                }>
                  <MarketplaceMap 
                    activities={data.activities} 
                    userLocation={filters.lat && filters.lng ? { lat: filters.lat, lng: filters.lng } : undefined}
                    activeActivityId={activeActivityId}
                    onActivityHover={setActiveActivityId}
                  />
                </Suspense>
              </div>
            </div>
          )
        ) : (
          <div className="max-w-4xl mx-auto px-6 py-32 text-center space-y-8">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
               <LayoutGrid className="text-gray-200" size={48} />
            </div>
            <div className="space-y-2">
              <p className="text-2xl font-black text-gray-900 uppercase tracking-tight">Marketplace Empty</p>
              <p className="text-sm text-trust-blue font-medium px-12 max-w-md mx-auto">No activities detected. Be the first to initiate an intent.</p>
            </div>
            <Link to="/activities/create" className="inline-block bg-trust-green text-white px-12 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl shadow-trust-green/20">
              Launch First Activity
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
