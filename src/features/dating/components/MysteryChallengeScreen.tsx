import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  initiateMysteryChallenge,
  getMysteryInvitations,
  getMysteryHistory,
  respondToMysteryChallenge,
  setMysteryMeetingPoint,
  ChallengeCategory,
} from "@/features/dating/api/datingApi";
import { MysteryVenuePickerModal } from "./MysteryVenuePickerModal";
import { SafetyCenterModal } from "./SafetyCenterModal";
import { PostChallengeRatingModal } from "./PostChallengeRatingModal";
import { MysteryChallengeInitiate } from "./MysteryChallengeInitiate";
import { MysteryChallengeInvitations } from "./MysteryChallengeInvitations";
import { MysteryChallengeHistory } from "./MysteryChallengeHistory";
import { MysteryChallengeScreenHeader } from "./MysteryChallengeScreenHeader";

export const MysteryChallengeScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"NEW" | "INVITATIONS" | "HISTORY">("NEW");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: invitations, isLoading: loadingInvites } = useQuery({
    queryKey: ["mysteryInvitations"],
    queryFn: getMysteryInvitations,
    refetchInterval: 10000,
  });

  const { data: history, isLoading: loadingHistory } = useQuery({
    queryKey: ["mysteryHistory"],
    queryFn: getMysteryHistory,
  });

  const initiateMutation = useMutation({
    mutationFn: async ({
      category,
      minRs,
      maxDistance,
    }: {
      category: ChallengeCategory;
      minRs: number;
      maxDistance: number;
    }) => {
      return initiateMysteryChallenge({
        category,
        latitude: 12.9716, // Default fallback coordinates
        longitude: 77.5946,
        max_distance_km: maxDistance,
        min_required_rs: minRs,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mysteryInvitations"] });
      setActiveTab("INVITATIONS");
      setErrorMsg(null);
    },
    onError: (err: any) => {
      setErrorMsg(
        err.response?.data?.error || err.message || "Failed to initiate challenge"
      );
    },
  });

  const respondMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "ACCEPT" | "DECLINE" }) => {
      return respondToMysteryChallenge(id, action);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mysteryInvitations"] });
      queryClient.invalidateQueries({ queryKey: ["mysteryHistory"] });
      queryClient.invalidateQueries({ queryKey: ["datingMatches"] });
    },
  });

  const [selectedChallengeForVenue, setSelectedChallengeForVenue] = useState<string | null>(null);

  // Safety & Rating Modal state
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [safetyChallengeId, setSafetyChallengeId] = useState<string | undefined>(undefined);
  const [safetyPartnerId, setSafetyPartnerId] = useState<string | undefined>(undefined);
  const [safetyPartnerName, setSafetyPartnerName] = useState<string | undefined>(undefined);

  const setMeetingPointMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => setMysteryMeetingPoint(id, data),
    onSuccess: () => {
      setSelectedChallengeForVenue(null);
      queryClient.invalidateQueries({ queryKey: ["mysteryHistory"] });
    },
  });

  const handleInitiate = (category: ChallengeCategory, minRs: number, maxDistance: number) => {
    initiateMutation.mutate({ category, minRs, maxDistance });
  };

  const handleRespond = (id: string, action: "ACCEPT" | "DECLINE") => {
    respondMutation.mutate({ id, action });
  };

  const handleOpenSafety = () => {
    setSafetyChallengeId(undefined);
    setSafetyPartnerId(undefined);
    setSafetyPartnerName(undefined);
    setIsSafetyOpen(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      <MysteryChallengeScreenHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        invitations={invitations}
        onOpenSafety={handleOpenSafety}
      />

      {errorMsg && (
        <div className="bg-red-900/40 border border-red-500/50 rounded-xl p-4 text-red-200 text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-red-400 hover:text-white font-bold px-2"
          >
            ×
          </button>
        </div>
      )}

      {activeTab === "NEW" && (
        <MysteryChallengeInitiate
          onInitiate={handleInitiate}
          isPending={initiateMutation.isPending}
        />
      )}

      {activeTab === "INVITATIONS" && (
        <MysteryChallengeInvitations
          invitations={invitations || []}
          loadingInvites={loadingInvites}
          onRespond={handleRespond}
          isResponding={respondMutation.isPending}
        />
      )}

      {activeTab === "HISTORY" && (
        <MysteryChallengeHistory
          history={history || []}
          loadingHistory={loadingHistory}
          onSetMeetingPoint={(id) => setSelectedChallengeForVenue(id)}
          onOpenSafety={(id, partnerId, partnerName) => {
            setSafetyChallengeId(id);
            setSafetyPartnerId(partnerId);
            setSafetyPartnerName(partnerName);
            setIsSafetyOpen(true);
          }}
          onOpenRating={(id, partnerId, partnerName) => {
            setSafetyChallengeId(id);
            setSafetyPartnerId(partnerId);
            setSafetyPartnerName(partnerName);
            setIsRatingOpen(true);
          }}
        />
      )}

      <MysteryVenuePickerModal
        isOpen={selectedChallengeForVenue !== null}
        onClose={() => setSelectedChallengeForVenue(null)}
        challengeId={selectedChallengeForVenue || ""}
        onConfirm={(data) =>
          selectedChallengeForVenue &&
          setMeetingPointMutation.mutate({ id: selectedChallengeForVenue, data })
        }
        isSubmitting={setMeetingPointMutation.isPending}
      />

      <SafetyCenterModal
        isOpen={isSafetyOpen}
        onClose={() => {
          setIsSafetyOpen(false);
          setSafetyChallengeId(undefined);
          setSafetyPartnerId(undefined);
          setSafetyPartnerName(undefined);
        }}
        activeChallengeId={safetyChallengeId}
        partnerId={safetyPartnerId}
        partnerName={safetyPartnerName}
      />

      <PostChallengeRatingModal
        isOpen={isRatingOpen}
        onClose={() => {
          setIsRatingOpen(false);
          setSafetyChallengeId(undefined);
          setSafetyPartnerId(undefined);
          setSafetyPartnerName(undefined);
        }}
        challengeId={safetyChallengeId || ""}
        partnerId={safetyPartnerId || ""}
        partnerName={safetyPartnerName || "Partner"}
      />
    </div>
  );
};
