import { Calendar, Clock, MapPin } from "lucide-react";
import ActivityImage from "@/components/activities/ActivityImage";

interface ActivityDetailHeaderProps {
  title: string;
  category: string;
  startTime: Date;
  subCategory?: string;
  venueLocality?: string;
}

export default function ActivityDetailHeader({
  title,
  category,
  subCategory,
  startTime,
  venueLocality,
}: ActivityDetailHeaderProps) {
  return (
    <>
      <div className="relative aspect-video lg:aspect-[21/9] w-full rounded-[24px] lg:rounded-[32px] overflow-hidden shadow-soft-xl bg-gray-200">
        <ActivityImage
          title={title}
          category={category}
          subCategory={subCategory}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      <div className="space-y-4 lg:space-y-6">
        <h1 className="text-2xl lg:text-4xl font-bold text-gray-900 tracking-tight leading-tight uppercase">
          {title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 lg:gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
            <Calendar size={16} className="text-[#064E3B]" />
            <span className="text-[11px] lg:text-sm font-bold text-gray-700">
              {startTime.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
            <Clock size={16} className="text-[#064E3B]" />
            <span className="text-[11px] lg:text-sm font-bold text-gray-700">
              {startTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
            <MapPin size={16} className="text-[#064E3B]" />
            <span className="text-[11px] lg:text-sm font-bold text-gray-700">
              {venueLocality || "Nearby"}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
