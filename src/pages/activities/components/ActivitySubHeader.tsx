import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

interface ActivitySubHeaderProps {
  isRevealed: boolean;
  category: string;
  activityId: string;
}

export default function ActivitySubHeader({
  isRevealed,
  category,
  activityId,
}: ActivitySubHeaderProps) {
  return (
    <div className="px-4 lg:px-12 h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-40">
      <Link
        to="/"
        className="flex items-center gap-2 text-gray-500 hover:text-[#064E3B] transition-colors group"
      >
        <ChevronLeft
          size={20}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span className="hidden md:inline font-bold uppercase tracking-widest text-[10px]">
          Explore
        </span>
      </Link>
      <div className="flex items-center gap-3 lg:gap-6">
        <div className="flex items-center gap-1 lg:gap-2">
          <button className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all bg-[#064E3B]/5 text-[#064E3B]">
            Details
          </button>
          {isRevealed && (
            <Link
              to={`/messages/activity/${activityId}`}
              className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              Go to Chat
            </Link>
          )}
        </div>
        <div className="h-6 w-px bg-[#E5E7EB] hidden md:block" />
        <span className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-widest bg-[#064E3B]/5 px-3 py-1 rounded-full border border-[#064E3B]/10">
          {category}
        </span>
      </div>
    </div>
  );
}
