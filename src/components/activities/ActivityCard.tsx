import { Calendar, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ActivityImage from './ActivityImage';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ActivityCardProps {
  activity: any;
  isActive?: boolean;
  onHover?: (id: string | null) => void;
}

export default function ActivityCard({ activity, isActive, onHover }: ActivityCardProps) {
  const navigate = useNavigate();
  
  const startTime = new Date(activity.start_time);
  const endTime = new Date(activity.end_time);
  const durationHours = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));
  
  const spotsLeft = activity.max_participants - activity.approved_count;

  return (
    <div 
      onClick={() => navigate(`/activities/${activity.id}`)}
      onMouseEnter={() => onHover?.(activity.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "bg-white border rounded-xl overflow-hidden transition-all cursor-pointer group",
        isActive 
          ? "border-trust-green shadow-2xl shadow-trust-green/10 scale-[1.02] ring-2 ring-trust-green/5" 
          : "border-gray-100 hover:border-trust-green/40 hover:shadow-2xl hover:shadow-black/[0.05]"
      )}
    >
      {/* Layer 1: Visual Hook */}
      <div className="relative h-48">
        <ActivityImage 
          title={activity.title} 
          category={activity.category} 
          className="h-full w-full" 
        />
        
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-black/40 backdrop-blur-md text-[10px] font-black text-white uppercase tracking-widest rounded-lg border border-white/20">
            {activity.category}
          </span>
        </div>

        <div className="absolute top-4 right-4">
          {spotsLeft <= 3 && spotsLeft > 0 ? (
            <span className="px-3 py-1 bg-orange-500 text-[10px] font-black text-white uppercase tracking-widest rounded-lg shadow-lg">
              Only {spotsLeft} left
            </span>
          ) : spotsLeft === 0 ? (
            <span className="px-3 py-1 bg-gray-500 text-[10px] font-black text-white uppercase tracking-widest rounded-lg">
              Full
            </span>
          ) : (
            <span className="px-3 py-1 bg-trust-green text-[10px] font-black text-white uppercase tracking-widest rounded-lg shadow-lg">
              Open
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Layer 2: Primary Identity */}
        <h3 className="text-xl font-black text-gray-900 group-hover:text-trust-green transition-colors line-clamp-2 leading-tight tracking-tight">
          {activity.title}
        </h3>

        {/* Layer 3: Logistics */}
        <div className="flex items-center gap-4 text-gray-500">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-trust-green" />
            <span className="text-[11px] font-bold uppercase tracking-tight">
              {startTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-trust-green" />
            <span className="text-[11px] font-bold uppercase tracking-tight">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <span className="text-[11px] font-black text-gray-300 uppercase">• {durationHours}h</span>
        </div>

        {/* Layer 4: Host Trust */}
        <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-trust-green font-black text-[10px] border border-gray-200 uppercase">
              {activity.host_display_name?.slice(0, 2) || 'H'}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <p className="text-[10px] font-black text-gray-900 uppercase tracking-tight truncate max-w-[80px]">
                  {activity.host_display_name || 'Anonymous'}
                </p>
                {activity.host_identity_tier >= 2 && (
                  <ShieldCheck size={12} className="text-trust-green" />
                )}
              </div>
              <p className="text-[9px] font-black text-trust-green/60 uppercase tracking-widest">
                ⭐ {activity.host_reliability_score || '5.0'}
              </p>
            </div>
          </div>
          
          {/* Layer 5: Social Proof & Location */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-gray-400 mb-0.5">
              <Users size={12} />
              <span className="text-[10px] font-black uppercase tracking-tight text-gray-900">
                {activity.approved_count} Joined
              </span>
            </div>
            <div className="flex items-center justify-end gap-1 text-gray-300">
              <MapPin size={10} />
              <span className="text-[9px] font-bold uppercase truncate max-w-[100px]">
                {activity.venue_locality || 'Nearby'} {activity.distance ? `• ${(activity.distance / 1000).toFixed(1)} km` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
