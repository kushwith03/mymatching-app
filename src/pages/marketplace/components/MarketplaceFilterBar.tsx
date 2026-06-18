
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { MapPin, ChevronDown } from 'lucide-react';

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
  filters: FilterState & { subCategory?: string; sortBy?: string; datePreset?: string };
  onFilterToggle: (key: keyof FilterState) => void;
  onCategoryChange: (category: string) => void;
  onSubCategoryChange: (subCategory: string) => void;
  onSortChange: (sortBy: string) => void;
  onDistanceChange: (distance: number) => void;
  onDateChange: (datePreset: string) => void;
}

const INTENT_FILTERS = [
  { key: 'isUrgent', label: 'Need Players Now', color: 'reliability-amber' },
  { key: 'startingSoon', label: 'Starting Soon', color: 'primary' },
  { key: 'newActivities', label: 'New', color: 'primary' },
  { key: 'beginnerFriendly', label: 'Beginner Friendly', color: 'reliability-green' },
  { key: 'verifiedHost', label: 'Verified Host', color: 'trust-blue' },
  { key: 'highTrust', label: 'High Trust', color: 'trust-green' },
] as const;

const RADIUS_OPTIONS = [
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
  { label: '50 km', value: 50000 },
  { label: '100 km', value: 100000 },
  { label: 'Everywhere', value: 20000000 },
];

