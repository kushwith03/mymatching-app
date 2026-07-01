import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  MapPin,
  Settings2,
  Flame,
  Clock,
  Star,
  TrendingUp,
  Check,
  ChevronDown,
} from "lucide-react";
import MarketplaceFilterDrawer from "./MarketplaceFilterDrawer";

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

const CATEGORIES = [
  "All",
  "Sports",
  "Social",
  "Party",
  "Entertainment",
  "Travel",
  "Lifestyle",
];

const RADIUS_OPTIONS = [
  { label: "Nearby", value: 5000 },
  { label: "5 km", value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
  { label: "Everywhere", value: 20000000 },
];

export default function MarketplaceFilterBar({
  filters,
  onFilterToggle,
  onCategoryChange,
  onSubCategoryChange,
  onSortChange,
  onDistanceChange,
  onDateChange,
}: FilterBarProps) {
  const [isRadiusOpen, setIsRadiusOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const radiusRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const categoryButtonRef = useRef<HTMLButtonElement>(null);

  const [dropdownStyle, setDropdownStyle] = useState({});
  const [dateDropdownStyle, setDateDropdownStyle] = useState({});
  const [categoryDropdownStyle, setCategoryDropdownStyle] = useState({});

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element;
      if (
        radiusRef.current &&
        !radiusRef.current.contains(target) &&
        !target.closest("#radius-dropdown-portal")
      )
        setIsRadiusOpen(false);
      if (
        dateRef.current &&
        !dateRef.current.contains(target) &&
        !target.closest("#date-dropdown-portal")
      )
        setIsDateOpen(false);
      if (
        categoryRef.current &&
        !categoryRef.current.contains(target) &&
        !target.closest("#category-dropdown-portal")
      )
        setIsCategoryOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isRadiusOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({ top: rect.bottom + 8, left: rect.left });
    }
  }, [isRadiusOpen]);

  useEffect(() => {
    if (isDateOpen && dateButtonRef.current) {
      const rect = dateButtonRef.current.getBoundingClientRect();
      setDateDropdownStyle({ top: rect.bottom + 8, left: rect.left });
    }
  }, [isDateOpen]);

  useEffect(() => {
    if (isCategoryOpen && categoryButtonRef.current) {
      const rect = categoryButtonRef.current.getBoundingClientRect();
      setCategoryDropdownStyle({ top: rect.bottom + 8, left: rect.left });
    }
  }, [isCategoryOpen]);

  const activeAdvancedFilterCount = [
    filters.beginnerFriendly,
    filters.verifiedHost,
    filters.highTrust,
    filters.distance < 20000000,
    filters.sortBy === "newest" || filters.sortBy === "popular",
  ].filter(Boolean).length;

  const currentRadiusLabel =
    RADIUS_OPTIONS.find((opt) => opt.value === filters.distance)?.label ||
    "Everywhere";
  const currentDateLabel =
    !filters.datePreset || filters.datePreset === "all"
      ? "Any Date"
      : filters.datePreset === "today"
        ? "Today"
        : filters.datePreset === "tomorrow"
          ? "Tomorrow"
          : filters.datePreset === "weekend"
            ? "Weekend"
            : new Date(filters.datePreset).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const currentCategoryLabel = filters.category
    ? filters.category.charAt(0) + filters.category.slice(1).toLowerCase()
    : "All Categories";

  return (
    <>
      <div className="w-full bg-white border-b border-surface-dim/30 shrink-0 z-[105] shadow-sm sticky top-0">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between px-3 lg:px-6 py-3 xl:py-0 xl:h-[72px] gap-4 xl:gap-6">
          
          {/* LEFT (Desktop) / TOP (Mobile): Primary Filters */}
          <div className="flex items-center justify-between gap-4 xl:w-auto xl:flex-shrink-0">
            <div className="overflow-x-auto custom-scrollbar flex-1 flex justify-center xl:justify-start">
              {/* Unified Search Pill Container */}
              <div className="inline-flex items-center rounded-full border border-gray-300 shadow-sm hover:shadow-md transition-shadow bg-white divide-x divide-gray-200 shrink-0">
              
              {/* Location Dropdown */}
              <div className="relative" ref={radiusRef}>
                <button
                  ref={buttonRef}
                  onClick={() => setIsRadiusOpen(!isRadiusOpen)}
                  className={cn(
                    "px-5 py-2.5 text-sm font-medium rounded-l-full hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
                    isRadiusOpen || filters.distance < 20000000 ? "text-primary" : "text-gray-700"
                  )}
                >
                  <MapPin
                    size={16}
                    className={isRadiusOpen || filters.distance < 20000000 ? "text-primary" : "text-gray-400"}
                  />
                  {currentRadiusLabel}
                  <ChevronDown size={14} className={cn("transition-transform ml-0.5", isRadiusOpen && "rotate-180")} />
                </button>
                {isRadiusOpen &&
              createPortal(
                <div
                  id="radius-dropdown-portal"
                  style={dropdownStyle}
                  className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
                >
                  {RADIUS_OPTIONS.map((option) => (
                    <button
                      key={option.label}
                      onClick={() => {
                        onDistanceChange(option.value);
                        setIsRadiusOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                        filters.distance === option.value
                          ? "text-primary bg-primary/5 font-bold"
                          : "text-text-secondary hover:bg-gray-50",
                      )}
                    >
                      {option.label}{" "}
                      {filters.distance === option.value && <Check size={16} />}
                    </button>
                  ))}
                </div>,
                document.body,
              )}
          </div>

          {/* Date Dropdown */}
          <div className="relative" ref={dateRef}>
            <button
              ref={dateButtonRef}
              onClick={() => setIsDateOpen(!isDateOpen)}
              className={cn(
                "px-5 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
                isDateOpen || (filters.datePreset && filters.datePreset !== "all") ? "text-primary" : "text-gray-700"
              )}
            >
              {currentDateLabel}
              <ChevronDown size={14} className={cn("transition-transform ml-0.5", isDateOpen && "rotate-180")} />
            </button>
            {isDateOpen &&
              createPortal(
                <div
                  id="date-dropdown-portal"
                  style={dateDropdownStyle}
                  className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
                >
                  {[
                    { label: "Any Date", value: "all" },
                    { label: "Today", value: "today" },
                    { label: "Tomorrow", value: "tomorrow" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        onDateChange(option.value);
                        setIsDateOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                        (filters.datePreset || "all") === option.value
                          ? "text-primary bg-primary/5 font-bold"
                          : "text-text-secondary hover:bg-gray-50",
                      )}
                    >
                      {option.label}{" "}
                      {(filters.datePreset || "all") === option.value && (
                        <Check size={16} />
                      )}
                    </button>
                  ))}
                  
                  {/* Custom Date Input */}
                  <div className="px-4 py-2 border-t border-gray-100">
                    <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Custom Date</label>
                    <input 
                      type="date" 
                      className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-primary text-gray-700 bg-white"
                      value={!["all", "today", "tomorrow", "weekend", ""].includes(filters.datePreset || "") ? filters.datePreset : ""}
                      onChange={(e) => {
                        onDateChange(e.target.value);
                        setIsDateOpen(false);
                      }}
                    />
                  </div>
                </div>,
                document.body,
              )}
          </div>

          {/* Category Dropdown */}
          <div className="relative" ref={categoryRef}>
            <button
              ref={categoryButtonRef}
              onClick={() => setIsCategoryOpen(!isCategoryOpen)}
              className={cn(
                "px-5 py-2.5 text-sm font-medium rounded-r-full hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
                isCategoryOpen || filters.category ? "text-primary" : "text-gray-700"
              )}
            >
              {currentCategoryLabel}
              <ChevronDown size={14} className={cn("transition-transform ml-0.5", isCategoryOpen && "rotate-180")} />
            </button>
            {isCategoryOpen &&
              createPortal(
                <div
                  id="category-dropdown-portal"
                  style={categoryDropdownStyle}
                  className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
                >
                  {CATEGORIES.map((cat) => {
                    const isActive =
                      (cat === "All" && !filters.category) ||
                      filters.category === cat.toUpperCase();
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          onCategoryChange(cat);
                          onSubCategoryChange("");
                          setIsCategoryOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                          isActive
                            ? "text-primary bg-primary/5 font-bold"
                            : "text-text-secondary hover:bg-gray-50",
                        )}
                      >
                        {cat} {isActive && <Check size={16} />}
                      </button>
                    );
                  })}
                </div>,
                document.body,
              )}
          </div>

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
