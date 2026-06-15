import { Calendar, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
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
  
  // Urgent Countdown logic
  const now = new Date();
  const diffMs = startTime.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const countdownText = diffMins > 0 ? `${diffMins}m left` : 'Starting now';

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
        "bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden transition-all duration-500 cursor-pointer group",
        isActive 
          ? "ring-2 ring-[#064E3B] shadow-2xl shadow-[#064E3B]/10 translate-y-[-4px]" 
          : "hover:shadow-xl hover:border-gray-300 hover:translate-y-[-2px]",
        activity.is_urgent && "animate-urgent-pulse border-red-600 shadow-urgent"
      )}
    >
      {/* Visual Hook: 16:9 Image with Refined Trust Overlays */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
        <ActivityImage 
          title={activity.title} 
          category={activity.category} 
          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        
        {/* Top-Left: Verified Host Tag with Glassmorphism */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/80 backdrop-blur-md shadow-sm rounded-full border border-white/50 w-fit">
            <ShieldCheck size={14} className="text-[#064E3B] fill-[#064E3B]/10" />
            <span className="text-[10px] font-bold text-[#064E3B] uppercase tracking-wider">Verified Host</span>
          </div>

          {activity.is_urgent && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 shadow-lg rounded-full border border-red-500 w-fit animate-bounce">
              <Clock size={14} className="text-white" />
              <span className="text-[10px] font-black text-white uppercase tracking-wider">{countdownText}</span>
            </div>
          )}
        </div>

        {/* Top-Right: Host Rating with Glassmorphism */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
          <div className="px-3 py-1.5 bg-white/80 backdrop-blur-md shadow-sm rounded-full border border-white/50">
            <span className="text-[10px] font-black text-gray-900 tracking-tight">
              {activity.host_reliability_score || '4.9'} ★
            </span>
          </div>
          
          {activity.is_urgent && (
            <div className="px-3 py-1 bg-red-100 border border-red-200 rounded-md shadow-sm">
              <span className="text-[9px] font-black text-red-700 uppercase tracking-tighter">Urgent</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Content: Title Bold & Larger */}
        <h3 className="text-xl font-bold text-gray-900 line-clamp-1 leading-tight tracking-tight group-hover:text-[#064E3B] transition-colors">
          {activity.title}
        </h3>

        {/* Details Row: Icons for Date, Time */}
        <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar size={15} className="text-gray-400 group-hover:text-[#064E3B] transition-colors" />
            <span className="text-xs font-medium">
              {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-gray-400 group-hover:text-[#064E3B] transition-colors" />
            <span className="text-xs font-medium">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <MapPin size={15} className="text-gray-400 shrink-0 group-hover:text-[#064E3B] transition-colors" />
            <span className="text-xs font-medium truncate">
              {activity.venue_locality || 'Nearby'}
            </span>
          </div>
        </div>

        {/* Availability: High-contrast pill */}
        <div className="pt-1">
          {spotsLeft <= 3 && spotsLeft > 0 ? (
            <div className="inline-flex items-center px-3 py-1 bg-orange-50 text-orange-700 rounded-full border border-orange-100">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-600 mr-2 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Only {spotsLeft} spots left
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center px-3 py-1 bg-gray-50 text-gray-500 rounded-full border border-gray-100">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {spotsLeft === 0 ? 'Fully Booked' : `${spotsLeft} spots open`}
              </span>
            </div>
          )}
        </div>

        {/* Footer: Social Proof Face-pile */}
        <div className="pt-5 border-t border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {attendeeAvatars.map((_, i) => (
              <div 
                key={i} 
                className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-400 overflow-hidden shadow-sm"
              >
                <Users size={14} className="opacity-50" />
              </div>
            ))}
            {moreAttendees > 0 && (
              <div className="w-8 h-8 rounded-full border-2 border-white bg-[#064E3B]/5 flex items-center justify-center text-[10px] font-bold text-[#064E3B] shadow-sm">
                +{moreAttendees}
              </div>
            )}
            {activity.approved_count === 0 && (
               <p className="pl-3 text-[10px] font-bold text-gray-400 uppercase tracking-tight">Be the first to join</p>
            )}
          </div>
          
          <Link 
            to={`/profile/${activity.host_username || activity.username}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2.5 group/host hover:opacity-80 transition-all"
          >
            <span className="text-[10px] font-bold text-gray-700 uppercase tracking-tight group-hover/host:text-[#064E3B] transition-colors">{activity.host_display_name}</span>
            <div className="w-7 h-7 rounded-lg bg-[#064E3B]/5 border border-[#064E3B]/10 flex items-center justify-center text-[11px] font-black text-[#064E3B] uppercase shadow-inner">
              {activity.host_display_name?.slice(0, 1) || 'H'}
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
});

export default ActivityCard;
