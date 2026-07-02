import { Skeleton } from "@/components/ui/Skeleton";

export default function GroupDetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 w-full animate-in fade-in duration-300">
      {/* Back Button Skeleton */}
      <div className="mb-6">
        <Skeleton className="h-5 w-32" />
      </div>

      {/* Profile Header Skeleton */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <Skeleton className="w-24 h-24 rounded-2xl shrink-0" />

          <div className="flex-1 space-y-3 w-full">
            <div className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-8 w-64 md:w-80" />
              <Skeleton className="h-6 w-24 rounded-lg" />
            </div>

            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-3/4 max-w-xl" />

            <div className="flex items-center gap-4 pt-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="flex border-b border-gray-200 mb-8 gap-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32 hidden md:block" />
      </div>

      {/* Tab Content Skeleton (Activities List) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 shadow-sm"
          >
            <Skeleton className="h-6 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-20 rounded-md" />
              <Skeleton className="h-5 w-20 rounded-md" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="pt-4 flex justify-between items-center border-t border-gray-100">
              <div className="flex -space-x-2">
                <Skeleton className="w-8 h-8 rounded-full border-2 border-white" />
                <Skeleton className="w-8 h-8 rounded-full border-2 border-white" />
                <Skeleton className="w-8 h-8 rounded-full border-2 border-white" />
              </div>
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
