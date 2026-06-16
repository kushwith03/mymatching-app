
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FilterState {
  category: string;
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
}

const INTENT_FILTERS = [
  { key: 'isUrgent', label: 'Need Players Now', color: 'reliability-amber' },
  { key: 'startingSoon', label: 'Starting Soon', color: 'primary' },
  { key: 'newActivities', label: 'New', color: 'primary' },
  { key: 'beginnerFriendly', label: 'Beginner Friendly', color: 'reliability-green' },
  { key: 'verifiedHost', label: 'Verified Host', color: 'trust-blue' },
  { key: 'highTrust', label: 'High Trust', color: 'trust-green' },
] as const;

export default function MarketplaceFilterBar({ filters, onFilterToggle, onCategoryChange }: FilterBarProps) {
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
