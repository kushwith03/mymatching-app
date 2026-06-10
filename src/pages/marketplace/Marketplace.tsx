import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Search, MapPin, Calendar, Clock, Filter, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Marketplace() {
  const navigate = useNavigate();
  const [filters] = useState({
    category: '',
    distance: 10000, // 10km
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['activities', filters],
    queryFn: async () => {
      const { data } = await api.get('/activities', { params: filters });
      return data;
    },
    retry: 1,
  });

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Left: Feed */}
      <div className="w-[40%] flex flex-col border-r border-gray-100 bg-white">
        <div className="p-6 border-b border-gray-50 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search activities..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button className="flex items-center gap-2 px-3 py-1.5 bg-trust-green text-white text-sm font-medium rounded-full shrink-0">
              <Filter size={14} />
              All Categories
            </button>
            <button className="px-3 py-1.5 bg-gray-50 text-trust-blue text-sm font-medium rounded-full shrink-0 hover:bg-gray-100 transition-colors">
              Indoor
            </button>
            <button className="px-3 py-1.5 bg-gray-50 text-trust-blue text-sm font-medium rounded-full shrink-0 hover:bg-gray-100 transition-colors">
              Outdoor
            </button>
            <button className="px-3 py-1.5 bg-gray-50 text-trust-blue text-sm font-medium rounded-full shrink-0 hover:bg-gray-100 transition-colors">
              Travel
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 text-center space-y-4">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto text-trust-red">
                <AlertCircle size={24} />
              </div>
              <p className="text-sm font-medium text-trust-blue">Failed to load activities.</p>
              <button 
                onClick={() => refetch()}
                className="text-trust-green font-bold text-sm hover:underline"
              >
                Try again
              </button>
            </div>
          ) : data?.activities?.length > 0 ? (
            data.activities.map((activity: any) => (
              <div 
                key={activity.id} 
                onClick={() => navigate(`/activities/${activity.id}`)}
                className="p-4 border border-gray-100 rounded-xl hover:border-trust-green/30 hover:shadow-md transition-all cursor-pointer group bg-white"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-trust-green uppercase tracking-wider bg-trust-green/5 px-2 py-0.5 rounded">
                    {activity.category}
                  </span>
                  <div className="flex items-center gap-1 text-gray-400 text-xs">
                    <MapPin size={12} />
                    <span>Nearby</span>
                  </div>
                </div>
                <h3 className="font-bold text-foreground group-hover:text-trust-green transition-colors mb-2">
                  {activity.title}
                </h3>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-trust-blue">
                    <Calendar size={14} />
                    <span>{new Date(activity.start_time).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-trust-blue">
                    <Clock size={14} />
                    <span>{new Date(activity.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-trust-green/10 flex items-center justify-center text-trust-green font-bold text-[8px]">
                      {activity.host_display_name?.slice(0, 2).toUpperCase() || 'H'}
                    </div>
                    <span className="font-medium text-trust-blue">
                      {activity.host_reliability_score >= 4.5 ? 'Trusted Host' : 'Verified Host'}
                    </span>
                  </div>
                  <span className="text-gray-400 font-medium">
                    {activity.approved_count}/{activity.max_participants} joined
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 space-y-2">
              <p className="text-trust-blue font-medium">No activities found in your area.</p>
              <Link to="/activities/create" className="text-trust-green font-bold text-sm hover:underline block">
                Create the first one!
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Right: Map Placeholder */}
      <div className="flex-1 bg-gray-100 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-white/50 backdrop-blur rounded-full flex items-center justify-center mx-auto">
              <MapPin className="text-trust-green" size={32} />
            </div>
            <p className="text-trust-blue font-medium">Interactive Map Implementation in Progress</p>
          </div>
        </div>
        
        {/* Mock Map Texture */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(#064E3B 1px, transparent 1px)', backgroundSize: '30px 30px' }} 
        />
      </div>
    </div>
  );
}
