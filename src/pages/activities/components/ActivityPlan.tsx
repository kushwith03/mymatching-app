import { Info } from "lucide-react";

interface ActivityPlanProps {
  description?: string;
}

export default function ActivityPlan({ description }: ActivityPlanProps) {
  return (
    <div className="space-y-3 lg:space-y-4">
      <div className="flex items-center gap-2 text-gray-400">
        <Info size={16} />
        <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          The Plan
        </h2>
      </div>
      <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
        <div className="prose prose-sm max-w-none text-gray-600 font-medium leading-relaxed whitespace-pre-wrap text-sm">
          {description || "No description provided for this intent."}
        </div>
      </div>
    </div>
  );
}
