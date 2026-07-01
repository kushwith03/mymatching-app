import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, Camera } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

interface ActivityRecapProps {
  activityId: string;
  isHost: boolean;
  status: string;
  participationStatus?: string;
}

export default function ActivityRecap({
  activityId,
  isHost,
  status,
  participationStatus,
}: ActivityRecapProps) {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [caption, setCaption] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const { data: recapData, isLoading } = useQuery({
    queryKey: ["recap", activityId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/activities/${activityId}/recap`);
        return data.recap;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        if (e.response?.status === 404) return null;
        throw e;
      }
    },
    enabled: status === "COMPLETED",
  });

  const createMutation = useMutation({
    mutationFn: async (payload: { caption: string; image_url?: string }) => {
      const { data } = await api.post(
        `/activities/${activityId}/recap`,
        payload,
      );
      return data.recap;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recap", activityId] });
      setIsEditing(false);
    },
  });

  const reactMutation = useMutation({
    mutationFn: async (recapId: string) => {
      const { data } = await api.post(`/activities/recap/${recapId}/react`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recap", activityId] });
    },
  });

  if (status !== "COMPLETED") return null;
  if (isLoading)
    return (
      <div className="animate-pulse h-40 bg-surface-dim rounded-2xl"></div>
    );

  if (!recapData && isHost && !isEditing) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-[24px] p-6 lg:p-8 flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
          <Camera size={24} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-emerald-900 uppercase tracking-tight">
            Post a Recap
          </h4>
          <p className="text-[11px] text-emerald-700/80 leading-relaxed max-w-xs mx-auto mt-1">
            Activity completed! Share a memorable photo or just a quick note
            about how it went.
          </p>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-colors shadow-sm"
        >
          Create Recap
        </button>
      </div>
    );
  }

  if (!recapData && isEditing) {
    return (
      <div className="bg-surface border border-surface-dim rounded-[24px] p-6 lg:p-8 space-y-6 shadow-soft">
        <div>
          <h4 className="text-sm font-bold text-text-primary uppercase tracking-tight">
            Activity Recap
          </h4>
          <p className="text-[11px] text-text-secondary mt-1">
            Write a short note about the activity to share with participants.
          </p>
        </div>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="It was a great game! Thanks everyone for coming..."
          className="w-full bg-canvas border border-surface-dim rounded-xl p-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all min-h-[100px] resize-none"
        />
        <div className="flex items-center gap-3 justify-end">
          <button
            onClick={() => setIsEditing(false)}
            className="px-6 py-2.5 border border-surface-dim text-text-secondary rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-surface-dim transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => createMutation.mutate({ caption })}
            disabled={!caption.trim() || createMutation.isPending}
            className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-primary-hover transition-colors shadow-sm disabled:opacity-50"
          >
            {createMutation.isPending ? "Posting..." : "Post Recap"}
          </button>
        </div>
      </div>
    );
  }

  if (recapData) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const hasReacted = recapData.reactions?.some((r: any) => r.id === user?.id);
    const canReact = isHost || participationStatus === "APPROVED";

    return (
      <div className="bg-surface border border-surface-dim rounded-[24px] overflow-hidden shadow-soft-xl">
        {recapData.image_url && (
          <div className="w-full h-64 bg-gray-200">
            <img
              src={recapData.image_url}
              alt="Activity Recap"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="p-6 lg:p-8 space-y-6">
          <div>
            <h4 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-2">
              Host Recap
            </h4>
            <p className="text-sm text-text-primary leading-relaxed font-medium italic">
              "{recapData.caption}"
            </p>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-surface-dim">
            <div className="flex items-center gap-2">
              {recapData.reactions?.slice(0, 3).map((r: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
                <div
                  key={r.id}
                  className="w-8 h-8 rounded-full bg-canvas border-2 border-surface flex items-center justify-center overflow-hidden shadow-sm"
                >
                  {r.profile_photo_url ? (
                    <img
                      src={r.profile_photo_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-primary">
                      {r.display_name?.slice(0, 1)}
                    </span>
                  )}
                </div>
              ))}
              {recapData.reactions?.length > 0 && (
                <span className="text-[10px] font-bold text-text-secondary ml-2">
                  {recapData.reactions.length}{" "}
                  {recapData.reactions.length === 1 ? "reaction" : "reactions"}
                </span>
              )}
            </div>

            {canReact && (
              <button
                onClick={() => reactMutation.mutate(recapData.id)}
                disabled={reactMutation.isPending}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all ${
                  hasReacted
                    ? "bg-rose-50 border-rose-100 text-rose-600"
                    : "bg-canvas border-surface-dim text-text-secondary hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50/50"
                }`}
              >
                <Heart
                  size={14}
                  className={hasReacted ? "fill-rose-600" : ""}
                />
                {hasReacted ? "Liked" : "Like"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}