import { ShieldCheck, Star } from "lucide-react";

interface ActivityRequirementsSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}

export default function ActivityRequirementsSection({
  formData,
  setFormData,
}: ActivityRequirementsSectionProps) {
  return (
    <div className="pt-6 border-t border-[#E5E7EB] space-y-6">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <ShieldCheck size={20} />
        <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">
          Join Requirements
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Required Identity Tier (Optional)
          </label>
          <select
            value={formData.require_identity_tier}
            onChange={(e) =>
              setFormData({
                ...formData,
                require_identity_tier: parseInt(e.target.value),
              })
            }
            className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all bg-white font-bold"
          >
            <option value="0">Any Member</option>
            <option value="1">Mobile Verified</option>
            <option value="2">Gov ID Verified</option>
          </select>
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">
            Min verification level to request access.
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Min Reliability Score (Optional)
          </label>
          <div className="relative">
            <Star
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"
              size={18}
            />
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={
                formData.min_reliability_score === 0
                  ? ""
                  : formData.min_reliability_score
              }
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                setFormData({
                  ...formData,
                  min_reliability_score: Math.min(5, Math.max(0, val)),
                });
              }}
              placeholder="e.g. 4.5"
              className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold"
            />
          </div>
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">
            Recommended: 4.5+ for high-stakes intents.
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Min Trust Score (%)
          </label>
          <div className="relative">
            <ShieldCheck
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"
              size={18}
            />
            <input
              type="number"
              min="0"
              max="100"
              step="5"
              value={formData.min_trust_score || ""}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0;
                setFormData({
                  ...formData,
                  min_trust_score: Math.min(100, Math.max(0, val)),
                });
              }}
              placeholder="e.g. 80"
              className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold"
            />
          </div>
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">
            Optional percentage-based requirement.
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Recurrence
          </label>
          <select
            value={formData.recurrence_pattern || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                recurrence_pattern: e.target.value || null,
              })
            }
            className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all bg-white font-bold"
          >
            <option value="">One-time Activity</option>
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
          </select>
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">
            Will auto-create future instances.
          </p>
        </div>
      </div>
    </div>
  );
}
