import { ShieldCheck } from "lucide-react";

interface ActivityHostCardProps {
  hostDisplayName?: string;
  hostReliabilityScore?: number;
}

export default function ActivityHostCard({
  hostDisplayName,
  hostReliabilityScore,
}: ActivityHostCardProps) {
  return (
    <div className="space-y-3 lg:space-y-4">
      <div className="flex items-center gap-2 text-gray-400">
        <ShieldCheck size={16} />
        <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Meet Your Host
        </h2>
      </div>
      <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 flex flex-col md:flex-row gap-8 lg:gap-10 shadow-soft relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-[#064E3B]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <div className="relative z-10 flex flex-col items-center text-center space-y-3 shrink-0">
          <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-[#064E3B] flex items-center justify-center text-white text-2xl lg:text-3xl font-bold border-4 border-white shadow-xl">
            {hostDisplayName?.slice(0, 1) || "H"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <p className="text-base lg:text-lg font-bold text-gray-900 uppercase tracking-tight">
                {hostDisplayName}
              </p>
              <ShieldCheck size={14} className="text-[#064E3B]" />
            </div>
            <p className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-widest bg-[#064E3B]/5 px-2 py-0.5 rounded-full inline-block border border-[#064E3B]/10">
              Verified Host
            </p>
          </div>
        </div>

        <div className="relative z-10 flex-1 space-y-6 lg:space-y-8">
          <div className="grid grid-cols-3 gap-4 lg:gap-6 border-b lg:border-none pb-4 lg:pb-0">
            <div className="space-y-1 text-center lg:text-left">
              <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Reputation
              </p>
              <p className="text-base lg:text-xl font-bold text-gray-900">
                {hostReliabilityScore || "4.9"}{" "}
                <span className="text-[10px] text-gray-400 ml-0.5">★</span>
              </p>
            </div>
            <div className="space-y-1 text-center lg:text-left border-x lg:border-none px-2">
              <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Hosted
              </p>
              <p className="text-base lg:text-xl font-bold text-gray-900">
                12+
              </p>
            </div>
            <div className="space-y-1 text-center lg:text-left">
              <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Since
              </p>
              <p className="text-base lg:text-xl font-bold text-gray-900">
                2023
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
              About Host
            </p>
            <p className="text-xs lg:text-sm text-gray-600 font-medium leading-relaxed">
              Active member of the community focusing on sports and outdoor
              activities. I value punctuality and clear communication.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
