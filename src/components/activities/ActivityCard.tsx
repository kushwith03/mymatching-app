import { Calendar, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import ActivityImage from "./ActivityImage";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { forwardRef } from "react";
import { Card, CardContent } from "@/components/ui/Card";

export interface ActivitySummary {
  id: string;
  title: string;
  category: string;
  sub_category?: string;
  start_time: string;
  max_participants: number;
  approved_count: number;
  is_urgent: boolean;
  venue_locality: string;
  host_reliability_score: number;
  host_username?: string;
  username?: string;
  host_display_name?: string;
  club_id?: string | null;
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

const ActivityCard = forwardRef<HTMLDivElement, ActivityCardProps>(
  ({ activity, isActive, onHover, onClick }, ref) => {
    const navigate = useNavigate();

    const startTime = new Date(activity.start_time);
    const spotsLeft = activity.max_participants - activity.approved_count;

    // Urgent Countdown logic
    const now = new Date();
    const diffMs = startTime.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const countdownText = diffMins > 0 ? `${diffMins}m left` : "Starting now";

    // Simulated attendee avatars for social proof (MVP placeholder)
    const attendeeAvatars = Array.from({
      length: Math.min(activity.approved_count, 3),
    }).map((_, i) => i);
    const moreAttendees =
      activity.approved_count > 3 ? activity.approved_count - 3 : 0;

    const handleClick = () => {
      if (onClick) {
        onClick(activity.id);
      } else {
        navigate(`/activities/${activity.id}`);
      }
    };

    const hostName = activity.host_display_name || activity.username || "Host";
    const hostProfileId = activity.host_username || activity.username || "";

    return (
      <Card
        ref={ref}
        onClick={handleClick}
        onMouseEnter={() => onHover?.(activity.id)}
        onMouseLeave={() => onHover?.(null)}
        className={cn(
          "h-full flex flex-col overflow-hidden transition-all duration-500 cursor-pointer group hover:shadow-elevation-2 border-surface-dim",
          isActive && "ring-2 ring-primary shadow-elevation-3",
          activity.is_urgent &&
            "animate-urgent-pulse border-destructive-red shadow-urgent ring-0",
        )}
      >
        {/* Visual Hook: 16:9 Image with Refined Trust Overlays */}
        <div className="relative aspect-video w-full overflow-hidden bg-canvas">
          <ActivityImage
            title={activity.title}
            category={activity.category}
            subCategory={activity.sub_category}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
          />

          {/* Top-Left: Urgency Indicator */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
            {activity.is_urgent && (
              <div className="bg-white/95 backdrop-blur-md text-destructive-red text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center shadow-sm border border-destructive-red/10">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive-red mr-1.5 animate-pulse" />
                {countdownText}
              </div>
            )}
            {activity.club_id && (
              <div className="bg-white/95 backdrop-blur-md text-[#064E3B] text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-[#064E3B]/10">
                <ShieldCheck size={12} />
                Club Event
              </div>
            )}
          </div>
        </div>

        <CardContent className="p-5 flex flex-col flex-1 pt-5">
          <div className="flex justify-between items-start gap-3 mb-4">
            <h3 className="text-lg font-semibold text-text-primary line-clamp-2 leading-tight tracking-tight group-hover:text-primary transition-colors flex-1">
              {activity.title}
            </h3>
            <span className="shrink-0 px-2.5 py-1.5 rounded bg-surface-dim text-[9px] font-black uppercase tracking-widest text-text-secondary border border-surface flex items-center gap-1.5">
              <span className="text-[12px] leading-none">
                {{
                  SPORTS: "🏏",
                  SOCIAL: "☕",
                  PARTY: "🎉",
                  ENTERTAINMENT: "🎬",
                  TRAVEL: "🏕",
                  LIFESTYLE: "🧘",
                }[activity.category] || "📌"}
              </span>
              <span>{activity.sub_category || activity.category}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-text-secondary mb-4">
            <div className="flex items-center gap-1.5">
              <Calendar
                size={15}
                className="group-hover:text-primary transition-colors opacity-70"
              />
              <span className="text-sm font-medium">
                {startTime.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock
                size={15}
                className="group-hover:text-primary transition-colors opacity-70"
              />
              <span className="text-sm font-medium">
                {startTime.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin
                size={15}
                className="shrink-0 group-hover:text-primary transition-colors opacity-70"
              />
              <span className="text-sm font-medium truncate">
                {activity.venue_locality || "Nearby"}
              </span>
            </div>
          </div>

          <div className="mb-4">
            {spotsLeft <= 3 && spotsLeft > 0 ? (
              <div className="inline-flex items-center text-[12px] font-medium text-reliability-amber bg-reliability-amber/10 px-2 py-0.5 rounded-md">
                Only {spotsLeft} spots left
              </div>
            ) : (
              <div className="inline-flex items-center text-[12px] font-medium text-text-secondary bg-surface-dim px-2 py-0.5 rounded-md">
                {spotsLeft === 0 ? "Fully Booked" : `${spotsLeft} spots open`}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-surface-dim flex items-center justify-between mt-auto">
            <div className="flex items-center -space-x-2">
              {attendeeAvatars.map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-surface bg-surface-dim flex items-center justify-center text-[10px] font-bold text-text-secondary overflow-hidden shadow-sm"
                >
                  <Users size={14} className="opacity-50" />
                </div>
              ))}
              {moreAttendees > 0 && (
                <div className="w-8 h-8 rounded-full border-2 border-surface bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shadow-sm">
                  +{moreAttendees}
                </div>
              )}
              {activity.approved_count === 0 && (
                <p className="pl-3 text-[10px] font-bold text-text-secondary uppercase tracking-tight">
                  Be the first to join
                </p>
              )}
            </div>

            <Link
              to={`/profile/${hostProfileId}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 group/host hover:opacity-80 transition-all"
            >
              <div className="flex flex-col items-end justify-center">
                <div className="flex items-center gap-1">
                  <span className="text-[12px] font-semibold text-text-primary group-hover/host:text-primary transition-colors">
                    {hostName}
                  </span>
                  <ShieldCheck size={12} className="text-primary" />
                </div>
                <span className="text-[10px] text-text-secondary font-medium">
                  {activity.host_reliability_score || "4.9"} ★ Host
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-surface-dim flex items-center justify-center text-[12px] font-semibold text-text-secondary shadow-sm">
                {hostName.slice(0, 1).toUpperCase()}
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  },
);

export default ActivityCard;
