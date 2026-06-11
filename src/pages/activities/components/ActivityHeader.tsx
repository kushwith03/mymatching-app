import { MapPin, Calendar, Clock } from 'lucide-react';

interface ActivityHeaderProps {
  activityData: any;
}

export default function ActivityHeader({ activityData }: ActivityHeaderProps) {
  return (
    <>
      <section className="space-y-8">
        <div className="space-y-2">
           <p className="text-[10px] font-black text-trust-green uppercase tracking-[0.3em]">Confirmed Activity</p>
           <h1 className="text-7xl font-black text-foreground tracking-tighter leading-[0.85]">
            {activityData.title}
          </h1>
        </div>
        <p className="text-2xl text-trust-blue leading-relaxed font-medium max-w-3xl">
          {activityData.description || 'No description provided for this marketplace listing.'}
        </p>
      </section>

      <div className="grid grid-cols-2 gap-8">
        <section className="p-10 bg-gray-50 rounded-lg space-y-8 border border-gray-100 flex flex-col justify-between">
          <div className="space-y-2">
            <h2 className="text-xs font-black text-trust-blue uppercase tracking-[0.2em]">Venue Context</h2>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Physical Location</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-lg bg-trust-green text-white flex items-center justify-center shrink-0 shadow-xl shadow-trust-green/10">
              <MapPin size={32} />
            </div>
            <div>
              <p className="text-2xl font-black text-foreground mb-1">{activityData.venue_name || 'Location Restricted'}</p>
              <p className="text-xs text-trust-blue font-bold uppercase tracking-widest opacity-50">
                Precision GPS Sync Required for Check-in
              </p>
            </div>
          </div>
        </section>

        <section className="p-10 bg-trust-green/5 rounded-lg space-y-8 border border-trust-green/10 flex flex-col justify-between">
          <div className="space-y-2">
            <h2 className="text-xs font-black text-trust-green uppercase tracking-[0.2em]">Activity Schedule</h2>
            <p className="text-sm font-bold text-trust-green/40 uppercase tracking-widest">Time Registry</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-foreground">
              <Calendar size={24} className="text-trust-green" />
              <span className="text-xl font-black uppercase tracking-tight">{activityData.start_time ? new Date(activityData.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'Pending'}</span>
            </div>
            <div className="flex items-center gap-4 text-foreground">
              <Clock size={24} className="text-trust-green" />
              <span className="text-xl font-black uppercase tracking-tight">
                {activityData.start_time ? new Date(activityData.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '00:00'} - 
                {activityData.end_time ? new Date(activityData.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '00:00'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
