import React from "react";
import { ArrowLeft, Award } from "lucide-react";

interface DatingChatHeaderProps {
  onBack: () => void;
  partnerSummary: any;
}

export const DatingChatHeader: React.FC<DatingChatHeaderProps> = ({
  onBack,
  partnerSummary,
}) => {
  return (
    <div className="p-4 border-b border-surface-dim bg-surface flex items-center justify-between shadow-sm z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-2 rounded-xl bg-canvas text-text-secondary hover:text-text-primary border border-surface-dim"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        {partnerSummary?.partner && (
          <>
            <img
              src={
                partnerSummary.partner.profile_photo_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerSummary.partner.username}`
              }
              alt={partnerSummary.partner.display_name}
              className="w-10 h-10 rounded-full object-cover border border-emerald-500/40"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-text-primary text-sm">
                  {partnerSummary.partner.display_name}
                </span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#064E3B] text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Award className="w-3 h-3" /> RS{" "}
                  {partnerSummary.partner.reliability_score}
                </span>
              </div>
              <span className="text-[11px] text-text-secondary">
                @{partnerSummary.partner.username} • Tier{" "}
                {partnerSummary.partner.identity_tier}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Protected Match
        </span>
      </div>
    </div>
  );
};
