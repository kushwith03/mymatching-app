import { MapPin, Calendar, Clock, ShieldCheck } from 'lucide-react';
import ActivityImage from '@/components/activities/ActivityImage';

interface ActivityHeaderProps {
  activityData: any;
}

export default function ActivityHeader({ activityData }: ActivityHeaderProps) {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative h-80 rounded-2xl overflow-hidden shadow-2xl">
        <ActivityImage 
          title={activityData.title} 
          category={activityData.category} 
          className="h-full w-full" 
        />
        <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
          <div className="space-y-4">
            <span className="px-4 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg shadow-xl">
              {activityData.category}
            </span>
            <h1 className="text-6xl font-black text-white tracking-tighter leading-none drop-shadow-lg">
              {activityData.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Context */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center gap-4 p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
             <div className="w-14 h-14 rounded-xl bg-gray-50 flex items-center justify-center text-trust-green font-black text-xl border border-gray-100">
                {activityData.host_display_name?.slice(0, 2) || 'H'}
             </div>
             <div>
                <div className="flex items-center gap-2">
                   <p className="text-lg font-black text-gray-900 uppercase tracking-tight">{activityData.host_display_name}</p>
                   {activityData.host_identity_tier >= 2 && <ShieldCheck className="text-trust-green" size={20} />}
                </div>
                <p className="text-xs font-black text-trust-green uppercase tracking-widest">⭐ {activityData.host_reliability_score || '5.0'} Reliable Host</p>
             </div>
          </div>

          <div className="prose prose-trust max-w-none">
            <p className="text-xl text-trust-blue leading-relaxed font-medium">
              {activityData.description || 'No description provided for this marketplace listing.'}
            </p>
          </div>
        </div>

        {/* Quick Facts Sidebar */}
        <div className="space-y-6">
          <section className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-trust-green/5 text-trust-green flex items-center justify-center shrink-0">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date</p>
                <p className="text-lg font-black text-gray-900 uppercase">
                  {activityData.start_time ? new Date(activityData.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'Pending'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-trust-green/5 text-trust-green flex items-center justify-center shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Time & Duration</p>
                <p className="text-lg font-black text-gray-900 uppercase">
                  {activityData.start_time ? new Date(activityData.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '00:00'}
                </p>
                <p className="text-xs font-bold text-trust-blue/60 uppercase">Expected Duration: 2 Hours</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-trust-green/5 text-trust-green flex items-center justify-center shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Venue</p>
                <p className="text-lg font-black text-gray-900 uppercase">{activityData.venue_name || 'Location Restricted'}</p>
                <p className="text-xs font-bold text-trust-blue/60 uppercase">GPS Check-in Required</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
