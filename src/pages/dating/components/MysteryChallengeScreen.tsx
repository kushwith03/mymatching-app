import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { ProgressiveRevealCard } from "./ProgressiveRevealCard";
import {
  ChallengeCategory,
  initiateMysteryChallenge,
  getMysteryInvitations,
  getMysteryHistory,
  respondToMysteryChallenge,
  setMysteryMeetingPoint,
} from "@/lib/datingApi";
import { MysteryVenuePickerModal } from "./MysteryVenuePickerModal";
import { MysteryNavigationScreen } from "./MysteryNavigationScreen";
import { SafetyCenterModal } from "./SafetyCenterModal";
import { PostChallengeRatingModal } from "./PostChallengeRatingModal";


import {
  Coffee,
  Utensils,
  Film,
  Compass,
  BookOpen,
  Gamepad2,
  Landmark,
  Laptop,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  SlidersHorizontal,
  Flame,
  MapPin,
  ShieldAlert,
  Star,
} from "lucide-react";

import { formatDistanceToNow } from "date-fns";


const CATEGORIES: {
  id: ChallengeCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  desc: string;
}[] = [
  {
    id: "COFFEE",
    label: "Coffee",
    icon: Coffee,
    desc: "Casual artisan brew meetup",
  },
  {
    id: "LUNCH",
    label: "Lunch",
    icon: Utensils,
    desc: "Midday culinary mystery",
  },
  {
    id: "DINNER",
    label: "Dinner",
    icon: Utensils,
    desc: "Evening dining experience",
  },
  { id: "MOVIE", label: "Movie", icon: Film, desc: "Secret cinema screening" },
  { id: "WALK", label: "Walk", icon: Compass, desc: "Scenic park stroll" },
  {
    id: "STUDY",
    label: "Study",
    icon: BookOpen,
    desc: "Productive library session",
  },
  {
    id: "GAMING",
    label: "Gaming",
    icon: Gamepad2,
    desc: "Arcade or board game cafe",
  },
  {
    id: "MUSEUM",
    label: "Museum",
    icon: Landmark,
    desc: "Cultural exhibit exploration",
  },
  {
    id: "CAFE_WORK",
    label: "Cafe Work",
    icon: Laptop,
    desc: "Co-working coffee date",
  },
  {
    id: "RANDOM",
    label: "Random",
    icon: Sparkles,
    desc: "Surprise Trust Engine pick",
  },
];

