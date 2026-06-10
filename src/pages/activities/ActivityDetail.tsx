import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { MapPin, Calendar, Clock, Users, ShieldCheck, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActivityDetail() {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['activity', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}`);
      return data;
    },
  });

  if (isLoading) return <div className="p-8 animate-pulse">Loading activity...</div>;
  if (!data?.activity) return <div className="p-8">Activity not found.</div>;

  const { activity } = data;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <Link to="/" className="flex items-center gap-2 text-trust-blue hover:text-trust-green mb-8 transition-colors">
        <ChevronLeft size={20} />
        <span className="font-medium">Back to Marketplace</span>
      </Link>

      <div className="grid grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="col-span-2 space-y-8">
          <header className="space-y-4">
            <span className="text-xs font-bold text-trust-green uppercase tracking-widest bg-trust-green/5 px-3 py-1 rounded">
              {activity.category}
            </span>
            <h1 className="text-4xl font-bold text-foreground tracking-tight leading-tight">
              {activity.title}
            </h1>
          </header>

          {/* Description */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">About this activity</h2>
            <p className="text-trust-blue leading-relaxed">
              {activity.description || 'No description provided.'}
            </p>
          </div>

          {/* Location Info */}
          <div className="p-6 bg-gray-50 rounded-2xl space-y-4">
            <h2 className="text-sm font-bold text-trust-blue uppercase tracking-widest">Venue & Location</h2>
            <div className="flex items-start gap-3">
              <MapPin className="text-trust-green mt-1" size={20} />
              <div>
                <p className="font-bold text-foreground">{activity.venue_name || 'Location details restricted'}</p>
                <p className="text-sm text-trust-blue">Exact location visible to approved participants.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar / Trust Card */}
        <div className="space-y-6">
          <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-6 border-b border-gray-50">
              <div className="w-12 h-12 rounded-full bg-gray-200" />
              <div>
                <p className="text-sm font-bold text-foreground">Host Identity</p>
                <div className="flex items-center gap-1 text-trust-green">
                  <ShieldCheck size={14} />
                  <span className="text-xs font-bold uppercase tracking-tighter">Trusted Member</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-trust-blue">
                <Calendar size={18} />
                <span className="text-sm font-medium">{new Date(activity.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-3 text-trust-blue">
                <Clock size={18} />
                <span className="text-sm font-medium">
                  {new Date(activity.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                  {new Date(activity.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-3 text-trust-blue">
                <Users size={18} />
                <span className="text-sm font-medium">{activity.approved_count} / {activity.max_participants} Spots Filled</span>
              </div>
            </div>

            <button className="w-full bg-trust-green text-white py-3 rounded-xl font-bold shadow-lg shadow-trust-green/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
              Request to Join
            </button>
            <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest font-bold">
              Accountability rules apply
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
