import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useTrustRestrictions } from "@/hooks/useTrustInsights";
import { useNavigate } from "react-router-dom";

export function useActivityDetail(id: string | undefined) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const {
    data: activityData,
    isLoading: isActivityLoading,
    error: activityError,
  } = useQuery({
    queryKey: ["activity", id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}`);
      return data.activity;
    },
    enabled: !!id,
    retry: 1,
  });

  const { data: participationData } = useQuery({
    queryKey: ["participation", id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/my-status`);
      return data.participation;
    },
    enabled: !!user && !!id && !!activityData,
  });

  const { data: participantsData } = useQuery({
    queryKey: ["participants", id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/participants`);
      return data.participants;
    },
    enabled: !!id,
  });

  const { data: restrictionsData } = useTrustRestrictions();

  const joinMutation = useMutation({
    mutationFn: async (message: string) => {
      const { data } = await api.post(`/activities/${id}/join`, { message });
      return data.participation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participation", id] });
      queryClient.invalidateQueries({ queryKey: ["activity", id] });
    },
  });

  const transitionMutation = useMutation({
    mutationFn: async ({
      participationId,
      status,
    }: {
      participationId: string;
      status: string;
    }) => {
      const endpoint = `/participations/${participationId}/${status.toLowerCase()}`;
      const { data } = await api.patch(endpoint);
      return data.participation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participation", id] });
      queryClient.invalidateQueries({ queryKey: ["participants", id] });
      queryClient.invalidateQueries({ queryKey: ["activity", id] });
    },
  });

  const handleOpenVettingChat = async (participationId: string) => {
    try {
      const { data } = await api.get(
        `/participations/${participationId}/vetting-chat`,
      );
      if (data.room_id) {
        navigate(`/messages/dm/${data.room_id}`);
      }
    } catch (error) {
      console.error("Failed to open vetting chat:", error);
    }
  };

  const isHost = user?.id === activityData?.host_id;
  const status = participationData?.status;
  const isRevealed = isHost || status === "APPROVED";
  const hasRestriction =
    Array.isArray(restrictionsData) && restrictionsData.length > 0;
  const approvedParticipants =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    participantsData?.filter((p: any) => p.status === "APPROVED") || [];

  const userScore = user
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? parseFloat((user as any).reliability_score || "5.0") * 200
    : 0;

  const meetsScoreReq =
    !activityData?.min_reliability_score ||
    userScore >= activityData.min_reliability_score;
  const meetsTierReq =
    !activityData?.require_identity_tier ||
    (user?.identity_tier || 0) >= activityData.require_identity_tier;
  const canRequest = !!user && meetsScoreReq && meetsTierReq;

  const getRequirementLabel = () => {
    if (!user) return "Log in to Join";
    if (!meetsScoreReq)
      return `Min Score ${activityData?.min_reliability_score} Required`;
    if (!meetsTierReq)
      return `${activityData?.require_identity_tier === 2 ? "Gov ID" : "Mobile"} Verification Required`;
    return null;
  };

  return {
    activityData,
    isActivityLoading,
    activityError,
    participationData,
    participantsData,
    restrictionsData,
    joinMutation,
    transitionMutation,
    isHost,
    status,
    isRevealed,
    hasRestriction,
    approvedParticipants,
    meetsScoreReq,
    meetsTierReq,
    canRequest,
    getRequirementLabel,
    handleOpenVettingChat,
    user,
  };
}
