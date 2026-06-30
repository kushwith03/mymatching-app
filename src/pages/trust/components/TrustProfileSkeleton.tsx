import { Skeleton } from "@/components/ui/Skeleton";
import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function TrustProfileSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas overflow-y-auto custom-scrollbar">
      <div className="max-w-[1000px] mx-auto p-4 lg:p-12 space-y-6 lg:space-y-10 pb-24 lg:pb-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-text-secondary opacity-50 px-2"
        >
          <ChevronLeft size={18} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">
            Explore
          </span>
        </Link>

        {/* Profile Header Skeleton */}
        <div className="bg-surface border border-surface-dim p-8 lg:p-12 rounded-[32px] lg:rounded-[40px] flex flex-col md:flex-row items-center md:items-start gap-8 lg:gap-10 shadow-elevation-1">
          <Skeleton className="w-32 h-32 lg:w-40 lg:h-40 rounded-full shrink-0 border-4 border-surface shadow-sm" />

          <div className="flex-1 space-y-6 text-center md:text-left w-full">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64 mx-auto md:mx-0 rounded-md" />
              <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 justify-center md:justify-start pt-2">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>

            <div className="max-w-xl space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6 mx-auto md:mx-0" />
            </div>
          </div>
        </div>

        {/* Banner Skeleton */}
        <Skeleton className="h-24 bg-surface rounded-3xl" />

        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
          <div className="order-1 lg:col-span-7 space-y-6 lg:space-y-8">
            {/* Trust Portfolio Skeleton */}
            <div className="bg-surface border border-surface-dim rounded-[32px] p-8">
              <Skeleton className="h-6 w-48 mb-6" />
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                    <div className="space-y-2 w-full">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Stats Skeleton */}
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-surface border border-surface-dim rounded-[24px] p-6 space-y-3"
                >
                  <Skeleton className="h-8 w-12 rounded-md" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </div>

          {/* Score Card Skeleton */}
          <div className="order-2 lg:col-span-5">
            <div className="bg-surface border border-surface-dim rounded-[32px] p-8 flex flex-col items-center space-y-6">
              <Skeleton className="w-48 h-48 rounded-full" />
              <Skeleton className="h-8 w-32 rounded-md" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
