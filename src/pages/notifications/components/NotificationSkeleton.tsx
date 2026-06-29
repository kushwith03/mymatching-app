import { Skeleton } from "@/components/ui/Skeleton";

export default function NotificationSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas">
      <header className="px-12 py-8 bg-surface border-b border-surface-dim flex items-center justify-between shadow-elevation-1">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 rounded-md" />
          <Skeleton className="h-3 w-64 rounded-sm" />
        </div>
      </header>

      <div className="p-12 max-w-4xl">
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="p-6 rounded-xl border border-surface-dim bg-surface flex items-start gap-6 shadow-elevation-1"
            >
              <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
              <div className="space-y-3 w-full pt-1">
                <Skeleton className="h-4 w-3/4 rounded-sm" />
                <Skeleton className="h-3 w-full rounded-sm" />
                <Skeleton className="h-2 w-24 rounded-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
