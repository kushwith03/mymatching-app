import { Star } from "lucide-react";

export default function ProfilePerformanceStats() {
  return (
    <div className="bg-surface border border-surface-dim rounded-2xl lg:rounded-[32px] p-1 shadow-elevation-1 grid grid-cols-2 overflow-hidden">
      <div className="p-4 lg:p-8 border-r border-surface-dim text-center space-y-2">
        <p className="text-[9px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
          As a Host
        </p>
        <div className="flex items-center justify-center gap-1.5 text-text-primary font-bold">
          <Star
            size={16}
            className="lg:size-4.5 text-amber-400 fill-amber-400"
          />
          <span className="text-lg lg:text-xl">4.9</span>
        </div>
        <p className="text-[8px] lg:text-[10px] font-bold text-text-secondary opacity-60 uppercase">
          12 Reviews
        </p>
      </div>
      <div className="p-4 lg:p-8 text-center space-y-2">
        <p className="text-[9px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
          As a Guest
        </p>
        <div className="flex items-center justify-center gap-1.5 text-text-primary font-bold">
          <Star
            size={16}
            className="lg:size-4.5 text-amber-400 fill-amber-400"
          />
          <span className="text-lg lg:text-xl">5.0</span>
        </div>
        <p className="text-[8px] lg:text-[10px] font-bold text-text-secondary opacity-60 uppercase">
          24 Reviews
        </p>
      </div>
    </div>
  );
}
