import { useState, lazy, Suspense, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, AlertCircle, LayoutGrid } from 'lucide-react';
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
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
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

  const handleMarkerClick = (id: string) => {
    setActiveActivityId(id);
    const element = cardRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCardClick = (id: string) => {
    setActiveActivityId(id);
  };

  return (
    <div className="h-[calc(100vh-64px)] w-full bg-gray-50/30 flex flex-col overflow-hidden">
      {/* Search & Filter Bar (Sticky) */}
      <div className="bg-white border-b border-gray-100 z-20 shrink-0">
        <div className="px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black text-gray-900 tracking-tight uppercase hidden md:block">Discovery</h1>
            
            <div className="relative w-64 lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                maxLength={100}
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <button 
              onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
              className={cn(
                "px-4 py-2 text-[10px] font-black rounded-lg shrink-0 uppercase tracking-widest transition-all border",
                filters.category === '' 
                  ? "bg-trust-green text-white border-trust-green shadow-sm" 
                  : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50"
              )}
            >
              All
            </button>
            {['Indoor', 'Outdoor', 'Travel'].map(cat => (
              <button 
                key={cat} 
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "px-4 py-2 text-[10px] font-black rounded-lg shrink-0 transition-all uppercase tracking-widest border",
                  filters.category === cat.toUpperCase()
                    ? "bg-trust-green text-white border-trust-green shadow-sm"
                    : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {isLoading ? (
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-12 overflow-y-auto">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-80 bg-white border border-gray-100 rounded-xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="max-w-md w-full text-center space-y-6">
              <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto text-trust-red">
                <AlertCircle size={40} />
              </div>
              <div className="space-y-2">
                <p className="text-xl font-black text-gray-900 uppercase tracking-tight">Sync Failure</p>
                <p className="text-sm text-trust-blue font-medium">Unable to connect to the marketplace registry.</p>
              </div>
              <button onClick={() => refetch()} className="bg-trust-green text-white px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-trust-green/20">
                Retry
              </button>
            </div>
          </div>
        ) : data?.activities?.length > 0 ? (
          <>
            {/* Left Column: List (Mobile: Full Width, Desktop: 35-40%) */}
            <div className="w-full md:w-[38%] lg:w-[35%] h-full overflow-y-auto bg-white border-r border-gray-100 p-6 space-y-6 shadow-2xl z-10 custom-scrollbar">
              {data.activities.map((activity: any) => (
                <ActivityCard 
                  key={activity.id} 
                  ref={el => { cardRefs.current[activity.id] = el; }}
                  activity={activity} 
                  isActive={activeActivityId === activity.id}
                  onHover={setActiveActivityId}
                  onClick={handleCardClick}
                />
              ))}
              <div className="h-20" /> {/* Spacer */}
            </div>

            {/* Right Column: Map (Desktop only) */}
            <div className="hidden md:block flex-1 h-full bg-gray-100 relative">
              <Suspense fallback={
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50/80 backdrop-blur-sm">
                  <div className="text-center space-y-4">
                    <div className="w-10 h-10 border-4 border-trust-green border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-[10px] font-black text-trust-blue uppercase tracking-widest">Calibrating Discovery Map...</p>
                  </div>
                </div>
              }>
                <MarketplaceMap 
                  activities={data.activities} 
                  userLocation={filters.lat && filters.lng ? { lat: filters.lat, lng: filters.lng } : undefined}
                  activeActivityId={activeActivityId}
                  onActivityHover={setActiveActivityId}
                  onMarkerClick={handleMarkerClick}
                />
              </Suspense>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="max-w-md w-full text-center space-y-8">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                 <LayoutGrid className="text-gray-200" size={48} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-gray-900 uppercase tracking-tight">Marketplace Empty</p>
                <p className="text-sm text-trust-blue font-medium px-12">No activities detected. Be the first to initiate an intent.</p>
              </div>
              <Link to="/activities/create" className="inline-block bg-trust-green text-white px-12 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl shadow-trust-green/20">
                Launch First Activity
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