export default function MarketplaceFilterBar({ filters, onFilterToggle, onCategoryChange, onSubCategoryChange, onSortChange, onDistanceChange, onDateChange }: FilterBarProps) {
  const [isRadiusOpen, setIsRadiusOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const radiusRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const [sortDropdownStyle, setSortDropdownStyle] = useState({});
  const [dateDropdownStyle, setDateDropdownStyle] = useState({});

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element;
      if (
        radiusRef.current && 
        !radiusRef.current.contains(target) &&
        !target.closest('#radius-dropdown-portal')
      ) {
        setIsRadiusOpen(false);
      }
      if (
        sortRef.current && 
        !sortRef.current.contains(target) &&
        !target.closest('#sort-dropdown-portal')
      ) {
        setIsSortOpen(false);
      }
      if (
        dateRef.current && 
        !dateRef.current.contains(target) &&
        !target.closest('#date-dropdown-portal')
      ) {
        setIsDateOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isRadiusOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        top: rect.bottom + 8, // match mt-2 (8px)
        left: rect.left,
      });
    }
  }, [isRadiusOpen]);

  useEffect(() => {
    if (isSortOpen && sortButtonRef.current) {
      const rect = sortButtonRef.current.getBoundingClientRect();
      setSortDropdownStyle({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, [isSortOpen]);

  useEffect(() => {
    if (isDateOpen && dateButtonRef.current) {
      const rect = dateButtonRef.current.getBoundingClientRect();
      setDateDropdownStyle({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, [isDateOpen]);

  const renderIntentFilter = (filter: typeof INTENT_FILTERS[number]) => {
    const isActive = filters[filter.key as keyof FilterState];
    
    return (
      <button 
        key={filter.key}
        onClick={() => onFilterToggle(filter.key as keyof FilterState)}
        className={cn(
          "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest shrink-0 flex items-center gap-2",
          isActive
            ? cn(
                "text-white shadow-elevation-2",
                filter.color === 'reliability-amber' && "bg-reliability-amber border-reliability-amber",
                filter.color === 'primary' && "bg-primary border-primary",
                filter.color === 'reliability-green' && "bg-reliability-green border-reliability-green",
                filter.color === 'trust-blue' && "bg-trust-blue border-trust-blue",
                filter.color === 'trust-green' && "bg-trust-green border-trust-green"
              )
            : cn(
                "bg-surface border-surface-dim",
                filter.color === 'reliability-amber' && "text-reliability-amber hover:border-reliability-amber/50",
                filter.color === 'primary' && "text-primary hover:border-primary/50",
                filter.color === 'reliability-green' && "text-reliability-green hover:border-reliability-green/50",
                filter.color === 'trust-blue' && "text-trust-blue hover:border-trust-blue/50",
                filter.color === 'trust-green' && "text-trust-green hover:border-trust-green/50"
              )
        )}
      >
        {filter.key === 'isUrgent' && (
          <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-surface animate-ping" : "bg-reliability-amber animate-pulse")} />
        )}
        {filter.label}
      </button>
    );
  };

  const currentRadiusLabel = RADIUS_OPTIONS.find(opt => opt.value === filters.distance)?.label || 'Radius';
  return (
    <div className="w-full bg-surface border-b border-surface-dim shrink-0 z-[105] shadow-elevation-1 sticky top-0">
      <div className="flex items-center gap-2 p-4 lg:px-6 overflow-x-auto custom-scrollbar">
        {renderIntentFilter(INTENT_FILTERS[0])}

        {/* Radius Dropdown */}
        <div className="relative shrink-0" ref={radiusRef}>
          <button 
            ref={buttonRef}
            onClick={() => setIsRadiusOpen(!isRadiusOpen)}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest flex items-center gap-2",
              isRadiusOpen || filters.distance < 20000000
                ? "bg-primary/5 text-primary border-primary/30"
                : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
            )}
          >
            <MapPin size={14} className={isRadiusOpen || filters.distance < 20000000 ? "text-primary" : "opacity-70"} />
            {currentRadiusLabel}
            <ChevronDown size={14} className={cn("transition-transform duration-200", isRadiusOpen && "rotate-180")} />
          </button>
          
          {isRadiusOpen && createPortal(
            <div 
              id="radius-dropdown-portal"
              style={dropdownStyle}
              className="fixed w-56 bg-white border border-gray-200 rounded-2xl shadow-2xl py-3 z-[9999] overflow-hidden"
            >
              <div className="px-4 pb-2 mb-2 border-b border-gray-100">
                <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Search Distance</span>
              </div>
              <div className="flex flex-col">
                {RADIUS_OPTIONS.map((option) => {
                  const isActive = filters.distance === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        onDistanceChange(option.value);
                        setIsRadiusOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm font-bold tracking-wide transition-colors flex items-center justify-between",
                        isActive 
                          ? "text-[#064E3B] bg-[#064E3B]/5 border-l-4 border-[#064E3B]" 
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-l-4 border-transparent"
                      )}
                    >
                      {option.label}
                      {isActive && <div className="w-2 h-2 rounded-full bg-[#064E3B]" />}
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body
          )}
        </div>

        {INTENT_FILTERS.slice(1).map(renderIntentFilter)}

        <div className="w-px h-6 bg-surface-dim mx-2 shrink-0" />

        {/* Sort Dropdown */}
        <div className="relative shrink-0" ref={sortRef}>
          <button 
            ref={sortButtonRef}
            onClick={() => setIsSortOpen(!isSortOpen)}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest flex items-center gap-2",
              isSortOpen || filters.sortBy
                ? "bg-primary text-surface border-primary"
                : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
            )}
          >
            {filters.sortBy === 'affinity' ? 'For You' : filters.sortBy === 'newest' ? 'Newest' : filters.sortBy === 'popular' ? 'Popular' : filters.sortBy === 'distance' ? 'Distance' : 'Sort'}
            <ChevronDown size={14} className={cn("transition-transform duration-200", isSortOpen && "rotate-180")} />
          </button>
          
          {isSortOpen && createPortal(
            <div 
              id="sort-dropdown-portal"
              style={sortDropdownStyle}
              className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-3 z-[9999] overflow-hidden"
            >
              <div className="flex flex-col">
                {[
                  { label: 'Recommended', value: 'affinity' },
                  { label: 'Distance', value: 'distance' },
                  { label: 'Newest', value: 'newest' },
                  { label: 'Popular', value: 'popular' }
                ].map((option) => {
                  const isActive = (filters.sortBy || 'affinity') === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        onSortChange(option.value);
                        setIsSortOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm font-bold tracking-wide transition-colors flex items-center justify-between",
                        isActive 
                          ? "text-[#064E3B] bg-[#064E3B]/5 border-l-4 border-[#064E3B]" 
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-l-4 border-transparent"
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body
          )}
        </div>

        <div className="w-px h-6 bg-surface-dim mx-2 shrink-0" />

        {/* Date Dropdown */}
        <div className="relative shrink-0" ref={dateRef}>
          <button 
            ref={dateButtonRef}
            onClick={() => setIsDateOpen(!isDateOpen)}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest flex items-center gap-2",
              isDateOpen || (filters.datePreset && filters.datePreset !== 'all')
                ? "bg-primary text-surface border-primary"
                : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
            )}
          >
            {filters.datePreset === 'today' ? 'Today' : filters.datePreset === 'tomorrow' ? 'Tomorrow' : filters.datePreset === 'weekend' ? 'Weekend' : 'Any Date'}
            <ChevronDown size={14} className={cn("transition-transform duration-200", isDateOpen && "rotate-180")} />
          </button>
          
          {isDateOpen && createPortal(
            <div 
              id="date-dropdown-portal"
              style={dateDropdownStyle}
              className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-3 z-[9999] overflow-hidden"
            >
              <div className="flex flex-col">
                {[
                  { label: 'Any Date', value: 'all' },
                  { label: 'Today', value: 'today' },
                  { label: 'Tomorrow', value: 'tomorrow' },
                  { label: 'This Weekend', value: 'weekend' }
                ].map((option) => {
                  const isActive = (filters.datePreset || 'all') === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        onDateChange(option.value);
                        setIsDateOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm font-bold tracking-wide transition-colors flex items-center justify-between",
                        isActive 
                          ? "text-[#064E3B] bg-[#064E3B]/5 border-l-4 border-[#064E3B]" 
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-l-4 border-transparent"
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body
          )}
        </div>

        {['All', 'Sports', 'Social', 'Party', 'Entertainment', 'Travel', 'Lifestyle'].map(cat => {
          const isActive = (cat === 'All' && !filters.category) || (filters.category === cat.toUpperCase());
          return (
            <button 
              key={cat} 
              onClick={() => {
                onCategoryChange(cat);
                onSubCategoryChange('');
              }}
              className={cn(
                "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest shrink-0",
                isActive
                  ? "bg-primary text-surface border-primary shadow-elevation-1"
                  : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
