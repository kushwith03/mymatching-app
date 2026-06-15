import { Calendar, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import ActivityImage from './ActivityImage';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { forwardRef } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export interface ActivitySummary {
  id: string;
  title: string;
  category: string;
  start_time: string;
  max_participants: number;
  approved_count: number;
  is_urgent: boolean;
  venue_locality: string;
  host_reliability_score: number;
  host_username?: string;
  username?: string;
  host_display_name?: string;
}

interface ActivityCardProps {
  activity: ActivitySummary;
  isActive?: boolean;
  onHover?: (id: string | null) => void;
  onClick?: (id: string) => void;
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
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

  const hostName = activity.host_display_name || activity.username || 'Host';
  const hostProfileId = activity.host_username || activity.username || '';

  return (
    <Card 
      ref={ref}
      onClick={handleClick}
      onMouseEnter={() => onHover?.(activity.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "overflow-hidden transition-all duration-500 cursor-pointer group hover:shadow-elevation-2 border-surface-dim",
        isActive && "ring-2 ring-primary shadow-elevation-3 translate-y-[-4px]",
        activity.is_urgent && "animate-urgent-pulse border-destructive-red shadow-urgent ring-0"
      )}
    >
      {/* Visual Hook: 16:9 Image with Refined Trust Overlays */}
      <div className="relative aspect-video w-full overflow-hidden bg-canvas">
        <ActivityImage 
          title={activity.title} 
          category={activity.category} 
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" 
        />
        
        {/* Top-Left: Trust & Urgency */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
          <Badge variant="verified" className="bg-surface/90 backdrop-blur-md shadow-elevation-1">
            <ShieldCheck size={14} className="mr-1.5" />
            Verified Host
          </Badge>

          {activity.is_urgent && (
            <Badge variant="urgent" className="bg-destructive-red text-surface shadow-elevation-2 animate-bounce border-none px-3 py-1">
              <Clock size={14} className="mr-1.5" />
              {countdownText}
            </Badge>
          )}
        </div>

        {/* Top-Right: Host Rating */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
          <Badge className="bg-surface/90 backdrop-blur-md text-text-primary shadow-elevation-1 font-black px-3 py-1">
            {activity.host_reliability_score || '4.9'} ★
          </Badge>
        </div>
      </div>

      <CardContent className="p-5 space-y-4 pt-5">
        <h3 className="text-xl font-bold text-text-primary line-clamp-1 leading-tight tracking-tight group-hover:text-primary transition-colors">
          {activity.title}
        </h3>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-text-secondary">
          <div className="flex items-center gap-1.5">
            <Calendar size={15} className="group-hover:text-primary transition-colors opacity-70" />
            <span className="text-sm font-medium">
              {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={15} className="group-hover:text-primary transition-colors opacity-70" />
            <span className="text-sm font-medium">
              {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin size={15} className="shrink-0 group-hover:text-primary transition-colors opacity-70" />
            <span className="text-sm font-medium truncate">
              {activity.venue_locality || 'Nearby'}
            </span>
          </div>
        </div>

        <div className="pt-1">
          {spotsLeft <= 3 && spotsLeft > 0 ? (
            <Badge variant="urgent" className="shadow-none border-reliability-amber/20 px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-reliability-amber mr-2 animate-pulse" />
              Only {spotsLeft} spots left
            </Badge>
          ) : (
            <Badge variant="outline" className="text-text-secondary bg-canvas border-none px-3 py-1">
              {spotsLeft === 0 ? 'Fully Booked' : `${spotsLeft} spots open`}
            </Badge>
          )}
        </div>

        <div className="pt-4 border-t border-surface-dim flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {attendeeAvatars.map((_, i) => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-surface bg-surface-dim flex items-center justify-center text-[10px] font-bold text-text-secondary overflow-hidden shadow-sm">
                <Users size={14} className="opacity-50" />
              </div>
            ))}
            {moreAttendees > 0 && (
              <div className="w-8 h-8 rounded-full border-2 border-surface bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shadow-sm">
                +{moreAttendees}
              </div>
            )}
            {activity.approved_count === 0 && (
               <p className="pl-3 text-[10px] font-bold text-text-secondary uppercase tracking-tight">Be the first to join</p>
            )}
          </div>
          
          <Link 
            to={`/profile/${hostProfileId}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 group/host hover:opacity-80 transition-all"
          >
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-tight group-hover/host:text-primary transition-colors">{hostName}</span>
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-[11px] font-black text-primary uppercase shadow-elevation-1">
              {hostName.slice(0, 1)}
            </div>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
});

export default ActivityCard;
