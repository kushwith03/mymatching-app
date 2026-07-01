import { Clock, MapPin, ShieldCheck, Edit3, X, Calendar } from "lucide-react";
import { Link } from "react-router-dom";

interface HostLogisticsCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activityData: any;
  startTime: Date;
}

export default function HostLogisticsCard({
  activityData,
  startTime,
}: HostLogisticsCardProps) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft-xl space-y-6 lg:space-y-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />
      <div className="flex items-center gap-3 text-gray-400">
        <Clock size={14} />
        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Logistics
        </h3>
      </div>

      <div className="space-y-4 lg:space-y-6">
        <div className="flex items-start gap-4">
          <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
            <Calendar size={16} />
          </div>
          <div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
              Time
            </p>
            <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase leading-snug">
              {startTime.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              <br />
              {startTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
            <MapPin size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
              Location
            </p>
            <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase truncate">
              {activityData.venue_locality}
            </p>
            <p className="text-[9px] lg:text-[10px] font-medium text-gray-500 mt-0.5 truncate">
              {activityData.venue_name}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
            <ShieldCheck size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
              Check-In PIN
            </p>
            <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase tracking-[0.2em]">
              {activityData.check_in_pin || "N/A"}
            </p>
            <p className="text-[9px] lg:text-[10px] font-medium text-gray-500 mt-0.5 truncate">
              Share with guests at venue
            </p>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
        <Link
          to={`/activities/${activityData.id}/edit`}
          className="flex items-center gap-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#064E3B] transition-colors"
        >
          <Edit3 size={14} />
          Edit
        </Link>
        <button className="flex items-center gap-2 text-[9px] font-bold text-red-400 uppercase tracking-widest hover:text-red-600 transition-colors">
          <X size={14} />
          Cancel
        </button>
      </div>
    </div>
  );
}
