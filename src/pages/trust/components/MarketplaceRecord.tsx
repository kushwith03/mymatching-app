import { History, CheckCircle2 } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MarketplaceRecordProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  outcomes: any[];
}

export default function MarketplaceRecord({
  outcomes,
}: MarketplaceRecordProps) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl overflow-hidden shadow-soft">
      <div className="p-6 lg:p-8 border-b border-[#E5E7EB] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <History className="text-[#064E3B]" size={18} />
          <h2 className="text-base lg:text-lg font-semibold text-gray-900">
            Marketplace Record
          </h2>
        </div>
      </div>
      <div className="divide-y divide-[#F3F4F6]">
        {outcomes.map((outcome: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
          <div
            key={outcome.id}
            className="p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors group"
          >
            <div className="flex items-center gap-4 lg:gap-6">
              <div
                className={cn(
                  "w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 shrink-0",
                  outcome.outcome === "ATTENDED"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-gray-50 text-gray-400",
                )}
              >
                <CheckCircle2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors truncate uppercase">
                  {outcome.activity_title}
                </p>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">
                  {new Date(outcome.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-6 lg:gap-10 border-t sm:border-none pt-4 sm:pt-0">
              <div className="text-left sm:text-right">
                <p
                  className={cn(
                    "text-[9px] font-black uppercase tracking-widest",
                    outcome.outcome === "ATTENDED"
                      ? "text-emerald-600"
                      : "text-gray-400",
                  )}
                >
                  {outcome.outcome.replace("_", " ")}
                </p>
                <p className="text-[11px] font-bold text-gray-900 mt-0.5">
                  Confirmed
                </p>
              </div>
              <div className="px-3 py-1.5 bg-gray-50 rounded-lg lg:rounded-xl border border-gray-100 flex items-center gap-2 shadow-inner">
                <span className="text-[10px] lg:text-[11px] font-bold text-[#064E3B]">
                  +{outcome.points || 10}
                </span>
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">
                  Points
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}