import { Skeleton } from '@/components/ui/Skeleton';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import MapSkeleton from '@/components/ui/MapSkeleton';

export default function ActivityDetailSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas animate-in fade-in duration-300">
      {/* SubHeader Skeleton */}
      <div className="bg-surface border-b border-surface-dim sticky top-0 z-[100]">
        <div className="px-4 lg:px-8 py-3 flex items-center justify-between max-w-[1440px] mx-auto">
          <div className="flex items-center gap-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <ChevronLeft size={20} className="text-gray-300" />
            </div>
            <div className="hidden lg:flex gap-4">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-6 w-20 rounded-md" />
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto flex flex-col lg:grid lg:grid-cols-12 gap-8 p-4 lg:p-8 pb-32 lg:pb-8">
        <div className="order-1 lg:col-span-8 space-y-8">
          <div className="space-y-12">
            
            {/* Header Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-4 w-20 rounded-sm mb-4" />
              <Skeleton className="h-12 w-3/4 max-w-2xl rounded-md" />
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pt-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-48" />
              </div>
            </div>

            {/* Trust Signals Skeleton */}
            <div className="border-t border-surface-dim pt-8 space-y-6">
              <Skeleton className="h-3 w-32 rounded-sm" />
              
              {/* Host Card */}
              <div className="bg-white border border-gray-200 rounded-[24px] p-6 flex items-center gap-6 shadow-sm">
                <Skeleton className="w-16 h-16 rounded-full shrink-0" />
                <div className="space-y-2 w-full">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>

              {/* Attendees Grid */}
              <div className="pt-4">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <Skeleton className="w-14 h-14 rounded-full" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Logistics & Plan Skeleton */}
            <div className="border-t border-surface-dim pt-8 space-y-6">
              <Skeleton className="h-3 w-32 rounded-sm" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>

          </div>
        </div>

        <div className="order-2 lg:col-span-4 lg:block">
          <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
            
            {/* Join Widget Skeleton */}
            <div className="bg-white border border-gray-200 p-6 lg:p-8 rounded-[32px] space-y-6 shadow-sm">
              <div className="flex justify-between items-start">
                 <Skeleton className="h-6 w-16" />
                 <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-12 w-full rounded-xl" />
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-5 h-5 rounded-md" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="w-5 h-5 rounded-md" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            </div>

            {/* Map Placeholder Skeleton */}
            <div className="bg-surface border border-surface-dim rounded-[24px] lg:rounded-[32px] overflow-hidden h-56 lg:h-64 relative flex items-center justify-center">
               <MapSkeleton />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
