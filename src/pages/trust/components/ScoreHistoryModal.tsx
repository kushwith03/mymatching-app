import { X, TrendingUp, TrendingDown, Clock, CheckCircle } from "lucide-react";
import { useTrustHistory } from "@/hooks/useTrustInsights";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ScoreHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export default function ScoreHistoryModal({
  isOpen,
  onClose,
  userId,
}: ScoreHistoryModalProps) {
  const { data: history, isLoading } = useTrustHistory(userId);

  if (!isOpen) return null;

  const getEventIcon = (event_type: string) => {
    if (event_type.includes("COMPLETED") || event_type.includes("HOSTED"))
      return <CheckCircle className="text-emerald-500" size={16} />;
    if (event_type.includes("NO_SHOW") || event_type.includes("LATE"))
      return <TrendingDown className="text-red-500" size={16} />;
    return <TrendingUp className="text-primary" size={16} />;
  };

  const getEventLabel = (event_type: string) => {
    switch (event_type) {
      case "ACTIVITY_COMPLETED":
        return "Completed Activity";
      case "ACTIVITY_HOSTED_SUCCESS":
        return "Successfully Hosted Activity";
      case "NO_SHOW":
        return "Missed Activity (No-Show)";
      case "LATE_CANCELLATION":
        return "Late Cancellation";
      case "REVIEW_RECEIVED":
        return "Positive Review Received";
      case "INITIAL_SCORE":
        return "Initial Trust Base";
      default:
        return event_type.replace(/_/g, " ");
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm sm:p-4">
      <div
        className="bg-surface w-full sm:w-[500px] max-h-[85vh] sm:max-h-[80vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full sm:zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-surface-dim flex items-center justify-between shrink-0 bg-canvas/50">
          <div>
            <h2 className="text-lg font-black text-text-primary uppercase tracking-tight">
              Trust History
            </h2>
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mt-1">
              Score Breakdown & Events
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-dim text-text-secondary hover:text-text-primary hover:bg-surface-dim/80 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-canvas">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : history?.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Clock className="w-12 h-12 mx-auto text-surface-dim" />
              <p className="text-sm font-bold text-text-secondary uppercase tracking-widest">
                No history recorded yet
              </p>
            </div>
          ) : (
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-surface-dim before:to-transparent">
              {history?.map((item: { score_change?: unknown; id?: unknown; event_type?: unknown; reason?: unknown; created_at?: unknown }) => {
                const scoreChange = parseFloat(item.score_change);
                const isPositive = scoreChange > 0;
                const changeAmount = Math.abs(scoreChange * 200).toFixed(0);

                return (
                  <div
                    key={item.id}
                    className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-canvas bg-surface shadow-sm z-10 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                      {getEventIcon(item.event_type)}
                    </div>

                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-2xl bg-surface border border-surface-dim shadow-sm">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-[11px] font-bold text-text-primary uppercase tracking-tight">
                          {getEventLabel(item.event_type)}
                        </h4>
                        {scoreChange !== 0 && (
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-black tracking-widest",
                              isPositive
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-red-50 text-red-600",
                            )}
                          >
                            {isPositive ? "+" : "-"}
                            {changeAmount}
                          </span>
                        )}
                      </div>
                      {item.reason && (
                        <p className="text-xs text-text-secondary leading-relaxed mb-3">
                          {item.reason}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 text-text-secondary opacity-60">
                        <Clock size={12} />
                        <span className="text-[9px] font-bold uppercase tracking-widest">
                          {new Date(item.created_at).toLocaleDateString(
                            undefined,
                            { month: "short", day: "numeric", year: "numeric" },
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}