import { useNavigate } from "react-router-dom";
import { Calendar, Clock, MapPin, ChevronRight, Star } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ScheduleCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activity: any;
  tab: string;
}

export default function ScheduleCard({ activity, tab }: ScheduleCardProps) {
  const navigate = useNavigate();

  const getStatusBadge = () => {
    if (tab === "hosting") {
      const pendingCount = parseInt(activity.waitlist_count || 0);
      if (pendingCount > 0)
        return (
          <span className="px-2 py-0.5 bg-amber-500 text-white text-[8px] font-black rounded uppercase">
            {pendingCount} Waiting
          </span>
        );
      return (
        <span className="px-2 py-0.5 bg-trust-green text-white text-[8px] font-black rounded uppercase">
          Active
        </span>
      );
    }
    if (tab === "pending") {
      const isWaitlisted = activity.participation_status === "WAITLISTED";
      return (
        <span
          className={cn(
            "px-2 py-0.5 text-[8px] font-black rounded uppercase",
            isWaitlisted
              ? "bg-amber-100 text-amber-600"
              : "bg-blue-100 text-blue-600",
          )}
        >
          {activity.participation_status}
        </span>
      );
    }
    if (tab === "past") {
      const isAttended = activity.outcome === "ATTENDED";
      return (
        <span
          className={cn(
            "px-2 py-0.5 text-[8px] font-black rounded uppercase",
            isAttended
              ? "bg-trust-green/10 text-trust-green"
              : "bg-trust-red/10 text-trust-red",
          )}
        >
          {activity.outcome.replace("_", " ")}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 bg-trust-green/10 text-trust-green text-[8px] font-black rounded uppercase">
        Confirmed
      </span>
    );
  };

  return (
    <div
      onClick={() => navigate(`/activities/${activity.id}`)}
      className="p-6 bg-white border border-gray-100 rounded-xl hover:border-trust-green/40 hover:shadow-xl hover:shadow-black/[0.02] transition-all cursor-pointer group flex flex-col justify-between h-full"
    >
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <span className="text-[9px] font-black text-trust-green uppercase tracking-widest bg-trust-green/5 px-2.5 py-1 rounded-lg border border-trust-green/10">
            {activity.category}
          </span>
          {getStatusBadge()}
        </div>

        <h3 className="text-xl font-black text-foreground group-hover:text-trust-green transition-colors leading-tight tracking-tight uppercase">
          {activity.title}
        </h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-trust-blue/60">
            <Calendar size={12} />
            <span className="text-[10px] font-bold uppercase">
              {new Date(activity.start_time).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 text-trust-blue/60">
            <Clock size={12} />
            <span className="text-[10px] font-bold uppercase">
              {new Date(activity.start_time).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          {activity.venue_name && (
            <div className="flex items-center gap-2 text-trust-blue/60">
              <MapPin size={12} />
              <span className="text-[10px] font-bold uppercase truncate">
                {activity.venue_name}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-5 mt-5 border-t border-gray-50 flex items-center justify-between">
        {tab === "hosting" ? (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-full bg-gray-100 border-2 border-white"
                />
              ))}
            </div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
              {activity.approved_count} Joined
            </span>
          </div>
        ) : tab === "upcoming" ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-trust-green/10 flex items-center justify-center text-trust-green font-black text-[8px] uppercase">
              {activity.host_display_name?.[0] || "H"}
            </div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
              Host: {activity.host_display_name}
            </p>
          </div>
        ) : tab === "past" ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-trust-green/10 flex items-center justify-center text-trust-green font-black text-[8px] uppercase">
                {activity.host_display_name?.[0] || "H"}
              </div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                Host: {activity.host_display_name}
              </p>
            </div>
            {!activity.review_id && activity.outcome === "ATTENDED" && (
              <div className="flex items-center gap-1 text-amber-500 font-black text-[8px] uppercase tracking-widest">
                <Star size={10} /> Review Needed
              </div>
            )}
          </div>
        ) : (
          <div />
        )}
        <ChevronRight
          size={16}
          className="text-gray-200 group-hover:text-trust-green transition-colors"
        />
      </div>
    </div>
  );
}
