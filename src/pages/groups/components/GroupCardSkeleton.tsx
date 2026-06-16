import { Skeleton } from '@/components/ui/Skeleton';

export default function GroupCardSkeleton() {
  return (
    <div className="bg-white border border-gray-200/50 rounded-2xl p-6 shadow-sm flex flex-col relative overflow-hidden animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-4">
        <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>

      <div className="space-y-2 mb-6 flex-1">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      <div className="flex gap-2">
        <Skeleton className="flex-1 h-[34px] rounded-xl" />
        <Skeleton className="flex-1 h-[34px] rounded-xl" />
      </div>
    </div>
  );
}
