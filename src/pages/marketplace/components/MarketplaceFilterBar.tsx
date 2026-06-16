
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
  filters: FilterState;
  onFilterToggle: (key: keyof FilterState) => void;
  onCategoryChange: (category: string) => void;
  onDistanceChange: (distance: number) => void;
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
  { label: 'Everywhere', value: 500000 },
];

export default function MarketplaceFilterBar({ filters, onFilterToggle, onCategoryChange, onDistanceChange }: FilterBarProps) {
  const [isRadiusOpen, setIsRadiusOpen] = useState(false);
  const radiusRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState({});

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (radiusRef.current && !radiusRef.current.contains(event.target as Node)) {
        setIsRadiusOpen(false);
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

  const currentRadiusLabel = RADIUS_OPTIONS.find(opt => opt.value === filters.distance)?.label || 'Radius';
  return (
    <div className="w-full bg-surface border-b border-surface-dim shrink-0 z-[105] shadow-elevation-1 sticky top-0">
      <div className="flex items-center gap-2 p-4 lg:px-6 overflow-x-auto custom-scrollbar">
        {INTENT_FILTERS.map(filter => {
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
        })}

        <div className="w-px h-6 bg-surface-dim mx-2 shrink-0" />

        {/* Radius Dropdown */}
        <div className="relative shrink-0" ref={radiusRef}>
          <button 
            ref={buttonRef}
            onClick={() => setIsRadiusOpen(!isRadiusOpen)}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest flex items-center gap-2",
              isRadiusOpen || filters.distance < 500000
                ? "bg-primary/5 text-primary border-primary/30"
                : "bg-surface text-text-secondary border-surface-dim hover:border-primary/50"
            )}
          >
            <MapPin size={14} className={isRadiusOpen || filters.distance < 500000 ? "text-primary" : "opacity-70"} />
            {currentRadiusLabel}
            <ChevronDown size={14} className={cn("transition-transform duration-200", isRadiusOpen && "rotate-180")} />
          </button>
          
          {isRadiusOpen && createPortal(
            <div 
              style={dropdownStyle}
              className="fixed w-48 bg-surface border border-surface-dim rounded-xl shadow-elevation-3 py-2 z-[110] animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="px-3 pb-2 mb-2 border-b border-surface-dim">
                <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Search Distance</span>
              </div>
              {RADIUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onDistanceChange(option.value);
                    setIsRadiusOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-canvas transition-colors",
                    filters.distance === option.value ? "text-primary bg-primary/5" : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>,
            document.body
          )}
        </div>

        <div className="w-px h-6 bg-surface-dim mx-2 shrink-0" />

        {['All', 'Trekking', 'Sports', 'Study Groups', 'Indoor'].map(cat => {
          const isActive = (cat === 'All' && filters.category === '') || (filters.category === cat.toUpperCase());
          return (
            <button 
              key={cat} 
              onClick={() => onCategoryChange(cat)}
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
