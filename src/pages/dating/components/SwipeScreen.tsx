import React, { useState, useEffect } from "react";
import {
  Heart,
  X,
  Star,
  RefreshCw,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import {
  CandidateProfile,
  DatingMatch,
  discoverCandidates,
  swipeCandidate,
} from "@/lib/datingApi";
import { ProfileCard } from "./ProfileCard";
import { ProfileDetailsModal } from "./ProfileDetailsModal";
import { useSocket } from "@/hooks/useSocket";

interface SwipeScreenProps {
  onMatchCreated?: () => void;
}

export const SwipeScreen: React.FC<SwipeScreenProps> = ({ onMatchCreated }) => {
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedProfile, setSelectedProfile] =
    useState<CandidateProfile | null>(null);
  const [swipeAnimation, setSwipeAnimation] = useState<
    "left" | "right" | "up" | null
  >(null);
  const [newMatch, setNewMatch] = useState<DatingMatch | null>(null);
  const socket = useSocket();

  const fetchDeck = async () => {
    setLoading(true);
    try {
      // Get GPS coords if available, otherwise default fallback
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const data = await discoverCandidates({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
            setCandidates(data);
            setCurrentIndex(0);
            setLoading(false);
          },
          async () => {
            const data = await discoverCandidates({
              latitude: 0,
              longitude: 0,
            });
            setCandidates(data);
            setCurrentIndex(0);
            setLoading(false);
          },
        );
      } else {
        const data = await discoverCandidates({ latitude: 0, longitude: 0 });
        setCandidates(data);
        setCurrentIndex(0);
        setLoading(false);
      }
    } catch (err) {
      console.error("Failed to discover dating candidates", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeck();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleMutualMatch = (data: { match: DatingMatch }) => {
      setNewMatch(data.match);
      if (onMatchCreated) onMatchCreated();
    };
    socket.on("dating:mutual_match", handleMutualMatch);
    return () => {
      socket.off("dating:mutual_match", handleMutualMatch);
    };
  }, [socket, onMatchCreated]);

  const handleSwipe = async (action: "LIKE" | "PASS" | "SUPER_LIKE") => {
    const current = candidates[currentIndex];
    if (!current || swipeAnimation !== null) return;

    if (action === "LIKE") setSwipeAnimation("right");
    else if (action === "PASS") setSwipeAnimation("left");
    else setSwipeAnimation("up");

    setTimeout(async () => {
      try {
        const res = await swipeCandidate(current.user_id, action);
        if (res.isMutual && res.match) {
          setNewMatch(res.match);
          if (onMatchCreated) onMatchCreated();
        }
      } catch (err) {
        console.error("Swipe action failed", err);
      } finally {
        setSwipeAnimation(null);
        setCurrentIndex((prev) => prev + 1);
      }
    }, 350);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[520px] space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider animate-pulse">
          Finding verified real-world matches...
        </p>
      </div>
    );
  }

  const currentCandidate = candidates[currentIndex];

  if (!currentCandidate) {
    return (
      <div className="flex flex-col items-center justify-center h-[520px] max-w-sm mx-auto p-8 rounded-3xl bg-surface-dim border border-surface text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 rounded-full bg-[#064E3B]/10 flex items-center justify-center text-[#064E3B] mx-auto">
          <Sparkles size={32} />
        </div>
        <h3 className="text-xl font-black text-slate-800 dark:text-white">
          You caught up!
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          There are no more candidates within your current trust radius and
          preferences. Check back soon or broaden your search criteria.
        </p>
        <button
          onClick={fetchDeck}
          className="px-6 py-3 rounded-xl bg-[#064E3B] text-white font-bold text-sm flex items-center gap-2 shadow-lg hover:bg-emerald-900 transition-all mx-auto"
        >
          <RefreshCw size={16} /> Refresh Discovery Deck
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      {/* Mutual Match Popup */}
      {newMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="bg-gradient-to-b from-[#064E3B] to-emerald-950 p-8 rounded-3xl max-w-md w-full text-center text-white space-y-6 shadow-2xl border border-emerald-400/30">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto text-amber-400 animate-bounce">
              <Sparkles size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black tracking-tight">
                It&apos;s a Mutual Match!
              </h2>
              <p className="text-sm text-emerald-200">
                You and{" "}
                <strong className="text-white">
                  {newMatch.partner?.display_name ||
                    newMatch.partner?.username ||
                    "this member"}
                </strong>{" "}
                both liked each other. The Trust Engine guarantees safe
                communication.
              </p>
            </div>
            <div className="pt-4 flex flex-col gap-3">
              <button
                onClick={() => setNewMatch(null)}
                className="w-full py-3.5 rounded-xl bg-white text-[#064E3B] font-black text-sm hover:bg-emerald-50 transition-transform active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} /> View in Matches Tab
              </button>
              <button
                onClick={() => setNewMatch(null)}
                className="w-full py-3 rounded-xl bg-black/30 text-white font-bold text-xs hover:bg-black/50"
              >
                Keep Swiping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Card Container */}
      <div
        className={`w-full transition-all duration-300 transform ${
          swipeAnimation === "left"
            ? "-translate-x-full rotate-[-15deg] opacity-0"
            : swipeAnimation === "right"
              ? "translate-x-full rotate-[15deg] opacity-0"
              : swipeAnimation === "up"
                ? "-translate-y-full opacity-0"
                : "translate-x-0 rotate-0 opacity-100"
        }`}
      >
        <ProfileCard
          profile={currentCandidate}
          onInfoClick={() => setSelectedProfile(currentCandidate)}
        />
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-center gap-6 mt-8">
        <button
          onClick={() => handleSwipe("PASS")}
          disabled={swipeAnimation !== null}
          className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 shadow-xl border border-red-100 dark:border-red-900/30 flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50"
          title="Pass"
        >
          <X size={26} strokeWidth={3} />
        </button>

        <button
          onClick={() => handleSwipe("SUPER_LIKE")}
          disabled={swipeAnimation !== null}
          className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/50 shadow-xl border border-amber-100 dark:border-amber-900/30 flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50"
          title="Super Like"
        >
          <Star size={22} className="fill-current" />
        </button>

        <button
          onClick={() => handleSwipe("LIKE")}
          disabled={swipeAnimation !== null}
          className="w-14 h-14 rounded-full bg-[#064E3B] text-white hover:bg-emerald-900 shadow-xl shadow-emerald-900/30 flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50"
          title="Like"
        >
          <Heart size={26} className="fill-current" />
        </button>
      </div>

      <ProfileDetailsModal
        profile={selectedProfile}
        onClose={() => setSelectedProfile(null)}
        onLike={() => handleSwipe("LIKE")}
        onPass={() => handleSwipe("PASS")}
      />
    </div>
  );
};
