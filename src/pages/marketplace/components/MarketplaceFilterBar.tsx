
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FilterBarProps {
  filters: { category: string; isUrgent?: boolean };
  onUrgentToggle: () => void;
  onCategoryChange: (category: string) => void;
}

export default function MarketplaceFilterBar({ filters, onUrgentToggle, onCategoryChange }: FilterBarProps) {
  return (
    <div className="w-full bg-surface border-b border-surface-dim shrink-0 z-[105] shadow-elevation-1 sticky top-0">
      <div className="flex items-center gap-2 p-4 lg:px-6 overflow-x-auto custom-scrollbar">
        <button 
          onClick={onUrgentToggle}
          className={cn(
            "px-4 py-2 text-xs font-bold rounded-full border transition-all uppercase tracking-widest shrink-0 flex items-center gap-2",
            filters.isUrgent
              ? "bg-reliability-amber text-surface border-reliability-amber shadow-elevation-2"
              : "bg-surface text-reliability-amber border-surface-dim hover:border-reliability-amber/50"
          )}
        >
          <div className={cn("w-2 h-2 rounded-full", filters.isUrgent ? "bg-surface animate-ping" : "bg-reliability-amber animate-pulse")} />
          Need Players Now
        </button>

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
