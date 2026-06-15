import { Skeleton } from '@/components/ui/Skeleton';
import { Map as MapIcon } from 'lucide-react';

export default function MapSkeleton() {
  return (
    <div className="absolute inset-0 z-0 bg-surface-dim/30 flex items-center justify-center overflow-hidden">
      <Skeleton className="absolute inset-0 w-full h-full rounded-none" />
      
      {/* Branded loading indicator over the skeleton */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-surface-dim/80 flex items-center justify-center animate-pulse border border-surface shadow-sm">
          <MapIcon size={20} className="text-primary/40" />
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary opacity-60">
          Loading Map
        </span>
      </div>
    </div>
  );
}
