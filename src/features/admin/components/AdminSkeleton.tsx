import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminSkeleton() {
  return (
    <div className="w-full h-full bg-canvas p-4 lg:p-8 animate-in fade-in duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Skeleton */}
        <header className="flex items-center justify-between pb-6 border-b border-surface-dim">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="w-6 h-6 rounded-md" />
              <Skeleton className="h-8 w-64" />
            </div>
            <Skeleton className="h-3 w-32" />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Key Metrics Skeleton */}
          <div className="bg-surface border border-surface-dim p-6 rounded-2xl shadow-elevation-1 space-y-4">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-12 w-20" />
          </div>

          <div className="bg-surface border border-surface-dim p-6 rounded-2xl shadow-elevation-1 space-y-6 lg:col-span-2">
            <Skeleton className="h-3 w-48" />
            <div className="flex flex-wrap gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-canvas px-4 py-3 rounded-xl border border-surface-dim w-32"
                >
                  <Skeleton className="h-6 w-8" />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Signals List Skeleton */}
        <div className="bg-surface border border-surface-dim rounded-2xl shadow-elevation-1 overflow-hidden">
          <div className="p-6 border-b border-surface-dim bg-canvas/50">
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="divide-y divide-surface-dim">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-2 w-24" />
                </div>
                <div className="text-right space-y-2 flex flex-col items-end">
                  <Skeleton className="h-5 w-32 rounded" />
                  <Skeleton className="h-2 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
