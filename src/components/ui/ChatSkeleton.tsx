import { Skeleton } from './Skeleton';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ChatSkeleton() {
  return (
    <div className="flex-1 p-4 space-y-4 overflow-y-auto flex flex-col justify-end w-full animate-in fade-in duration-300">
      {/* Received Message Skeleton */}
      <div className="flex w-full justify-start">
        <div className="flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative items-start">
          <div className="flex items-center gap-1.5 ml-1">
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="relative px-3.5 py-3 shadow-sm bg-white rounded-2xl rounded-tl-sm border border-gray-100 min-w-[120px]">
             <Skeleton className="h-4 w-48 mb-2" />
             <Skeleton className="h-4 w-32" />
             <div className="flex justify-end mt-1">
               <Skeleton className="h-2 w-12" />
             </div>
          </div>
        </div>
      </div>

      {/* Received Message with Quoted Reply Skeleton */}
      <div className="flex w-full justify-start">
        <div className="flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative items-start">
          <div className="flex items-center gap-1.5 ml-1">
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="relative px-3.5 py-3 shadow-sm bg-white rounded-2xl rounded-tl-sm border border-gray-100 min-w-[200px]">
             <div className="mb-2 p-2 rounded-lg bg-black/5 border-l-4 border-l-gray-300 flex flex-col gap-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-full" />
             </div>
             <Skeleton className="h-4 w-3/4" />
             <div className="flex justify-end mt-1">
               <Skeleton className="h-2 w-12" />
             </div>
          </div>
        </div>
      </div>

      {/* Sent Message Skeleton */}
      <div className="flex w-full justify-end">
        <div className="flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative items-end">
          <div className="relative px-3.5 py-3 shadow-sm bg-[#d9fdd3] rounded-2xl rounded-tr-sm min-w-[160px]">
             <Skeleton className="h-4 w-32 mb-2" />
             <Skeleton className="h-4 w-24" />
             <div className="flex justify-end mt-1">
               <Skeleton className="h-2 w-12" />
             </div>
          </div>
        </div>
      </div>

      {/* Sent Message Skeleton Short */}
      <div className="flex w-full justify-end">
        <div className="flex max-w-[85%] sm:max-w-[75%] flex-col gap-1 relative items-end">
          <div className="relative px-3.5 py-3 shadow-sm bg-[#d9fdd3] rounded-2xl rounded-tr-sm min-w-[100px]">
             <Skeleton className="h-4 w-16" />
             <div className="flex justify-end mt-1">
               <Skeleton className="h-2 w-12" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
