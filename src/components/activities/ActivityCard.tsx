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
  const spotsLeft = activity.max_participants - activity.approved_count;
  
  // Simulated attendee avatars for social proof (MVP placeholder)
  const attendeeAvatars = Array.from({ length: Math.min(activity.approved_count, 3) }).map((_, i) => i);
  const moreAttendees = activity.approved_count > 3 ? activity.approved_count - 3 : 0;

  const handleClick = () => {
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
        "bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer group",
        isActive 
          ? "ring-2 ring-[#064E3B] shadow-xl shadow-[#064E3B]/5" 
          : "hover:shadow-lg hover:border-gray-300"
      )}
    >
      {/* Visual Hook: 16:9 Image with Trust Overlays */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
        <ActivityImage 
          title={activity.title} 
          category={activity.category} 
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        
        {/* Top-Left: Verified Host Tag */}
        <div className="absolute top-3 left-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/95 backdrop-blur shadow-sm rounded-lg border border-[#E5E7EB]">
            <ShieldCheck size={12} className="text-[#064E3B] fill-[#064E3B]/10" />
            <span className="text-[10px] font-bold text-[#064E3B] uppercase tracking-wide">Verified Host</span>
          </div>
        </div>

        {/* Top-Right: Host Rating */}
        <div className="absolute top-3 right-3">
          <div className="px-2.5 py-1 bg-white/95 backdrop-blur shadow-sm rounded-lg border border-[#E5E7EB]">
            <span className="text-[10px] font-black text-gray-900 tracking-tight">
              {activity.host_reliability_score || '4.9'} ★
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Content: Title Bold */}
        <h3 className="text-lg font-bold text-gray-900 line-clamp-1 leading-tight tracking-tight">
          {activity.title}
        </h3>

        {/* Details Row: Icons for Date, Time */}
        <div className="flex items-center gap-4 text-gray-500">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-gray-400" />
            <span className="text-xs font-medium">
              {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-gray-400" />
            <span className="text-xs font-medium">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin size={14} className="text-gray-400 shrink-0" />
            <span className="text-xs font-medium truncate">
              {activity.venue_locality || 'Nearby'}
            </span>
          </div>
        </div>

        {/* Availability: Small high-contrast pill */}
        <div className="pt-1">
          {spotsLeft <= 3 && spotsLeft > 0 ? (
            <div className="inline-flex items-center px-2 py-0.5 bg-orange-600 text-white rounded-full">
              <span className="text-[9px] font-black uppercase tracking-wider">
                {spotsLeft} spots left
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full border border-gray-200">
              <span className="text-[9px] font-black uppercase tracking-wider">
                {spotsLeft === 0 ? 'Full' : `${spotsLeft} open`}
              </span>
            </div>
          )}
        </div>

        {/* Footer: Social Proof Face-pile */}
        <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {attendeeAvatars.map((_, i) => (
              <div 
                key={i} 
                className="w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] font-bold text-gray-400 overflow-hidden"
              >
                <Users size={12} className="opacity-50" />
              </div>
            ))}
            {moreAttendees > 0 && (
              <div className="w-7 h-7 rounded-full border-2 border-white bg-[#064E3B]/5 flex items-center justify-center text-[8px] font-black text-[#064E3B]">
                +{moreAttendees}
              </div>
            )}
            {activity.approved_count === 0 && (
               <p className="pl-3 text-[10px] font-bold text-gray-400 uppercase tracking-tight">Be the first to join</p>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-900 uppercase">{activity.host_display_name}</span>
            <div className="w-6 h-6 rounded-lg bg-gray-50 border border-[#E5E7EB] flex items-center justify-center text-[10px] font-black text-[#064E3B] uppercase">
              {activity.host_display_name?.slice(0, 1) || 'H'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ActivityCard;
