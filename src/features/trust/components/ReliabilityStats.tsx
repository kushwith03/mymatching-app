import { CheckCircle2, Star, Clock } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ReliabilityStatsProps {
  completedActivitiesCount: number;
  hostRating: string | number;
}

export default function ReliabilityStats({
  completedActivitiesCount,
  hostRating,
}: ReliabilityStatsProps) {
  const stats = [
    {
      label: "Attendance Rate",
      value: "100%",
      sub: `${completedActivitiesCount} activities done.`,
      icon: CheckCircle2,
      color: "text-emerald-600",
    },
    {
      label: "Host Quality",
      value: `${parseFloat(String(hostRating || 4.9)).toFixed(1)} ★`,
      sub: "Recent host performance.",
      icon: Star,
      color: "text-amber-500",
    },
    {
      label: "Response Time",
      value: "< 1 hr",
      sub: "Fast responses build trust.",
      icon: Clock,
      color: "text-blue-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E5E7EB] rounded-2xl p-6 lg:p-8 flex items-start gap-4 lg:gap-6 shadow-soft hover:shadow-soft-lg transition-all"
        >
          <div
            className={cn(
              "w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 shadow-inner",
              stat.color,
            )}
          >
            <stat.icon size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-[12px] font-semibold text-gray-500">
              {stat.label}
            </p>
            <p className="text-xl lg:text-2xl font-bold text-gray-900">
              {stat.value}
            </p>
            <p className="text-[10px] text-gray-500 font-medium leading-tight">
              {stat.sub}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
