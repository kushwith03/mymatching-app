import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { MapPin, ChevronDown, Settings2, Flame, Clock, Star, TrendingUp, X, Check } from 'lucide-react';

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

const CATEGORIES = ['All', 'Sports', 'Social', 'Party', 'Entertainment', 'Travel', 'Lifestyle'];

const RADIUS_OPTIONS = [
  { label: 'Nearby', value: 5000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
  { label: 'Everywhere', value: 20000000 },
];

export default function MarketplaceFilterBar({ filters, onFilterToggle, onCategoryChange, onSubCategoryChange, onSortChange, onDistanceChange, onDateChange }: FilterBarProps) {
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
      if (radiusRef.current && !radiusRef.current.contains(target) && !target.closest('#radius-dropdown-portal')) setIsRadiusOpen(false);
      if (dateRef.current && !dateRef.current.contains(target) && !target.closest('#date-dropdown-portal')) setIsDateOpen(false);
      if (categoryRef.current && !categoryRef.current.contains(target) && !target.closest('#category-dropdown-portal')) setIsCategoryOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
    filters.sortBy === 'newest' || filters.sortBy === 'popular'
  ].filter(Boolean).length;

  const currentRadiusLabel = RADIUS_OPTIONS.find(opt => opt.value === filters.distance)?.label || 'Everywhere';
  const currentDateLabel = filters.datePreset === 'today' ? 'Today' : filters.datePreset === 'tomorrow' ? 'Tomorrow' : filters.datePreset === 'weekend' ? 'Weekend' : 'Any Date';
  const currentCategoryLabel = filters.category ? (filters.category.charAt(0) + filters.category.slice(1).toLowerCase()) : 'All Categories';

  return (
    <>
      <div className="w-full bg-surface border-b border-surface-dim shrink-0 z-[105] shadow-elevation-1 sticky top-0 flex flex-col">
        {/* TOP ROW: Primary Filters */}
        <div className="flex items-center gap-2 p-3 lg:px-6 overflow-x-auto custom-scrollbar border-b border-surface-dim/30">
          {/* Location Dropdown */}
          <div className="relative shrink-0" ref={radiusRef}>
            <button ref={buttonRef} onClick={() => setIsRadiusOpen(!isRadiusOpen)} className={cn("px-4 py-2 text-xs font-bold rounded-full border transition-all flex items-center gap-2 whitespace-nowrap", isRadiusOpen || filters.distance < 20000000 ? "bg-primary text-surface border-primary" : "bg-surface text-text-primary border-surface-dim hover:border-surface-dimmer")}>
              <MapPin size={14} className={isRadiusOpen || filters.distance < 20000000 ? "text-surface" : "text-text-secondary"} />
              {currentRadiusLabel}
              <ChevronDown size={14} className={cn("transition-transform duration-200 opacity-50", isRadiusOpen && "rotate-180")} />
            </button>
            {isRadiusOpen && createPortal(
              <div id="radius-dropdown-portal" style={dropdownStyle} className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden">
                {RADIUS_OPTIONS.map((option) => (
                  <button key={option.label} onClick={() => { onDistanceChange(option.value); setIsRadiusOpen(false); }} className={cn("w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between", filters.distance === option.value ? "text-primary bg-primary/5 font-bold" : "text-text-secondary hover:bg-gray-50")}>
                    {option.label} {filters.distance === option.value && <Check size={16} />}
                  </button>
                ))}
              </div>, document.body
            )}
          </div>

          {/* Date Dropdown */}
          <div className="relative shrink-0" ref={dateRef}>
            <button ref={dateButtonRef} onClick={() => setIsDateOpen(!isDateOpen)} className={cn("px-4 py-2 text-xs font-bold rounded-full border transition-all flex items-center gap-2 whitespace-nowrap", isDateOpen || (filters.datePreset && filters.datePreset !== 'all') ? "bg-primary text-surface border-primary" : "bg-surface text-text-primary border-surface-dim hover:border-surface-dimmer")}>
              {currentDateLabel}
              <ChevronDown size={14} className={cn("transition-transform duration-200 opacity-50", isDateOpen && "rotate-180")} />
            </button>
            {isDateOpen && createPortal(
              <div id="date-dropdown-portal" style={dateDropdownStyle} className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden">
                {[{ label: 'Any Date', value: 'all' }, { label: 'Today', value: 'today' }, { label: 'Tomorrow', value: 'tomorrow' }, { label: 'This Weekend', value: 'weekend' }].map((option) => (
                  <button key={option.value} onClick={() => { onDateChange(option.value); setIsDateOpen(false); }} className={cn("w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between", (filters.datePreset || 'all') === option.value ? "text-primary bg-primary/5 font-bold" : "text-text-secondary hover:bg-gray-50")}>
                    {option.label} {(filters.datePreset || 'all') === option.value && <Check size={16} />}
                  </button>
                ))}
              </div>, document.body
            )}
          </div>

          {/* Category Dropdown */}
          <div className="relative shrink-0" ref={categoryRef}>
            <button ref={categoryButtonRef} onClick={() => setIsCategoryOpen(!isCategoryOpen)} className={cn("px-4 py-2 text-xs font-bold rounded-full border transition-all flex items-center gap-2 whitespace-nowrap", isCategoryOpen || filters.category ? "bg-primary text-surface border-primary" : "bg-surface text-text-primary border-surface-dim hover:border-surface-dimmer")}>
              {currentCategoryLabel}
              <ChevronDown size={14} className={cn("transition-transform duration-200 opacity-50", isCategoryOpen && "rotate-180")} />
            </button>
            {isCategoryOpen && createPortal(
              <div id="category-dropdown-portal" style={categoryDropdownStyle} className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden">
                {CATEGORIES.map((cat) => {
                  const isActive = (cat === 'All' && !filters.category) || (filters.category === cat.toUpperCase());
                  return (
                    <button key={cat} onClick={() => { onCategoryChange(cat); onSubCategoryChange(''); setIsCategoryOpen(false); }} className={cn("w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between", isActive ? "text-primary bg-primary/5 font-bold" : "text-text-secondary hover:bg-gray-50")}>
                      {cat} {isActive && <Check size={16} />}
                    </button>
                  );
                })}
              </div>, document.body
            )}
          </div>

          <div className="flex-1 min-w-[20px]" />

          {/* Filter Drawer Trigger */}
          <button onClick={() => setIsDrawerOpen(true)} className="px-4 py-2 text-xs font-bold rounded-full border bg-surface text-text-primary border-surface-dim hover:border-surface-dimmer flex items-center gap-2 shrink-0 whitespace-nowrap">
            <Settings2 size={14} className="text-text-secondary" /> 
            Filters
            {activeAdvancedFilterCount > 0 && <span className="bg-primary text-white w-4 h-4 rounded-full flex items-center justify-center text-[10px]">{activeAdvancedFilterCount}</span>}
          </button>
        </div>

        {/* SECONDARY ROW: Discovery Chips */}
        <div className="flex items-center gap-2 p-2.5 lg:px-6 overflow-x-auto custom-scrollbar bg-canvas/30">
          <button onClick={() => onFilterToggle('isUrgent')} className={cn("px-3 py-1.5 text-xs font-bold rounded-full border transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap", filters.isUrgent ? "bg-reliability-amber text-white border-reliability-amber shadow-elevation-1" : "bg-surface text-text-primary border-surface-dim hover:bg-surface-dim")}>
            <Flame size={14} className={filters.isUrgent ? "text-white" : "text-reliability-amber"} /> Need Players Now
          </button>
          <button onClick={() => onFilterToggle('startingSoon')} className={cn("px-3 py-1.5 text-xs font-bold rounded-full border transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap", filters.startingSoon ? "bg-primary text-white border-primary shadow-elevation-1" : "bg-surface text-text-primary border-surface-dim hover:bg-surface-dim")}>
            <Clock size={14} className={filters.startingSoon ? "text-white" : "text-primary"} /> Starting Soon
          </button>
          <button onClick={() => onSortChange(filters.sortBy === 'affinity' ? '' : 'affinity')} className={cn("px-3 py-1.5 text-xs font-bold rounded-full border transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap", filters.sortBy === 'affinity' ? "bg-trust-green text-white border-trust-green shadow-elevation-1" : "bg-surface text-text-primary border-surface-dim hover:bg-surface-dim")}>
            <Star size={14} className={filters.sortBy === 'affinity' ? "text-white" : "text-trust-green"} /> Recommended
          </button>
          <button onClick={() => onSortChange(filters.sortBy === 'popular' ? '' : 'popular')} className={cn("px-3 py-1.5 text-xs font-bold rounded-full border transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap", filters.sortBy === 'popular' ? "bg-indigo-500 text-white border-indigo-500 shadow-elevation-1" : "bg-surface text-text-primary border-surface-dim hover:bg-surface-dim")}>
            <TrendingUp size={14} className={filters.sortBy === 'popular' ? "text-white" : "text-indigo-500"} /> Trending
          </button>
        </div>
      </div>

      {/* FILTER DRAWER / MODAL */}
      {isDrawerOpen && createPortal(
        <div className="fixed inset-0 z-[10000] flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsDrawerOpen(false)} />
          <div className="relative w-full max-w-sm h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black tracking-tight text-gray-900">Filters</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Distance Options */}
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Distance</h3>
                <div className="flex flex-wrap gap-2">
                  {RADIUS_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => onDistanceChange(opt.value)} className={cn("px-4 py-2 rounded-xl text-sm font-bold border transition-colors", filters.distance === opt.value ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300")}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sorting Options */}
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Sorting</h3>
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Newest', action: () => { onSortChange('newest'); if(filters.startingSoon) onFilterToggle('startingSoon'); } },
                    { label: 'Popular', action: () => { onSortChange('popular'); if(filters.startingSoon) onFilterToggle('startingSoon'); } },
                    { label: 'Starting Soon', action: () => { if (!filters.startingSoon) onFilterToggle('startingSoon'); onSortChange(''); } }
                  ].map(opt => {
                    const isActive = opt.label === 'Starting Soon' ? filters.startingSoon : filters.sortBy === opt.label.toLowerCase();
                    return (
                      <button key={opt.label} onClick={opt.action} className={cn("px-4 py-3 rounded-xl text-sm font-bold border transition-colors flex items-center justify-between", isActive ? "bg-primary/5 text-primary border-primary/30" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50")}>
                        {opt.label}
                        {isActive && <Check size={18} className="text-primary" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Experience */}
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Experience</h3>
                <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                  <span className="text-sm font-bold text-gray-700">Beginner Friendly</span>
                  <div className={cn("w-10 h-6 rounded-full transition-colors flex items-center px-1", filters.beginnerFriendly ? "bg-reliability-green" : "bg-gray-200")}>
                    <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", filters.beginnerFriendly ? "translate-x-4" : "translate-x-0")} />
                  </div>
                  <input type="checkbox" className="hidden" checked={!!filters.beginnerFriendly} onChange={() => onFilterToggle('beginnerFriendly')} />
                </label>
              </div>

              {/* Host Quality */}
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Host Quality</h3>
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                    <span className="text-sm font-bold text-gray-700">Verified Host</span>
                    <div className={cn("w-10 h-6 rounded-full transition-colors flex items-center px-1", filters.verifiedHost ? "bg-trust-blue" : "bg-gray-200")}>
                      <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", filters.verifiedHost ? "translate-x-4" : "translate-x-0")} />
                    </div>
                    <input type="checkbox" className="hidden" checked={!!filters.verifiedHost} onChange={() => onFilterToggle('verifiedHost')} />
                  </label>
                  
                  <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                    <span className="text-sm font-bold text-gray-700">High Trust Level</span>
                    <div className={cn("w-10 h-6 rounded-full transition-colors flex items-center px-1", filters.highTrust ? "bg-trust-green" : "bg-gray-200")}>
                      <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", filters.highTrust ? "translate-x-4" : "translate-x-0")} />
                    </div>
                    <input type="checkbox" className="hidden" checked={!!filters.highTrust} onChange={() => onFilterToggle('highTrust')} />
                  </label>
                </div>
              </div>
              
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <button onClick={() => setIsDrawerOpen(false)} className="w-full bg-primary text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-sm hover:opacity-90 transition-opacity shadow-elevation-2">
                Show Results
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
