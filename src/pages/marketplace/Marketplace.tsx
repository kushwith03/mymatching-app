import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, MapPin, Calendar, Clock, Filter, AlertCircle, LayoutGrid } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Marketplace() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    distance: 10000, // 10km
    query: '',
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
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden">
      {/* Left: Feed */}
      <div className="w-[45%] min-w-[480px] flex flex-col border-r border-gray-100 bg-white">
        <div className="p-8 border-b border-gray-100 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              maxLength={100}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search marketplace..."
              className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-transparent rounded-lg focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
            />
          </div>
          
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 text-xs font-black rounded-lg shrink-0 uppercase tracking-widest transition-all border",
                filters.category === '' 
                  ? "bg-trust-green text-white border-trust-green shadow-lg shadow-trust-green/20" 
                  : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50"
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
                  "px-4 py-2 text-xs font-black rounded-lg shrink-0 transition-all uppercase tracking-widest border",
                  filters.category === cat.toUpperCase()
                    ? "bg-trust-green text-white border-trust-green shadow-lg shadow-trust-green/20"
                    : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50/30">
          {isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-44 bg-white border border-gray-100 rounded-lg animate-pulse shadow-sm" />
              ))}
            </div>
          ) : error ? (
            <div className="p-12 text-center space-y-4 bg-white rounded-lg border border-red-100">
              <div className="w-16 h-16 bg-red-50 rounded-lg flex items-center justify-center mx-auto text-trust-red">
                <AlertCircle size={32} />
              </div>
              <p className="text-sm font-black text-trust-blue uppercase tracking-tight">Sync failed</p>
              <button 
                onClick={() => refetch()}
                className="bg-trust-green text-white px-6 py-2 rounded-lg font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-md"
              >
                Reconnect
              </button>
            </div>
          ) : data?.activities?.length > 0 ? (
            data.activities.map((activity: any) => (
              <div 
                key={activity.id} 
                onClick={() => navigate(`/activities/${activity.id}`)}
                className="p-6 bg-white border border-gray-100 rounded-lg hover:border-trust-green/40 hover:shadow-xl hover:shadow-black/[0.03] transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-5">
                  <span className="text-[10px] font-black text-trust-green uppercase tracking-[0.15em] bg-trust-green/5 px-3 py-1 rounded-lg border border-trust-green/10">
                    {activity.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                    <MapPin size={12} />
                    <span>Nearby</span>
                  </div>
                </div>
                
                <h3 className="text-2xl font-black text-foreground group-hover:text-trust-green transition-colors mb-4 tracking-tight leading-tight">
                  {activity.title}
                </h3>
                
                <div className="flex gap-6 mb-6">
                  <div className="flex items-center gap-2 text-trust-blue">
                    <Calendar size={14} className="text-trust-green" />
                    <span className="text-xs font-bold">{new Date(activity.start_time).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-trust-blue">
                    <Clock size={14} className="text-trust-green" />
                    <span className="text-xs font-bold">{new Date(activity.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="pt-5 border-t border-gray-50 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-trust-green/5 border border-trust-green/10 flex items-center justify-center text-trust-green font-black text-xs shadow-inner uppercase">
                      {activity.host_display_name?.slice(0, 2) || activity.host_username?.slice(0, 2) || 'H'}
                    </div>
                    <div className="space-y-0.5">
                       <p className="text-[10px] font-black text-gray-900 uppercase tracking-tight leading-none truncate max-w-[120px]">
                         {activity.host_display_name || 'Anonymous'}
                       </p>
                       <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none">
                         @{activity.host_username || 'user'}
                       </p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                     <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Capacity</p>
                     <p className="text-xs font-black text-foreground">
                        {activity.approved_count}<span className="text-gray-200">/</span>{activity.max_participants}
                     </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-lg border border-gray-100 shadow-sm space-y-6">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                 <LayoutGrid className="text-gray-200" size={40} />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-black text-foreground uppercase tracking-tight">Market Empty</p>
                <p className="text-sm text-trust-blue font-medium px-12">No activities detected in your geographic proximity.</p>
              </div>
              <Link to="/activities/create" className="inline-block bg-trust-green text-white px-8 py-3 rounded-lg font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-lg shadow-trust-green/20">
                Launch First Activity
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Right: Map Area */}
      <div className="flex-1 bg-[#f0f2f0] relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="bg-white/80 backdrop-blur-md p-8 rounded-lg shadow-2xl border border-white/50 text-center space-y-4 max-w-sm scale-110">
            <div className="w-16 h-16 bg-trust-green/10 rounded-full flex items-center justify-center mx-auto text-trust-green">
              <MapPin size={32} />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-foreground uppercase tracking-widest text-sm">Geospatial Layer</h4>
              <p className="text-[10px] text-trust-blue font-bold uppercase leading-relaxed opacity-60">Interactive Map visualization is being calibrated for production.</p>
            </div>
          </div>
        </div>
        
        {/* Abstract Map UI Components */}
        <div className="absolute top-10 right-10 flex flex-col gap-2">
           {[1, 2, 3].map(i => (
             <div key={i} className="w-12 h-12 bg-white rounded-lg shadow-lg border border-gray-100" />
           ))}
        </div>

        {/* Mock Map Texture */}
        <div className="absolute inset-0 opacity-[0.15] pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(#064E3B 2px, transparent 2px)', backgroundSize: '40px 40px' }} 
        />
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
          style={{ backgroundImage: 'linear-gradient(#064E3B 1px, transparent 1px), linear-gradient(90deg, #064E3B 1px, transparent 1px)', backgroundSize: '100px 100px' }} 
        />
      </div>
    </div>
  );
}
