import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MobileJoinBarProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activityData: any;
  status?: string;
  hasRestriction: boolean;
  canRequest: boolean;
  getRequirementLabel: () => string | null;
  onJoinClick: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onWithdraw: () => void;
  participationId?: string;
}

export default function MobileJoinBar({
  activityData,
  status,
  hasRestriction,
  canRequest,
  getRequirementLabel,
  onJoinClick,
  onAccept,
  onDecline,
  onWithdraw,
}: MobileJoinBarProps) {
  return (
    <div className="lg:hidden fixed bottom-[64px] left-0 right-0 bg-surface/95 backdrop-blur-md border-t border-surface-dim z-[90] shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="space-y-0.5 shrink-0 pr-4">
          <p className="text-sm font-black text-text-primary tracking-tight">
            {activityData.is_free ? "Free" : "Self-Paid"}
          </p>
          <p
            className={cn(
              "text-[9px] font-black uppercase tracking-widest",
              activityData.max_participants - activityData.approved_count <= 3
                ? "text-orange-600"
                : "text-text-secondary",
            )}
          >
            {activityData.max_participants - activityData.approved_count} spots
            left
          </p>
        </div>
        <div className="flex-1 flex justify-end">
          {!status ? (
            <button
              onClick={onJoinClick}
              disabled={
                hasRestriction ||
                (activityData.status !== "OPEN" &&
                  activityData.status !== "PUBLISHED") ||
                (!canRequest &&
                  getRequirementLabel() !== "Verify Mobile to Join" &&
                  getRequirementLabel() !== "Log in to Join")
              }
              className="w-full max-w-[200px] py-2.5 bg-primary text-white rounded-lg font-bold text-xs uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 disabled:grayscale truncate px-2"
            >
              {activityData.status === "FULL"
                ? "Activity Full"
                : getRequirementLabel() || "Request to Join"}
            </button>
          ) : status === "PROMOTION_PENDING" ? (
            <div className="flex items-center gap-2 w-full max-w-[240px]">
              <button
                onClick={onAccept}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-blue-700 active:scale-95"
              >
                Accept
              </button>
              <button
                onClick={onDecline}
                className="flex-1 py-2.5 border border-surface-dim text-text-secondary rounded-lg font-bold text-[10px] uppercase tracking-widest transition-colors hover:bg-surface-dim"
              >
                Decline
              </button>
            </div>
          ) : (
            <button
              onClick={onWithdraw}
              className={cn(
                "w-full max-w-[200px] py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors shadow-sm truncate px-2",
                status === "APPROVED"
                  ? "bg-emerald-50 border border-emerald-100 text-emerald-700 hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                  : status === "PENDING"
                    ? "bg-amber-50 border border-amber-100 text-amber-700 hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                    : status === "EXPIRED"
                      ? "bg-red-50 border border-red-100 text-red-600"
                      : "bg-surface-dim border border-surface-dim text-text-secondary",
              )}
              disabled={
                status === "EXPIRED" ||
                status === "REJECTED" ||
                status === "CANCELLED"
              }
            >
              {status === "APPROVED"
                ? "Withdraw"
                : status === "PENDING"
                  ? "Cancel Request"
                  : status}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
