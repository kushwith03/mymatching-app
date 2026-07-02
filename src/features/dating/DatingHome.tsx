import React, { useState } from "react";
import {
  Heart,
  Sliders,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  getDatingProfile,
  initDatingChatRoom,
} from "@/features/dating/api/datingApi";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { SwipeScreen } from "./components/SwipeScreen";
import { MatchScreen } from "./components/MatchScreen";
import { FiltersModal } from "./components/FiltersModal";
import { MysteryChallengeScreen } from "./components/MysteryChallengeScreen";
import { DatingGuidelinesModal } from "./components/DatingGuidelinesModal";
import { DatingOnboardingForm } from "./components/DatingOnboardingForm";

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

  const [activeTab, setActiveTab] = useState<
    "discover" | "mystery" | "matches"
  >("discover");

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);

  const handleStartChat = async (matchId: string) => {
    try {
      const roomId = await initDatingChatRoom(matchId);
      navigate(`/messages/dm/${roomId}`);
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
    return <DatingOnboardingForm />;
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
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Dating & Connections
              </h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] font-extrabold uppercase tracking-wider border border-emerald-300">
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
                  ? "bg-white text-[#064E3B] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Discovery
            </button>
            <button
              onClick={() => setActiveTab("mystery")}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center flex items-center justify-center gap-1.5 ${
                activeTab === "mystery"
                  ? "bg-white text-[#064E3B] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles size={14} className="text-emerald-500" /> Mystery
            </button>
            <button
              onClick={() => setActiveTab("matches")}
              className={`whitespace-nowrap shrink-0 snap-start px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all flex-1 sm:flex-initial text-center ${
                activeTab === "matches"
                  ? "bg-white text-[#064E3B] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Matches
            </button>
          </div>

          <button
            onClick={() => setIsFiltersOpen(true)}
            className="shrink-0 p-3 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm transition-transform active:scale-95"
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
        ) : (
          <MatchScreen onStartChat={handleStartChat} />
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
