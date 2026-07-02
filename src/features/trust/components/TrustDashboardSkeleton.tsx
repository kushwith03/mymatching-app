import { Skeleton } from "@/components/ui/Skeleton";

export default function TrustDashboardSkeleton() {
  return (
    <div className="w-full min-h-full bg-[#F9FAFB] p-4 lg:p-10 animate-in fade-in duration-300">
      {/* 1. Page Header Skeleton */}
      <div className="mb-6 lg:mb-10">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="space-y-6 lg:space-y-8 max-w-[1400px] mx-auto">
        {/* Top Grid: Primary Trust Card & Verification Center */}
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          {/* 2. Primary Trust Card Skeleton */}
          <div className="col-span-12 lg:col-span-5 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl p-8 lg:p-10 flex flex-col items-center justify-center shadow-soft-xl">
            <div className="space-y-6 flex flex-col items-center w-full">
              <Skeleton className="w-40 h-40 lg:w-48 lg:h-48 rounded-full" />
              <div className="space-y-2 w-full flex flex-col items-center">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-3/4 max-w-xs" />
                <Skeleton className="h-4 w-1/2 max-w-xs" />
              </div>
            </div>
          </div>

          {/* 3. Verification Center Skeleton */}
          <div className="col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-5 lg:p-6 flex flex-row items-center sm:flex-col sm:items-start justify-between shadow-soft gap-4 sm:gap-0"
              >
                <div className="flex flex-row items-center sm:flex-col sm:items-start gap-4 sm:gap-0 w-full justify-between sm:justify-start">
                  <div className="flex items-center justify-between w-auto sm:w-full sm:mb-4 shrink-0">
                    <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                    <Skeleton className="hidden sm:block w-5 h-5 rounded-full" />
                  </div>
                  <div className="flex-1 sm:flex-none space-y-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-20 mt-1" />
                  </div>
                  <Skeleton className="block sm:hidden w-5 h-5 rounded-full shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Activity Reliability Stats Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 lg:p-8 flex items-start gap-4 lg:gap-6 shadow-soft"
            >
              <Skeleton className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-2 w-32" />
              </div>
            </div>
          ))}
        </div>

        {/* 5. Marketplace Record Skeleton */}
        <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl overflow-hidden shadow-soft">
          <div className="p-6 lg:p-8 border-b border-[#E5E7EB]">
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 lg:gap-6">
                  <Skeleton className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl shrink-0" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-16 mt-1" />
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6 lg:gap-10 border-t sm:border-none pt-4 sm:pt-0">
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="w-20 h-8 rounded-lg lg:rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
