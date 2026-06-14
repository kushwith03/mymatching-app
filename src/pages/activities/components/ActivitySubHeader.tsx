import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ActivitySubHeaderProps {
  activeTab: 'details' | 'coordination';
  setActiveTab: (tab: 'details' | 'coordination') => void;
  isRevealed: boolean;
  category: string;
}

export default function ActivitySubHeader({ activeTab, setActiveTab, isRevealed, category }: ActivitySubHeaderProps) {
  return (
    <div className="px-4 lg:px-12 h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-40">
      <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-[#064E3B] transition-colors group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="hidden md:inline font-bold uppercase tracking-widest text-[10px]">Explore</span>
      </Link>
      <div className="flex items-center gap-3 lg:gap-6">
        <div className="flex items-center gap-1 lg:gap-2">
          <button
            onClick={() => setActiveTab('details')}
            className={cn(
              "px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all",
              activeTab === 'details' ? "bg-[#064E3B]/5 text-[#064E3B]" : "text-gray-400 hover:text-gray-600"
            )}
          >
            Details
          </button>
          {isRevealed && (
            <button
              onClick={() => setActiveTab('coordination')}
              className={cn(
                "px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all",
                activeTab === 'coordination' ? "bg-[#064E3B]/5 text-[#064E3B]" : "text-gray-400 hover:text-gray-600"
              )}
            >
              Chat
            </button>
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
