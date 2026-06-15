import { Skeleton } from '@/components/ui/Skeleton';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActivityDetailSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas">
      {/* SubHeader Skeleton */}
      <div className="bg-surface border-b border-surface-dim sticky top-0 z-[100]">
        <div className="px-4 lg:px-12 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="w-10 h-10 rounded-full hover:bg-canvas flex items-center justify-center transition-colors -ml-2 text-text-secondary">
              <ChevronLeft size={20} />
            </Link>
            <div className="hidden lg:flex gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 p-4 lg:p-12">
        <div className="order-1 lg:col-span-8 space-y-8 lg:space-y-12">
          <div className="space-y-8 lg:space-y-12">
            
            {/* Header Skeleton */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-16 rounded-sm" />
              </div>
              <Skeleton className="h-10 w-3/4 rounded-md" />
              <div className="flex flex-wrap gap-4 pt-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>

            {/* Plan/Description Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-32 rounded-sm" />
              <div className="bg-surface border border-surface-dim p-8 rounded-[32px] space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>

            {/* Host Card Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-24 rounded-sm" />
              <div className="bg-surface border border-surface-dim p-6 lg:p-8 rounded-[32px] flex items-center gap-6">
                <Skeleton className="w-16 h-16 lg:w-20 lg:h-20 rounded-full shrink-0" />
                <div className="space-y-2 w-full">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </div>

            {/* Attendees Grid Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-32 rounded-sm" />
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-surface border border-surface-dim p-4 rounded-2xl flex flex-col items-center gap-3">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        <div className="order-2 lg:col-span-4 lg:block">
          <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
            
            {/* Join Widget Skeleton */}
            <div className="bg-surface border border-surface-dim p-6 lg:p-8 rounded-[32px] space-y-6">
              <Skeleton className="h-12 w-full rounded-xl" />
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <Skeleton className="h-4 w-full" />
              </div>
            </div>

            {/* Map Placeholder Skeleton */}
            <div className="bg-surface border border-surface-dim rounded-[24px] lg:rounded-[32px] overflow-hidden h-56 lg:h-64 relative flex items-center justify-center">
               <Skeleton className="absolute inset-0 w-full h-full rounded-none" />
               <div className="relative z-10 flex flex-col items-center gap-2">
                 <div className="w-8 h-8 rounded-full bg-surface-dim/80 flex items-center justify-center animate-pulse">
                   <div className="w-3 h-3 rounded-full bg-primary/40" />
                 </div>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary opacity-70">Loading Map</span>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
