import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, Filter, AlertCircle, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ActivityCard from '@/components/activities/ActivityCard';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Marketplace() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    distance: 10000, // 10km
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
    <div className="min-h-screen w-full bg-gray-50/30">
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Header Section */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Discover Activities</h1>
              <p className="text-sm font-bold text-trust-blue uppercase tracking-widest opacity-60">Verified Intent-First Marketplace</p>
            </div>
            
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                maxLength={100}
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by title, activity or host..."
                className="w-full pl-12 pr-5 py-4 bg-white border border-gray-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold shadow-sm"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
              className={cn(
                "flex items-center gap-2 px-6 py-3 text-xs font-black rounded-xl shrink-0 uppercase tracking-widest transition-all border",
                filters.category === '' 
                  ? "bg-trust-green text-white border-trust-green shadow-xl shadow-trust-green/20" 
                  : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50 shadow-sm"
              )}
            >
              <Filter size={14} />
              All Activities
            </button>
            {['Indoor', 'Outdoor', 'Travel'].map(cat => (
              <button 
                key={cat} 
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "px-6 py-3 text-xs font-black rounded-xl shrink-0 transition-all uppercase tracking-widest border",
                  filters.category === cat.toUpperCase()
                    ? "bg-trust-green text-white border-trust-green shadow-xl shadow-trust-green/20"
                    : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50 shadow-sm"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-80 bg-white border border-gray-100 rounded-xl animate-pulse shadow-sm" />
              ))}
            </div>
          ) : error ? (
            <div className="p-20 text-center space-y-6 bg-white rounded-2xl border border-red-100 shadow-xl max-w-2xl mx-auto">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data.activities.map((activity: any) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          ) : (
            <div className="text-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-8 max-w-4xl mx-auto">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                 <LayoutGrid className="text-gray-200" size={48} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-gray-900 uppercase tracking-tight">Marketplace Empty</p>
                <p className="text-sm text-trust-blue font-medium px-12 max-w-md mx-auto">No activities detected in your geographic proximity. Be the first to initiate an intent.</p>
              </div>
              <Link to="/activities/create" className="inline-block bg-trust-green text-white px-12 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl shadow-trust-green/20">
                Launch First Activity
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
