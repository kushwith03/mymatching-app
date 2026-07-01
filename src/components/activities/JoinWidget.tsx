import { ShieldCheck, Star } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface JoinWidgetProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activityData: any;
  status?: string;
  hasRestriction: boolean;
  canRequest: boolean;
  meetsScoreReq: boolean;
  meetsTierReq: boolean;
  getRequirementLabel: () => string | null;
  onJoin: () => void;
  onAccept?: () => void;
  onWithdraw: () => void;
  onCheckIn?: () => void;
  isHost?: boolean;
}

export default function JoinWidget({
  activityData,
  status,
  hasRestriction,
  canRequest,
  meetsScoreReq,
  meetsTierReq,
  getRequirementLabel,
  onJoin,
  onAccept,
  onWithdraw,
  onCheckIn,
  isHost,
}: JoinWidgetProps) {
  const spotsLeft = activityData.max_participants - activityData.approved_count;

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 shadow-soft-xl space-y-6 lg:space-y-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
            Participation
          </p>
          <p className="text-xl lg:text-2xl font-bold text-gray-900">
            {activityData.is_free ? "Free" : "Self-Paid"}
          </p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
            Availability
          </p>
          <p
            className={cn(
              "text-base lg:text-lg font-bold uppercase",
              spotsLeft <= 3 ? "text-orange-600" : "text-gray-900",
            )}
          >
            {spotsLeft} spots left
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Join Requirements Display */}
        {(activityData.min_reliability_score > 0 ||
          activityData.require_identity_tier > 0) && (
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
              Host Requirements
            </p>
            <div className="flex flex-wrap gap-2">
              {activityData.min_reliability_score > 0 && (
                <div
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                    meetsScoreReq
                      ? "bg-[#064E3B]/5 text-[#064E3B]"
                      : "bg-red-50 text-red-600",
                  )}
                >
                  <Star
                    size={10}
                    className={
                      meetsScoreReq ? "fill-[#064E3B]" : "fill-red-600"
                    }
                  />
                  RS {activityData.min_reliability_score}+
                </div>
              )}
              {activityData.require_identity_tier > 0 && (
                <div
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                    meetsTierReq
                      ? "bg-[#064E3B]/5 text-[#064E3B]"
                      : "bg-red-50 text-red-600",
                  )}
                >
                  <ShieldCheck size={10} />
                  {activityData.require_identity_tier === 2
                    ? "Gov ID"
                    : "Phone"}{" "}
                  Verified
                </div>
              )}
            </div>
          </div>
        )}

        {isHost ? (
          <button
            disabled
            className="w-full py-4 bg-gray-100 text-gray-400 rounded-xl lg:rounded-2xl font-bold text-sm uppercase tracking-widest cursor-not-allowed"
          >
            You are the Host
          </button>
        ) : !status ? (
          <button
            onClick={onJoin}
            disabled={
              hasRestriction ||
              (activityData.status !== "OPEN" &&
                activityData.status !== "PUBLISHED") ||
              (!canRequest &&
                getRequirementLabel() !== "Verify Mobile to Join" &&
                getRequirementLabel() !== "Log in to Join")
            }
            className="w-full py-4 bg-[#064E3B] text-white rounded-xl lg:rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:grayscale"
          >
            {activityData.status === "FULL"
              ? "Activity Full"
              : getRequirementLabel() || "Request to Join"}
          </button>
        ) : (
          <div className="space-y-4">
            <div
              className={cn(
                "p-4 rounded-xl lg:rounded-2xl text-center border font-bold uppercase text-[9px] lg:text-[10px] tracking-widest flex flex-col items-center gap-1",
                status === "APPROVED"
                  ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                  : status === "PENDING"
                    ? "bg-amber-50 border-amber-100 text-amber-700"
                    : status === "PROMOTION_PENDING"
                      ? "bg-blue-50 border-blue-100 text-blue-700 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-pulse"
                      : status === "EXPIRED"
                        ? "bg-red-50 border-red-100 text-red-600"
                        : "bg-gray-100 border-gray-200 text-gray-500",
              )}
            >
              <span>
                Status:{" "}
                {status === "PROMOTION_PENDING"
                  ? "Waitlist Offer Pending"
                  : status}
              </span>
              {status === "PROMOTION_PENDING" && (
                <span className="text-[8px] opacity-80 normal-case">
                  You have 15 minutes to accept
                </span>
              )}
            </div>
            {(status === "PENDING" || status === "APPROVED") && (
              <div className="flex flex-col lg:flex-row items-center gap-3 w-full">
                {status === "APPROVED" && onCheckIn && (
                  <button
                    onClick={onCheckIn}
                    className="flex-1 w-full py-3 bg-[#064E3B] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#064E3B]/90 transition-colors"
                  >
                    Check In
                  </button>
                )}
                <button
                  onClick={onWithdraw}
                  className="flex-1 w-full py-3 border border-red-100 text-red-600 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 transition-colors"
                >
                  {status === "APPROVED"
                    ? "Withdraw Participation"
                    : "Cancel Request"}
                </button>
              </div>
            )}
            {status === "PROMOTION_PENDING" && (
              <div className="flex flex-col lg:flex-row items-center gap-3 w-full animate-in fade-in slide-in-from-bottom-2 duration-500">
                <button
                  onClick={onAccept}
                  className="flex-1 w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                  Accept Offer
                </button>
                <button
                  onClick={onWithdraw}
                  className="flex-1 w-full py-3 border border-gray-200 text-gray-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-50 hover:text-gray-700 transition-colors"
                >
                  Decline
                </button>
              </div>
            )}
          </div>
        )}
        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl lg:rounded-2xl border border-gray-100">
          <ShieldCheck size={16} className="text-[#064E3B] shrink-0 mt-0.5" />
          <p className="text-[10px] text-gray-500 font-medium leading-relaxed uppercase tracking-tighter">
            Your trust score will be shared with the host. Higher scores get
            priority access.
          </p>
        </div>
      </div>
    </div>
  );
}
