import React, { useState } from "react";
import {
  Heart,
  Sliders,
  ShieldCheck,
  UserPlus,
  MessageCircle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Camera,
  CheckSquare,
  Square,
  Phone,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  getDatingProfile,
  initDatingChatRoom,
  getDatingUnreadCount,
} from "@/lib/datingApi";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { useDatingOnboarding } from "./hooks/useDatingOnboarding";
import { SwipeScreen } from "./components/SwipeScreen";
import { MatchScreen } from "./components/MatchScreen";
import { FiltersModal } from "./components/FiltersModal";
import { DatingChatScreen } from "./components/DatingChatScreen";
import { MysteryChallengeScreen } from "./components/MysteryChallengeScreen";
import { DatingGuidelinesModal } from "./components/DatingGuidelinesModal";

export const DatingHome: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const { data: profile, isLoading: loading } = useQuery({
    queryKey: ['dating-profile'],
    queryFn: async () => {
      try {
        api.get("/auth/me").then((res) => {
          if (res.data?.user) setUser(res.data.user);
        }).catch(() => {});
        return await getDatingProfile();
      } catch (error: any) {
         if (error.response?.status === 404) return null;
         throw error;
      }
    },
    retry: false,
  });

  const {
    bio,
    setBio,
    gender,
    setGender,
    interestedIn,
    toggleInterestedIn,
    creating,
    error,
    ageConfirmed,
    setAgeConfirmed,
    guidelinesAccepted,
    setGuidelinesAccepted,
    verifyingSelfie,
    handleVerifySelfie,
    phoneVerified,
    selfieVerified,
    ageVerified,
    canCreateProfile,
    handleCreateProfile,
    user,
  } = useDatingOnboarding(() => {
    // Automatically uses new profile due to query update
  });

  const [activeTab, setActiveTab] = useState<
    "discover" | "mystery" | "matches" | "messages"
  >("discover");

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["dating-unread-count"],
    queryFn: getDatingUnreadCount,
    refetchInterval: 15000,
  });

  const handleStartChat = async (matchId: string) => {
    try {
      const roomId = await initDatingChatRoom(matchId);
      setSelectedRoomId(roomId);
      setActiveTab("messages");
    } catch (err) {
      console.error("Failed to init chat room", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Initializing Trust Engine...
        </p>
      </div>
    );
  }

  // Onboarding screen if profile doesn't exist
  if (!profile) {
    return (
      <div className="w-full h-full p-0 animate-fade-in flex flex-col">
        <div className="bg-surface flex-1 overflow-hidden flex flex-col md:flex-row min-h-[calc(100vh)]">
          {/* Left Column: Pitch & Trust Engine Explanation */}
          <div className="md:w-5/12 bg-gradient-to-br from-[#064E3B] via-emerald-800 to-teal-950 p-10 lg:p-14 text-white flex flex-col justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10 space-y-8">
              <div className="w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                <Heart size={40} className="text-emerald-300 fill-current" />
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                  Enable Romantic connections
                </h1>
                <p className="text-emerald-100/90 text-sm lg:text-base leading-relaxed max-w-sm">
                  Activate your Romantic Intent on your Universal Profile.
                  Experience real-world connections backed by our Trust Engine,
                  guaranteeing a <strong>&lt; 5% no-show rate</strong>.
                </p>
              </div>

              <div className="pt-8 space-y-4 border-t border-white/10">
                <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
                  <ShieldCheck size={20} className="text-emerald-300" /> Identity Verified
                </div>
                <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
                  <Sparkles size={20} className="text-emerald-300" /> Curated Mystery Dates
                </div>
                <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
                  <CheckCircle2 size={20} className="text-emerald-300" /> Escrow-Backed Commitment
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Onboarding Form */}
          <div className="md:w-7/12 bg-surface p-6 lg:p-12 overflow-y-auto custom-scrollbar flex flex-col justify-center">
            <div className="max-w-xl mx-auto w-full">
              <div className="mb-8">
                <h2 className="text-3xl font-black text-text-primary tracking-tight">
                  Dating & Connections
                </h2>
                <p className="text-sm text-text-secondary mt-2">
                  Complete these steps to unlock discovery.
                </p>
              </div>
          <form onSubmit={handleCreateProfile} className="p-8 space-y-6">
            {error && (
              <div className="p-3 bg-red-50  border border-red-200  text-red-600  text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700  uppercase">
                My Gender Identity
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["MALE", "FEMALE", "NON_BINARY", "OTHER"] as const).map(
                  (g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        gender === g
                          ? "bg-[#064E3B] text-white border-[#064E3B] shadow-md"
                          : "bg-slate-50  border-slate-200  text-slate-600  hover:bg-slate-100"
                      }`}
                    >
                      {g}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700  uppercase">
                Interested In
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["MALE", "FEMALE", "NON_BINARY", "OTHER"] as const).map(
                  (g) => {
                    const selected = interestedIn.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleInterestedIn(g)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          selected
                            ? "bg-[#064E3B] text-white border-[#064E3B] shadow-md"
                            : "bg-slate-50  border-slate-200  text-slate-600  hover:bg-slate-100"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700  uppercase">
                Short Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Share your favorite real-world activities (e.g. coffee chats, tennis, art walks)..."
                className="w-full p-3 text-sm rounded-xl border border-slate-200  bg-slate-50  focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
              />
            </div>

            {/* Verification Progress Component */}
            <div className="p-5 rounded-2xl bg-slate-50  border border-slate-200  space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200  pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={20} className="text-[#064E3B] " />
                  <span className="text-xs font-black uppercase text-slate-800  tracking-wider">
                    Trust Lifecycle Verification Progress
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100  text-[#064E3B] ">
                  {[phoneVerified, selfieVerified, ageVerified, guidelinesAccepted].filter(Boolean).length} / 4 Steps
                </span>
              </div>

              <div className="space-y-3">
                {/* 1. Phone Verification */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700  font-semibold">
                    <Phone size={16} className={phoneVerified ? "text-emerald-600 " : "text-text-secondary"} />
                    <span>Phone Verification</span>
                  </div>
                  {phoneVerified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 ">
                      <CheckCircle2 className="text-emerald-500 w-6 h-6" />
                    </span>
                  ) : (
                    <button 
                      onClick={() => navigate('/profile')}
                      className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
                    >
                      Verify
                    </button>
                  )}
                </div>

                {/* 2. Live Selfie Verification */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700  font-semibold">
                    <Camera size={16} className={selfieVerified ? "text-emerald-600 " : "text-text-secondary"} />
                    <span>Live Selfie Verification (Liveness Detection)</span>
                  </div>
                  {selfieVerified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 ">
                      Verified ✔
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleVerifySelfie}
                      disabled={verifyingSelfie}
                      className="px-3 py-1 rounded-lg bg-[#064E3B] hover:bg-emerald-800 text-white font-bold transition-all"
                    >
                      {verifyingSelfie ? "Checking..." : "Verify Selfie"}
                    </button>
                  )}
                </div>

                {/* 3. Age Confirmation */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700  font-semibold">
                    <CheckCircle2 size={16} className={ageVerified ? "text-emerald-600 " : "text-text-secondary"} />
                    <span>Age Confirmation (18+)</span>
                  </div>
                  {user?.verifications_status?.age_verified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 ">
                      Verified ✔
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAgeConfirmed(!ageConfirmed)}
                      className="flex items-center gap-1.5 text-slate-600  hover:text-slate-900 font-bold"
                    >
                      {ageConfirmed ? <CheckSquare size={16} className="text-[#064E3B] " /> : <Square size={16} />}
                      <span>I confirm I am 18+</span>
                    </button>
                  )}
                </div>

                {/* 4. Community Guidelines */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700  font-semibold">
                    <ShieldCheck size={16} className={guidelinesAccepted ? "text-emerald-600 " : "text-text-secondary"} />
                    <span>Accept Dating Community Guidelines</span>
                    <button
                      type="button"
                      onClick={() => setIsGuidelinesModalOpen(true)}
                      className="text-[#064E3B] underline hover:text-emerald-700 ml-1"
                    >
                      (View Draft)
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuidelinesAccepted(!guidelinesAccepted)}
                    className="flex items-center gap-1.5 text-slate-600  hover:text-slate-900 font-bold"
                  >
                    {guidelinesAccepted ? <CheckSquare size={16} className="text-[#064E3B] " /> : <Square size={16} />}
                    <span>I Accept</span>
                  </button>
                </div>
              </div>

              {!canCreateProfile && (
                <div className="flex items-center gap-2 text-xs text-amber-600  font-medium pt-2 border-t border-slate-200 ">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>Please complete all 4 verification progress steps above to activate your profile.</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={creating || !canCreateProfile}
              className="w-full py-4 rounded-2xl bg-[#064E3B] text-white font-black text-sm hover:bg-emerald-900 shadow-xl shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UserPlus size={18} />{" "}
              {creating ? "Enabling Romantic Connections..." : "Enable Romantic Connections"}
            </button>
          </form>
        </div>
      </div>
      </div>
      </div>
    );
  }

  // Active Hub
  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-surface to-surface-dim border border-surface shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#064E3B] text-white flex items-center justify-center shadow-md">
            <Heart size={24} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-slate-900  tracking-tight">
                Dating & Connections
              </h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100  text-[#064E3B]  font-extrabold uppercase tracking-wider border border-emerald-300 ">
                Intent Active
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-0.5">
              <ShieldCheck size={14} className="text-[#064E3B]" /> Universal Profile • Trust Engine Active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 flex-1 sm:flex-initial overflow-x-auto no-scrollbar snap-x">
            <button
              onClick={() => setActiveTab("discover")}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center ${
                activeTab === "discover"
                  ? "bg-white  text-[#064E3B]  shadow-sm"
                  : "text-slate-600  hover:text-slate-900"
              }`}
            >
              Discovery
            </button>
            <button
              onClick={() => setActiveTab("mystery")}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center flex items-center justify-center gap-1.5 ${
                activeTab === "mystery"
                  ? "bg-white  text-[#064E3B]  shadow-sm"
                  : "text-slate-600  hover:text-slate-900"
              }`}
            >
              <Sparkles size={14} className="text-emerald-500" /> Mystery
            </button>
            <button
              onClick={() => setActiveTab("matches")}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center ${
                activeTab === "matches"
                  ? "bg-white  text-[#064E3B]  shadow-sm"
                  : "text-slate-600  hover:text-slate-900"
              }`}
            >
              Matches
            </button>
            <button
              onClick={() => {
                setSelectedRoomId(null);
                setActiveTab("messages");
              }}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center relative flex items-center justify-center gap-1.5 ${
                activeTab === "messages"
                  ? "bg-white  text-[#064E3B]  shadow-sm"
                  : "text-slate-600  hover:text-slate-900"
              }`}
            >
              <MessageCircle size={14} /> Messages
              {unreadCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow ml-1">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setIsFiltersOpen(true)}
            className="shrink-0 p-3 rounded-2xl bg-white  border border-slate-200  text-slate-700  hover:bg-slate-50 shadow-sm transition-transform active:scale-95"
            title="Dating Preferences"
          >
            <Sliders size={18} />
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="pt-2">
        {activeTab === "discover" ? (
          <SwipeScreen onMatchCreated={() => setActiveTab("matches")} />
        ) : activeTab === "mystery" ? (
          <MysteryChallengeScreen />
        ) : activeTab === "matches" ? (
          <MatchScreen onStartChat={handleStartChat} />
        ) : (
          <DatingChatScreen
            initialRoomId={selectedRoomId}
            onSelectRoom={(id) => setSelectedRoomId(id)}
          />
        )}
      </div>

      {/* Filters Modal */}
      <FiltersModal
        profile={profile!}
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        onUpdated={(updated) => queryClient.setQueryData(['dating-profile'], updated)}
      />

      <DatingGuidelinesModal
        isOpen={isGuidelinesModalOpen}
        onClose={() => setIsGuidelinesModalOpen(false)}
      />
    </div>
  );
};
