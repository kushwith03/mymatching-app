import React, { useState, useEffect } from "react";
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
import { useQuery } from "@tanstack/react-query";
import {
  DatingProfile,
  getDatingProfile,
  createDatingProfile,
  initDatingChatRoom,
  getDatingUnreadCount,
} from "@/lib/datingApi";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { SwipeScreen } from "./components/SwipeScreen";
import { MatchScreen } from "./components/MatchScreen";
import { FiltersModal } from "./components/FiltersModal";
import { DatingChatScreen } from "./components/DatingChatScreen";
import { MysteryChallengeScreen } from "./components/MysteryChallengeScreen";

export const DatingHome: React.FC = () => {
  const [profile, setProfile] = useState<DatingProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "discover" | "mystery" | "matches" | "messages"
  >("discover");

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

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

  const { user, setUser } = useAuthStore();

  // Onboarding form state
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState<
    "MALE" | "FEMALE" | "NON_BINARY" | "OTHER"
  >("MALE");
  const [interestedIn, setInterestedIn] = useState<
    ("MALE" | "FEMALE" | "NON_BINARY" | "OTHER")[]
  >(["FEMALE"]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verification progress state
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [verifyingSelfie, setVerifyingSelfie] = useState(false);

  const phoneVerified = !!user?.phone_number || !!user?.verifications_status?.phone_verified;
  const selfieVerified = !!user?.verifications_status?.selfie_verified || !!user?.verification_details?.status;
  const ageVerified = (!!user?.verifications_status?.age_verified && user?.verifications_status?.age_verified) || ageConfirmed;

  const canCreateProfile = phoneVerified && selfieVerified && ageVerified && guidelinesAccepted;

  useEffect(() => {
    const fetchProfileAndMe = async () => {
      try {
        api.get("/auth/me").then((res) => {
          if (res.data?.user) setUser(res.data.user);
        }).catch(() => {});
        const data = await getDatingProfile();
        setProfile(data);
      } catch (err) {
        console.error("Error fetching dating profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileAndMe();
  }, [setUser]);

  const handleVerifySelfie = async () => {
    setVerifyingSelfie(true);
    try {
      await api.post("/auth/verify-identity/selfie");
      const res = await api.get("/auth/me");
      if (res.data?.user) setUser(res.data.user);
    } catch (err) {
      console.error("Failed to verify selfie liveness", err);
    } finally {
      setVerifyingSelfie(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreateProfile) return;
    setCreating(true);
    setError(null);
    try {
      const newProfile = await createDatingProfile({
        bio,
        gender,
        interested_in: interestedIn,
        min_age_preference: 18,
        max_age_preference: 50,
        max_distance_km: 25,
        is_mystery_opt_in: true,
        min_required_rs: 4.0,
        community_guidelines_accepted: guidelinesAccepted,
        age_confirmed: ageVerified,
      });
      setProfile(newProfile);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "Failed to create dating profile",
      );
    } finally {
      setCreating(false);
    }
  };

  const toggleInterestedIn = (
    g: "MALE" | "FEMALE" | "NON_BINARY" | "OTHER",
  ) => {
    if (interestedIn.includes(g)) {
      if (interestedIn.length > 1)
        setInterestedIn(interestedIn.filter((item) => item !== g));
    } else {
      setInterestedIn([...interestedIn, g]);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Initializing Trust Engine...
        </p>
      </div>
    );
  }

  // Onboarding screen if profile doesn't exist
  if (!profile) {
    return (
      <div className="max-w-xl mx-auto py-8 px-4 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Banner */}
          <div className="bg-gradient-to-r from-[#064E3B] via-emerald-800 to-teal-900 p-8 text-white text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto shadow-lg border border-white/20">
              <Heart size={32} className="text-emerald-300 fill-current" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              Enable Romantic Connections
            </h1>
            <p className="text-xs text-emerald-200 max-w-sm mx-auto leading-relaxed">
              Activate your Romantic Intent on your Universal Profile. Real-world connections backed by our Trust Engine and guaranteed low no-show rates.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleCreateProfile} className="p-8 space-y-6">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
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
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                      }`}
                    >
                      {g}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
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
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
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
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                Short Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Share your favorite real-world activities (e.g. coffee chats, tennis, art walks)..."
                className="w-full p-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
              />
            </div>

            {/* Verification Progress Component */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={20} className="text-[#064E3B] dark:text-emerald-400" />
                  <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 tracking-wider">
                    Trust Lifecycle Verification Progress
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#064E3B] dark:text-emerald-300">
                  {[phoneVerified, selfieVerified, ageVerified, guidelinesAccepted].filter(Boolean).length} / 4 Steps
                </span>
              </div>

              <div className="space-y-3">
                {/* 1. Phone Verification */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-semibold">
                    <Phone size={16} className={phoneVerified ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                    <span>Phone Verification</span>
                  </div>
                  {phoneVerified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      Verified ✔
                    </span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400 font-bold">Pending linking</span>
                  )}
                </div>

                {/* 2. Live Selfie Verification */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-semibold">
                    <Camera size={16} className={selfieVerified ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                    <span>Live Selfie Verification (Liveness Detection)</span>
                  </div>
                  {selfieVerified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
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
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-semibold">
                    <CheckCircle2 size={16} className={ageVerified ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                    <span>Age Confirmation (18+)</span>
                  </div>
                  {user?.verifications_status?.age_verified ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      Verified ✔
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAgeConfirmed(!ageConfirmed)}
                      className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 font-bold"
                    >
                      {ageConfirmed ? <CheckSquare size={16} className="text-[#064E3B] dark:text-emerald-400" /> : <Square size={16} />}
                      <span>I confirm I am 18+</span>
                    </button>
                  )}
                </div>

                {/* 4. Community Guidelines */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-semibold">
                    <ShieldCheck size={16} className={guidelinesAccepted ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                    <span>Accept Dating Community Guidelines</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuidelinesAccepted(!guidelinesAccepted)}
                    className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 font-bold"
                  >
                    {guidelinesAccepted ? <CheckSquare size={16} className="text-[#064E3B] dark:text-emerald-400" /> : <Square size={16} />}
                    <span>I Accept</span>
                  </button>
                </div>
              </div>

              {!canCreateProfile && (
                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium pt-2 border-t border-slate-200 dark:border-slate-700">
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
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Dating & Connections
              </h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#064E3B] dark:text-emerald-300 font-extrabold uppercase tracking-wider border border-emerald-300 dark:border-emerald-800">
                Intent Active
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-0.5">
              <ShieldCheck size={14} className="text-[#064E3B]" /> Universal Profile • Trust Engine Active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 flex-1 sm:flex-initial">
            <button
              onClick={() => setActiveTab("discover")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex-1 sm:flex-initial text-center ${
                activeTab === "discover"
                  ? "bg-white dark:bg-slate-900 text-[#064E3B] dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Discovery
            </button>
            <button
              onClick={() => setActiveTab("mystery")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex-1 sm:flex-initial text-center flex items-center justify-center gap-1.5 ${
                activeTab === "mystery"
                  ? "bg-white dark:bg-slate-900 text-[#064E3B] dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <Sparkles size={14} className="text-emerald-500" /> Mystery
            </button>
            <button
              onClick={() => setActiveTab("matches")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex-1 sm:flex-initial text-center ${
                activeTab === "matches"
                  ? "bg-white dark:bg-slate-900 text-[#064E3B] dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Matches
            </button>
            <button
              onClick={() => {
                setSelectedRoomId(null);
                setActiveTab("messages");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex-1 sm:flex-initial text-center relative flex items-center justify-center gap-1.5 ${
                activeTab === "messages"
                  ? "bg-white dark:bg-slate-900 text-[#064E3B] dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <MessageCircle size={14} /> Messages
              {unreadCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setIsFiltersOpen(true)}
            className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-sm transition-transform active:scale-95"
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
        profile={profile}
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        onUpdated={(updated) => setProfile(updated)}
      />
    </div>
  );
};
