import { Calendar, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ActivityImage from './ActivityImage';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { forwardRef } from 'react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ActivityCardProps {
  activity: any;
  isActive?: boolean;
  onHover?: (id: string | null) => void;
  onClick?: (id: string) => void;
}

const ActivityCard = forwardRef<HTMLDivElement, ActivityCardProps>(({ activity, isActive, onHover, onClick }, ref) => {
  const navigate = useNavigate();
  
  const startTime = new Date(activity.start_time);
  const endTime = new Date(activity.end_time);
  const durationHours = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));
  
  const spotsLeft = activity.max_participants - activity.approved_count;
  const isNew = activity.approved_count === 0;

  const handleClick = () => {
    // If onClick is provided (for map centering), call it.
    // Otherwise, navigate directly.
    if (onClick) {
      onClick(activity.id);
    } else {
      navigate(`/activities/${activity.id}`);
    }
  };

  return (
    <div 
      ref={ref}
      onClick={handleClick}
      onMouseEnter={() => onHover?.(activity.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "bg-white border rounded-xl overflow-hidden transition-all duration-300 cursor-pointer group",
        isActive 
          ? "border-trust-green shadow-2xl shadow-trust-green/10 scale-[1.02] ring-2 ring-trust-green/5" 
          : "border-gray-100 hover:border-trust-green/40 hover:shadow-2xl hover:shadow-black/[0.05]"
      )}
    >
      {/* Layer 1: Visual Hook */}
      <div className="relative h-52">
        <ActivityImage 
          title={activity.title} 
          category={activity.category} 
          className="h-full w-full" 
        />
        
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="px-3 py-1 bg-black/50 backdrop-blur-md text-[9px] font-black text-white uppercase tracking-[0.15em] rounded-lg border border-white/20 shadow-xl">
            {activity.category}
          </span>
          {isNew && (
            <span className="px-3 py-1 bg-trust-blue text-[9px] font-black text-white uppercase tracking-[0.15em] rounded-lg shadow-xl animate-pulse">
              New Activity
            </span>
          )}
        </div>

        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
          {spotsLeft <= 3 && spotsLeft > 0 ? (
            <span className="px-4 py-1.5 bg-orange-500 text-[10px] font-black text-white uppercase tracking-widest rounded-lg shadow-2xl scale-110">
              Only {spotsLeft} left
            </span>
          ) : spotsLeft === 0 ? (
            <span className="px-3 py-1 bg-gray-600 text-[10px] font-black text-white uppercase tracking-widest rounded-lg">
              Full
            </span>
          ) : (
            <span className="px-3 py-1 bg-trust-green/90 backdrop-blur-md text-[10px] font-black text-white uppercase tracking-widest rounded-lg shadow-xl">
              {spotsLeft} Spots Open
            </span>
          )}
        </div>

        {/* Location Overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white drop-shadow-md">
           <div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
             <MapPin size={12} className="text-trust-green" />
             <span className="text-[10px] font-black uppercase tracking-widest">
               {activity.venue_locality || 'Nearby'}
             </span>
           </div>
           {activity.distance && (
             <span className="text-[10px] font-black bg-white/10 backdrop-blur-sm px-2 py-1 rounded-md border border-white/5">
               {(activity.distance / 1000).toFixed(1)} km
             </span>
           )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Layer 2: Primary Identity */}
        <h3 className="text-xl font-black text-gray-900 group-hover:text-trust-green transition-colors line-clamp-2 leading-tight tracking-tight h-14">
          {activity.title}
        </h3>

        {/* Layer 3: Logistics */}
        <div className="flex items-center justify-between text-gray-500 bg-gray-50/50 p-3 rounded-xl border border-gray-100/50">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-trust-green" />
            <span className="text-[11px] font-black uppercase tracking-tight text-gray-700">
              {startTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-trust-green" />
            <span className="text-[11px] font-black uppercase tracking-tight text-gray-700">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{durationHours}h</span>
        </div>

        {/* Layer 4 & 5: Host Trust & Social Proof Combined */}
        <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-trust-green font-black text-[12px] border border-gray-200 uppercase shadow-inner">
                {activity.host_display_name?.slice(0, 2) || 'H'}
              </div>
              {activity.host_identity_tier >= 2 && (
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  <ShieldCheck size={14} className="text-trust-green fill-trust-green/10" />
                </div>
              )}
            </div>
            <div>
              <p className="text-[11px] font-black text-gray-900 uppercase tracking-tight truncate max-w-[90px]">
                {activity.host_display_name || 'Anonymous'}
              </p>
              <div className="flex items-center gap-1">
                <p className="text-[10px] font-black text-trust-green uppercase tracking-widest">
                  ⭐ {activity.host_reliability_score || '5.0'}
                </p>
                <span className="text-[8px] font-bold text-gray-300 uppercase px-1 py-0.5 bg-gray-50 rounded border border-gray-100">
                  {activity.host_identity_tier >= 2 ? 'Trusted' : 'Verified'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Attendance</p>
            <div className="flex items-center justify-end gap-1.5">
              <Users size={14} className={cn(isNew ? "text-gray-300" : "text-trust-blue")} />
              <span className={cn(
                "text-[12px] font-black uppercase tracking-tight",
                isNew ? "text-gray-400" : "text-gray-900"
              )}>
                {isNew ? '0' : activity.approved_count} Joined
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ActivityCard;
