import React from "react";
import { formatDistanceToNow } from "date-fns";
import { BookOpen, Loader2, MapPin, Star } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { ProgressiveRevealCard } from "./ProgressiveRevealCard";
import { MysteryNavigationScreen } from "./MysteryNavigationScreen";

interface MysteryChallengeHistoryProps {
  history: any[];
  loadingHistory: boolean;
  onSetMeetingPoint: (challengeId: string) => void;
  onOpenSafety: (challengeId: string, partnerId: string, partnerName: string) => void;
  onOpenRating: (challengeId: string, partnerId: string, partnerName: string) => void;
}

export const MysteryChallengeHistory: React.FC<MysteryChallengeHistoryProps> = ({
  history,
  loadingHistory,
  onSetMeetingPoint,
  onOpenSafety,
  onOpenRating,
}) => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-text-primary">
        Past & Active Challenges
      </h3>
      {loadingHistory ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : !history || history.length === 0 ? (
        <div className="bg-surface border border-surface-dim shadow-sm rounded-2xl p-10 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-text-secondary mx-auto" />
          <p className="text-text-secondary font-semibold">
            No history recorded
          </p>
          <p className="text-text-secondary text-xs">
            Completed, declined, or expired challenges will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {history.map((item) => {
            const isSender = item.sender_id === user?.id;
            const partnerName = isSender
              ? item.receiver_name || "Partner"
              : item.sender_name || "Partner";

            let badgeColor = "bg-canvas text-text-secondary border-surface-dim";
            if (item.status === "ACTIVE")
              badgeColor = "bg-emerald-950 text-emerald-400 border-emerald-800";
            if (item.status === "IN_PROGRESS")
              badgeColor = "bg-purple-950 text-purple-400 border-purple-800 animate-pulse";
            if (item.status === "COMPLETED")
              badgeColor = "bg-blue-950 text-blue-400 border-blue-800";
            if (item.status === "DECLINED")
              badgeColor = "bg-red-950/60 text-red-400 border-red-800/60";

            return (
              <div key={item.id} className="space-y-3">
                {(item.status === "ACTIVE" ||
                  item.status === "IN_PROGRESS" ||
                  item.status === "COMPLETED") && (
                  <ProgressiveRevealCard
                    challengeId={item.id}
                    category={item.category}
                    status={item.status}
                  />
                )}

                {(item.status === "ACTIVE" || item.status === "IN_PROGRESS") &&
                  (item.venue_lat != null ? (
                    <MysteryNavigationScreen
                      challenge={item}
                      currentUserId={user?.id || ""}
                      onOpenSafety={() => {
                        onOpenSafety(
                          item.id,
                          isSender ? item.receiver_id : item.sender_id,
                          partnerName
                        );
                      }}
                      onOpenRating={() => {
                        onOpenRating(
                          item.id,
                          isSender ? item.receiver_id : item.sender_id,
                          partnerName
                        );
                      }}
                    />
                  ) : (
                    item.status === "ACTIVE" && (
                      <button
                        onClick={() => onSetMeetingPoint(item.id)}
                        className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                      >
                        <MapPin className="w-4 h-4" />
                        Set Designated Meeting Point & Schedule
                      </button>
                    )
                  ))}

                <div className="bg-surface border border-surface-dim shadow-sm rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-text-primary">
                        {item.title}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${badgeColor}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary">
                      Partner: {partnerName}
                    </p>
                    {item.status === "COMPLETED" && (
                      <button
                        onClick={() => {
                          onOpenRating(
                            item.id,
                            isSender ? item.receiver_id : item.sender_id,
                            partnerName
                          );
                        }}
                        className="mt-2.5 px-3 py-1.5 bg-canvas hover:bg-slate-750 text-[11px] font-bold text-amber-400 border border-surface-dim rounded-lg flex items-center gap-1 transition"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                        Rate Meetup Experience
                      </button>
                    )}
                  </div>
                  <span className="text-[11px] text-text-secondary">
                    {item.created_at
                      ? formatDistanceToNow(new Date(item.created_at), {
                          addSuffix: true,
                        })
                      : ""}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
