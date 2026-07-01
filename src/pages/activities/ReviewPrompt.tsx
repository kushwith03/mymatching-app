import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Star, ChevronRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import ReviewModal from "@/pages/activities/ReviewModal";

export default function ReviewPrompt() {
  const queryClient = useQueryClient();
  const [selectedReview, setSelectedReview] = useState<unknown>(null);

  const { data: pendingData, isLoading } = useQuery({
    queryKey: ["pending-reviews"],
    queryFn: async () => {
      const { data } = await api.get("/reviews/pending");
      return data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (reviewData: { rating: number; comment: string }) => {
      const { activity_id, reviewee_id } = selectedReview;
      const { data } = await api.post(`/activities/${activity_id}/reviews`, {
        revieweeId: reviewee_id,
        ...reviewData,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-reviews"] });
      setSelectedReview(null);
    },
  });

  if (isLoading) return null;

  const hasPending =
    pendingData?.participations?.length > 0 || pendingData?.hosted?.length > 0;
  if (!hasPending) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 text-trust-blue px-2">
        <ShieldCheck size={20} className="text-trust-green" />
        <h2 className="text-sm font-black text-foreground tracking-[0.2em] uppercase">
          Reputation Actions
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {pendingData.participations.map((activity: { id?: unknown; host_id?: unknown; host_display_name?: unknown; host_username?: unknown; title?: unknown }) => (
          <div
            key={activity.id}
            onClick={() =>
              setSelectedReview({
                activity_id: activity.id,
                reviewee_id: activity.host_id,
                targetName:
                  activity.host_display_name || `@${activity.host_username}`,
                role: "Host",
              })
            }
            className="p-8 bg-white border border-gray-100 rounded-lg shadow-sm hover:border-trust-green/40 hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex justify-between items-center relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                  Rate Marketplace Host
                </p>
                <p className="text-xl font-black text-foreground truncate max-w-[240px] group-hover:text-trust-green transition-colors">
                  {activity.title}
                </p>
                <p className="text-[10px] font-black text-trust-green uppercase tracking-widest pt-1">
                  Host:{" "}
                  {activity.host_display_name || `@${activity.host_username}`}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-trust-green group-hover:text-white transition-all">
                <ChevronRight size={24} />
              </div>
            </div>
            <Star
              className="absolute -right-4 -bottom-4 text-black/[0.02] rotate-12"
              size={80}
            />
          </div>
        ))}

        {pendingData.hosted.map((p: { activity_id?: unknown; participant_id?: unknown; participant_display_name?: unknown; participant_username?: unknown; activity_title?: unknown }) => (
          <div
            key={`${p.activity_id}-${p.participant_id}`}
            onClick={() =>
              setSelectedReview({
                activity_id: p.activity_id,
                reviewee_id: p.participant_id,
                targetName:
                  p.participant_display_name || `@${p.participant_username}`,
                role: "Participant",
              })
            }
            className="p-8 bg-white border border-gray-100 rounded-lg shadow-sm hover:border-trust-green/40 hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex justify-between items-center relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                  Rate Participant
                </p>
                <p className="text-xl font-black text-foreground truncate max-w-[240px] group-hover:text-trust-green transition-colors">
                  {p.activity_title}
                </p>
                <p className="text-[10px] font-black text-trust-green uppercase tracking-widest pt-1">
                  User:{" "}
                  {p.participant_display_name || `@${p.participant_username}`}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-trust-green group-hover:text-white transition-all">
                <ChevronRight size={24} />
              </div>
            </div>
            <ShieldCheck
              className="absolute -right-4 -bottom-4 text-black/[0.02] -rotate-12"
              size={80}
            />
          </div>
        ))}
      </div>

      <ReviewModal
        isOpen={!!selectedReview}
        onClose={() => setSelectedReview(null)}
        onSubmit={(data) => reviewMutation.mutate(data)}
        isLoading={reviewMutation.isPending}
        targetName={selectedReview?.targetName}
        role={selectedReview?.role}
      />
    </div>
  );
}