import { Star } from 'lucide-react';

export default function ProfilePerformanceStats() {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-1 shadow-soft grid grid-cols-2 overflow-hidden">
      <div className="p-6 lg:p-8 border-r border-gray-50 text-center space-y-2">
        <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">As a Host</p>
        <div className="flex items-center justify-center gap-1.5 text-gray-900 font-bold">
          <Star size={16} className="lg:size-4.5 text-amber-400 fill-amber-400" />
          <span className="text-lg lg:text-xl">4.9</span>
        </div>
        <p className="text-[8px] lg:text-[10px] font-bold text-gray-400 uppercase">12 Reviews</p>
      </div>
      <div className="p-6 lg:p-8 text-center space-y-2">
        <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">As a Guest</p>
        <div className="flex items-center justify-center gap-1.5 text-gray-900 font-bold">
          <Star size={16} className="lg:size-4.5 text-amber-400 fill-amber-400" />
          <span className="text-lg lg:text-xl">5.0</span>
        </div>
        <p className="text-[8px] lg:text-[10px] font-bold text-gray-400 uppercase">24 Reviews</p>
      </div>
    </div>
  );
}