export const MysteryChallengeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] =
    useState<ChallengeCategory>("RANDOM");
  const [showFilters, setShowFilters] = useState(false);
  const [minRs, setMinRs] = useState(4.0);
  const [maxDistance, setMaxDistance] = useState(15);
  const [activeTab, setActiveTab] = useState<"NEW" | "INVITATIONS" | "HISTORY">(
    "NEW",
  );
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
    mutationFn: async () => {
      // Default fallback coordinates if GPS not requested
      return initiateMysteryChallenge({
        category: selectedCategory,
        latitude: 12.9716,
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
        err.response?.data?.error ||
          err.message ||
          "Failed to initiate challenge",
      );
    },
  });

  const respondMutation = useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: "ACCEPT" | "DECLINE";
    }) => {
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


  return (

    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#064E3B] to-emerald-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden border border-emerald-700/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm tracking-wide uppercase mb-1">
              <Flame className="w-4 h-4 text-emerald-400" />
              Trust Engine Powered
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Mystery Challenge
            </h2>
            <p className="text-emerald-200/90 text-sm mt-1 max-w-xl">
              Skip traditional swiping. Select an activity category, let our
              algorithm match you with a high-trust partner, and unlock
              stage-by-stage venues.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setSafetyChallengeId(undefined);
                  setSafetyPartnerId(undefined);
                  setSafetyPartnerName(undefined);
                  setIsSafetyOpen(true);
                }}
                className="px-3.5 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition shadow-md"
              >
                <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
                Safety & SOS Center
              </button>
            </div>
          </div>
          <div className="flex bg-emerald-950/60 p-1 rounded-xl border border-emerald-800/60 backdrop-blur-md self-stretch md:self-auto">

            <button
              onClick={() => setActiveTab("NEW")}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "NEW"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-emerald-300 hover:text-white"
              }`}
            >
              Initiate
            </button>
            <button
              onClick={() => setActiveTab("INVITATIONS")}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "INVITATIONS"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-emerald-300 hover:text-white"
              }`}
            >
              Invitations
              {invitations && invitations.length > 0 && (
                <span className="bg-amber-500 text-slate-950 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {invitations.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("HISTORY")}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "HISTORY"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-emerald-300 hover:text-white"
              }`}
            >
              History
            </button>
          </div>
        </div>
      </div>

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

      {/* Tab 1: New Challenge Initiation */}
      {activeTab === "NEW" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-text-primary">
              Select Activity Category
            </h3>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-xs font-semibold bg-surface hover:bg-canvas text-[#064E3B] px-3 py-1.5 rounded-lg border border-surface-dim shadow-sm transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showFilters ? "Hide Filters" : "Adjust Filters"}
            </button>
          </div>

          {/* Optional Filter Adjuster */}
          {showFilters && (
            <div className="bg-surface border border-surface-dim shadow-sm hover:shadow-md transition-shadow rounded-xl p-5 space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                Matching Constraints
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between text-xs font-medium text-text-primary mb-1.5">
                    <span>Minimum Reliability Score</span>
                    <span className="text-[#064E3B] font-bold">Score {Number(minRs).toFixed(1)}+</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.1"
                    value={minRs}
                    onChange={(e) => setMinRs(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-canvas rounded-lg h-2 cursor-pointer"
                  />
                  <p className="text-[11px] text-text-secondary mt-1">
                    Only match with vetted users exceeding this safety
                    threshold.
                  </p>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-text-primary mb-1.5">
                    <span>Maximum Distance</span>
                    <span className="text-[#064E3B] font-bold">
                      {maxDistance} km
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-canvas rounded-lg h-2 cursor-pointer"
                  />
                  <p className="text-[11px] text-text-secondary mt-1">
                    Search radius for secret meetup venue selection.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Category Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all group ${
                    isSelected
                      ? "bg-[#064E3B] border-[#064E3B] shadow-lg shadow-[#064E3B]/20 scale-[1.02]"
                      : "bg-gradient-to-b from-surface to-emerald-50/30 border-emerald-100/50 hover:border-[#064E3B]/40 hover:shadow-sm hover:from-surface hover:to-emerald-50/60"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-2.5 transition-transform group-hover:scale-110 ${
                      isSelected
                        ? "bg-emerald-400 text-emerald-950 font-black shadow-inner"
                        : "bg-[#064E3B]/10 text-[#064E3B]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-sm font-bold ${isSelected ? "text-white" : "text-text-primary"}`}
                  >
                    {cat.label}
                  </span>
                  <span className="text-[10px] text-text-secondary mt-1 line-clamp-1">
                    {cat.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action Trigger */}
          <div className="bg-surface border border-surface-dim shadow-sm rounded-2xl p-6 text-center space-y-4">
            <div className="inline-flex items-center gap-2 bg-[#064E3B] border border-[#064E3B]/20 text-emerald-100 text-xs px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Selected Category:{" "}
              <span className="font-bold text-white">{selectedCategory}</span>
            </div>
            <p className="text-text-secondary text-sm max-w-md mx-auto">
              Our Trust Engine will pair you with the most compatible partner
              opting into Mystery Challenges. Both users must accept before the
              venue unlocks.
            </p>
            <button
              onClick={() => initiateMutation.mutate()}
              disabled={initiateMutation.isPending}
              className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-[#064E3B] hover:from-emerald-500 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/60 transition flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
            >
              {initiateMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Pairing via Trust Engine...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Find Mystery Partner
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Invitations List */}
      {activeTab === "INVITATIONS" && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-text-primary">
            Pending Invitations
          </h3>
          {loadingInvites ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          ) : !invitations || invitations.length === 0 ? (
            <div className="bg-surface border border-surface-dim shadow-sm rounded-2xl p-10 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-text-secondary opacity-50 mx-auto" />
              <p className="text-text-primary font-bold">
                No active invitations
              </p>
              <p className="text-text-secondary text-xs max-w-sm mx-auto">
                Initiate a new Mystery Challenge to get paired with compatible
                partners in your area.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {invitations.map((inv) => {
                const isSender = inv.sender_id === user?.id;
                const partnerName = isSender
                  ? inv.receiver_name || "Mystery Partner"
                  : inv.sender_name || "Mystery Partner";
                const partnerRs = isSender ? inv.receiver_rs : inv.sender_rs;
                const expiresText = inv.expires_at
                  ? formatDistanceToNow(new Date(inv.expires_at), {
                      addSuffix: true,
                    })
                  : "soon";

                return (
                  <div
                    key={inv.id}
                    className="bg-surface border border-surface-dim shadow-sm hover:shadow-md transition-shadow rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-surface-dim transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-950 text-emerald-400 border border-emerald-800/60 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          {inv.category}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-text-secondary">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          Expires {expiresText}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        Challenge with {partnerName}
                        {partnerRs !== undefined && (
                          <span className="text-xs bg-canvas text-emerald-400 px-2 py-0.5 rounded font-mono">
                            {partnerRs}% RS
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-text-secondary">
                        {isSender
                          ? "Waiting for partner to accept your invitation..."
                          : "Partner invited you to a surprise challenge! Accept to reveal meetup details."}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-stretch sm:self-auto">
                      {isSender && inv.sender_accepted ? (
                        <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          You Accepted
                        </span>
                      ) : !isSender && inv.receiver_accepted ? (
                        <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          You Accepted
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() =>
                              respondMutation.mutate({
                                id: inv.id,
                                action: "ACCEPT",
                              })
                            }
                            disabled={respondMutation.isPending}
                            className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              respondMutation.mutate({
                                id: inv.id,
                                action: "DECLINE",
                              })
                            }
                            disabled={respondMutation.isPending}
                            className="flex-1 sm:flex-initial px-4 py-2 bg-canvas hover:bg-red-900/60 hover:text-red-300 text-text-secondary font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            Pass
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Challenge History */}
      {activeTab === "HISTORY" && (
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
                  badgeColor =
                    "bg-emerald-950 text-emerald-400 border-emerald-800";
                if (item.status === "IN_PROGRESS")
                  badgeColor =
                    "bg-purple-950 text-purple-400 border-purple-800 animate-pulse";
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

                    {(item.status === "ACTIVE" || item.status === "IN_PROGRESS") && (
                       item.venue_lat != null ? (
                         <MysteryNavigationScreen
                           challenge={item}
                           currentUserId={user?.id || ''}
                           onOpenSafety={() => {
                             setSafetyChallengeId(item.id);
                             setSafetyPartnerId(isSender ? item.receiver_id : item.sender_id);
                             setSafetyPartnerName(partnerName);
                             setIsSafetyOpen(true);
                           }}
                           onOpenRating={() => {
                             setSafetyChallengeId(item.id);
                             setSafetyPartnerId(isSender ? item.receiver_id : item.sender_id);
                             setSafetyPartnerName(partnerName);
                             setIsRatingOpen(true);
                           }}
                         />
                       ) : (
                         item.status === "ACTIVE" && (
                           <button
                             onClick={() => setSelectedChallengeForVenue(item.id)}
                             className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                           >
                             <MapPin className="w-4 h-4" />
                             Set Designated Meeting Point & Schedule
                           </button>
                         )
                       )
                     )}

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
                               setSafetyChallengeId(item.id);
                               setSafetyPartnerId(isSender ? item.receiver_id : item.sender_id);
                               setSafetyPartnerName(partnerName);
                               setIsRatingOpen(true);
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
      )}

      <MysteryVenuePickerModal
        isOpen={selectedChallengeForVenue !== null}
        onClose={() => setSelectedChallengeForVenue(null)}
        challengeId={selectedChallengeForVenue || ''}
        onConfirm={(data) => selectedChallengeForVenue && setMeetingPointMutation.mutate({ id: selectedChallengeForVenue, data })}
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
        challengeId={safetyChallengeId || ''}
        partnerId={safetyPartnerId || ''}
        partnerName={safetyPartnerName || 'Partner'}
      />
    </div>
  );
};


