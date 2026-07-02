import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Settings2,
  Flame,
  Clock,
  Star,
  TrendingUp,
} from "lucide-react";
import MarketplaceFilterDrawer from "./MarketplaceFilterDrawer";
import MarketplaceRadiusDropdown, { RADIUS_OPTIONS } from "./MarketplaceRadiusDropdown";
import MarketplaceDateDropdown from "./MarketplaceDateDropdown";
import MarketplaceCategoryDropdown from "./MarketplaceCategoryDropdown";
import { useState } from "react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FilterState {
  category: string;
  distance: number;
  isUrgent?: boolean;
  startingSoon?: boolean;
  beginnerFriendly?: boolean;
  verifiedHost?: boolean;
  highTrust?: boolean;
  newActivities?: boolean;
}

interface FilterBarProps {
  filters: FilterState & {
    subCategory?: string;
    sortBy?: string;
    datePreset?: string;
  };
  onFilterToggle: (key: keyof FilterState) => void;
  onCategoryChange: (category: string) => void;
  onSubCategoryChange: (subCategory: string) => void;
  onSortChange: (sortBy: string) => void;
  onDistanceChange: (distance: number) => void;
  onDateChange: (datePreset: string) => void;
}

export default function MarketplaceFilterBar({
  filters,
  onFilterToggle,
  onCategoryChange,
  onSubCategoryChange,
  onSortChange,
  onDistanceChange,
  onDateChange,
}: FilterBarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const activeAdvancedFilterCount = [
    filters.beginnerFriendly,
    filters.verifiedHost,
    filters.highTrust,
    filters.distance < 20000000,
    filters.sortBy === "newest" || filters.sortBy === "popular",
  ].filter(Boolean).length;

  return (
    <>
      <div className="w-full bg-white border-b border-surface-dim/30 shrink-0 z-[105] shadow-sm sticky top-0">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between px-3 lg:px-6 py-3 xl:py-0 xl:h-[72px] gap-4 xl:gap-6">
          
          {/* LEFT (Desktop) / TOP (Mobile): Primary Filters */}
          <div className="flex items-center justify-start gap-3 w-full xl:w-auto xl:flex-shrink-0">
            <div className="overflow-x-auto custom-scrollbar flex-1 flex justify-start">
              {/* Unified Search Pill Container */}
              <div className="inline-flex items-center rounded-full border border-gray-300 shadow-sm hover:shadow-md transition-shadow bg-white divide-x divide-gray-200 shrink-0">
              
              <MarketplaceRadiusDropdown
                distance={filters.distance}
                onDistanceChange={onDistanceChange}
              />

              <MarketplaceDateDropdown
                datePreset={filters.datePreset}
                onDateChange={onDateChange}
              />

              <MarketplaceCategoryDropdown
                category={filters.category}
                onCategoryChange={onCategoryChange}
                onSubCategoryChange={onSubCategoryChange}
              />
              
              </div>
            </div>

            {/* Mobile Filter Button */}
            <div className="xl:hidden shrink-0 flex justify-end">
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="px-4 py-2.5 text-sm font-medium rounded-full border border-gray-300 bg-white hover:shadow-md transition-all flex items-center gap-2 whitespace-nowrap text-gray-700 shadow-sm"
              >
                <Settings2 size={16} className="text-gray-500" />
                <span className="hidden sm:inline">Filters</span>
                {activeAdvancedFilterCount > 0 && (
                  <span className="bg-primary text-white w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                    {activeAdvancedFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* CENTER (Desktop) / BOTTOM (Mobile): Discovery Chips */}
          <div className="flex items-center md:justify-center xl:justify-center gap-6 md:gap-10 px-4 md:px-6 pt-3 pb-1 xl:pb-0 overflow-x-auto custom-scrollbar bg-white border-t border-gray-100 xl:border-none xl:flex-1 xl:shadow-none shadow-sm h-full">
          <button
            onClick={() => onFilterToggle("isUrgent")}
            className={cn(
              "flex flex-col items-center gap-2 min-w-[72px] transition-colors border-b-2 pb-2 shrink-0",
              filters.isUrgent
                ? "border-black text-black"
                : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300",
            )}
          >
            <Flame size={24} className={filters.isUrgent ? "text-reliability-amber" : "text-gray-400"} />
            <span className="text-xs font-medium whitespace-nowrap">Need Players Now</span>
          </button>
          
          <button
            onClick={() => onFilterToggle("startingSoon")}
            className={cn(
              "flex flex-col items-center gap-2 min-w-[72px] transition-colors border-b-2 pb-2 shrink-0",
              filters.startingSoon
                ? "border-black text-black"
                : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300",
            )}
          >
            <Clock size={24} className={filters.startingSoon ? "text-primary" : "text-gray-400"} />
            <span className="text-xs font-medium whitespace-nowrap">Starting Soon</span>
          </button>

          <button
            onClick={() => onSortChange(filters.sortBy === "affinity" ? "" : "affinity")}
            className={cn(
              "flex flex-col items-center gap-2 min-w-[72px] transition-colors border-b-2 pb-2 shrink-0",
              filters.sortBy === "affinity"
                ? "border-black text-black"
                : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300",
            )}
          >
            <Star size={24} className={filters.sortBy === "affinity" ? "text-trust-green" : "text-gray-400"} />
            <span className="text-xs font-medium whitespace-nowrap">Recommended</span>
          </button>

          <button
            onClick={() => onSortChange(filters.sortBy === "popular" ? "" : "popular")}
            className={cn(
              "flex flex-col items-center gap-2 min-w-[72px] transition-colors border-b-2 pb-2 shrink-0",
              filters.sortBy === "popular"
                ? "border-black text-black"
                : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300",
            )}
          >
            <TrendingUp size={24} className={filters.sortBy === "popular" ? "text-indigo-400" : "text-gray-400"} />
            <span className="text-xs font-medium whitespace-nowrap">Trending</span>
          </button>
          </div>

          {/* RIGHT (Desktop Only): Filter Button */}
          <div className="hidden xl:flex shrink-0 justify-end">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="px-4 py-2.5 text-sm font-medium rounded-full border border-gray-300 bg-white hover:shadow-md transition-all flex items-center gap-2 whitespace-nowrap text-gray-700 shadow-sm"
            >
              <Settings2 size={16} className="text-gray-500" />
              <span>Filters</span>
              {activeAdvancedFilterCount > 0 && (
                <span className="bg-primary text-white w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                  {activeAdvancedFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* FILTER DRAWER / MODAL */}
      <MarketplaceFilterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        filters={filters}
        onFilterToggle={onFilterToggle as any}
        onDistanceChange={onDistanceChange}
        onSortChange={onSortChange}
        RADIUS_OPTIONS={RADIUS_OPTIONS}
      />
    </>
  );
}
