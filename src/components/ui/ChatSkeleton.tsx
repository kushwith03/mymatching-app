import { Skeleton } from './Skeleton';

export default function ChatSkeleton() {
  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto flex flex-col justify-end w-full">
      {/* Received Message Skeleton */}
      <div className="flex gap-3 max-w-[80%] items-end">
        <Skeleton className="w-8 h-8 rounded-full shrink-0" />
        <div className="space-y-1">
          <Skeleton className="h-10 w-48 rounded-2xl rounded-bl-sm" />
          <Skeleton className="h-2 w-16" />
        </div>
      </div>

      {/* Received Message Skeleton (Longer) */}
      <div className="flex gap-3 max-w-[80%] items-end">
        <Skeleton className="w-8 h-8 rounded-full shrink-0" />
        <div className="space-y-1">
          <Skeleton className="h-16 w-64 rounded-2xl rounded-bl-sm" />
          <Skeleton className="h-2 w-16" />
        </div>
      </div>

      {/* Sent Message Skeleton */}
      <div className="flex gap-3 max-w-[80%] ml-auto flex-row-reverse items-end">
        <div className="space-y-1 flex flex-col items-end">
          <Skeleton className="h-10 w-40 rounded-2xl rounded-br-sm" />
          <Skeleton className="h-2 w-16" />
        </div>
      </div>

      {/* Received Message Skeleton */}
      <div className="flex gap-3 max-w-[80%] items-end">
        <Skeleton className="w-8 h-8 rounded-full shrink-0" />
        <div className="space-y-1">
          <Skeleton className="h-10 w-32 rounded-2xl rounded-bl-sm" />
          <Skeleton className="h-2 w-16" />
        </div>
      </div>

      {/* Sent Message Skeleton (Typing indicator feel) */}
      <div className="flex gap-3 max-w-[80%] ml-auto flex-row-reverse items-end opacity-50">
        <div className="space-y-1 flex flex-col items-end">
          <Skeleton className="h-10 w-24 rounded-2xl rounded-br-sm" />
        </div>
      </div>
    </div>
  );
}
