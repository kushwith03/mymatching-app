import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ActivityCardSkeleton() {
  return (
    <Card className="overflow-hidden border-surface-dim shadow-elevation-1">
      {/* Visual Hook: 16:9 Image Placeholder */}
      <div className="relative aspect-video w-full bg-surface-dim/30">
        <Skeleton className="w-full h-full rounded-none" />

        {/* Top-Left: Trust Badge Placeholder */}
        <div className="absolute top-3 left-3">
          <Skeleton className="h-6 w-28 rounded-md bg-surface/50" />
        </div>

        {/* Top-Right: Host Rating Placeholder */}
        <div className="absolute top-3 right-3">
          <Skeleton className="h-6 w-16 rounded-md bg-surface/50" />
        </div>
      </div>

      <CardContent className="p-5 space-y-4 pt-5 bg-surface">
        {/* Title Placeholder */}
        <Skeleton className="h-7 w-3/4" />

        {/* Meta details placeholders (date, time, location) */}
        <div className="flex gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>

        {/* Spots left placeholder */}
        <div className="pt-1">
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>

        {/* Bottom Section: Attendees and Host */}
        <div className="pt-4 border-t border-surface-dim flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="w-8 h-8 rounded-full border-2 border-surface"
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="w-7 h-7 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
