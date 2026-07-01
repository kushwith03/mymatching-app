import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  RevealStage,
  getPartnerPhotoReveal,
  confirmMysteryVenue,
  simulateGpsCheckIn,
} from "@/lib/datingApi";
import {
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Lock,
  Loader2,
  Eye,
  Navigation,
} from "lucide-react";

interface ProgressiveRevealCardProps {
  challengeId: string;
  category: string;
  status: string;
}

export const ProgressiveRevealCard: React.FC<ProgressiveRevealCardProps> = ({
  challengeId,
  category,
  status,
}) => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["partnerPhotoReveal", challengeId],
    queryFn: () => getPartnerPhotoReveal(challengeId),
    enabled: status === "ACTIVE" || status === "COMPLETED",
  });

  const confirmVenueMutation = useMutation({
    mutationFn: () => confirmMysteryVenue(challengeId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["partnerPhotoReveal", challengeId],
      });
      queryClient.invalidateQueries({ queryKey: ["mysteryHistory"] });
    },
  });

  const gpsCheckInMutation = useMutation({
    mutationFn: () => simulateGpsCheckIn(challengeId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["partnerPhotoReveal", challengeId],
      });
      queryClient.invalidateQueries({ queryKey: ["mysteryHistory"] });
    },
  });

  if (status !== "ACTIVE" && status !== "COMPLETED") {
    return null;
  }

  if (isLoading) {
    return (
      <div className="bg-slate-950/80 border border-surface-dim rounded-2xl p-6 flex items-center justify-center gap-3 text-text-secondary text-xs">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
        Decrypting Trust Engine reveal state...
      </div>
    );
  }

  if (!data) return null;

  const revealStage: RevealStage = data.reveal_stage || "BLUR_20";
  const is100 = revealStage === "REVEAL_100";
  const is50 = revealStage === "BLUR_50";
  const is20 = revealStage === "BLUR_20";

  let blurClass = "blur-[24px] scale-110 opacity-80";
  if (is50) blurClass = "blur-[12px] scale-105 opacity-90";
  if (is100) blurClass = "blur-none scale-100 opacity-100";

  const defaultAvatar =
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80";
  const photoUrl = data.photo_url || defaultAvatar;

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-900/50 rounded-2xl overflow-hidden shadow-xl animate-fadeIn">
      {/* SVG Noise Filter Header Definition */}
      <svg className="hidden">
        <filter id={`anti-deblur-noise-${challengeId}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </svg>

      {/* Header Badge */}
      <div className="bg-emerald-950/80 px-4 py-3 border-b border-emerald-900/40 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          Progressive Face Reveal
        </div>
        <span className="bg-surface shadow-sm text-text-secondary font-mono px-2 py-0.5 rounded border border-surface-dim text-[11px]">
          {is100
            ? "100% UNLOCKED"
            : is50
              ? "50% VENUE CONFIRMED"
              : "20% ACCEPTED"}
        </span>
      </div>

      <div className="p-5 flex flex-col md:flex-row items-center gap-6">
        {/* Secure Image Container */}
        <div
          className="relative w-44 h-44 rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/30 shadow-inner flex-shrink-0 select-none"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Anti-Download / Anti-Screenshot Transparent Guard Overlay */}
          <div
            className="absolute inset-0 z-20 cursor-default bg-transparent"
            onContextMenu={(e) => e.preventDefault()}
            title={
              is100
                ? data.partner_name
                : "Face reveal tied to meetup milestones"
            }
          />

          {/* SVG Noise Overlay for Blurred States */}
          {!is100 && (
            <div
              className="absolute inset-0 z-10 pointer-events-none opacity-40 mix-blend-overlay"
              style={{ filter: `url(#anti-deblur-noise-${challengeId})` }}
            />
          )}

          {/* Lock Icon Overlay when blurred */}
          {!is100 && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/30 backdrop-blur-[1px] pointer-events-none text-white">
              <Lock className="w-8 h-8 text-emerald-400 drop-shadow-md mb-1 animate-pulse" />
              <span className="text-[10px] font-extrabold tracking-widest uppercase bg-surface shadow-sm px-2 py-0.5 rounded border border-surface-dim">
                {is50 ? "50% Clarity" : "20% Clarity"}
              </span>
            </div>
          )}

          <img
            src={photoUrl}
            alt="Partner Mystery Profile"
            draggable={false}
            className={`w-full h-full object-cover transition-all duration-1000 ease-in-out pointer-events-none ${blurClass}`}
          />
        </div>

        {/* Milestone Tracker & Action Triggers */}
        <div className="flex-1 space-y-4 w-full">
          <div>
            <h4 className="text-lg font-extrabold text-white flex items-center gap-2">
              {data.partner_name}
              <span className="text-xs font-normal text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                {category} Date
              </span>
            </h4>
            <p className="text-xs text-text-secondary mt-1">
              To guarantee physical safety and prevent no-shows, profile clarity
              unlocks progressively as you complete verification checkpoints.
            </p>
          </div>

          {/* Milestone Progress Bar */}
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div
              className={`p-2 rounded-xl border text-[11px] font-bold transition ${is20 || is50 || is100 ? "bg-emerald-950/80 border-emerald-600 text-emerald-300" : "bg-surface shadow-sm border-surface-dim text-text-secondary"}`}
            >
              <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
              Accepted
              <div className="text-[9px] text-emerald-400/80 font-normal">
                20% Reveal
              </div>
            </div>

            <div
              className={`p-2 rounded-xl border text-[11px] font-bold transition ${is50 || is100 ? "bg-emerald-950/80 border-emerald-600 text-emerald-300" : "bg-surface shadow-sm border-surface-dim text-text-secondary"}`}
            >
              <MapPin className="w-4 h-4 mx-auto mb-1 text-amber-400" />
              Venue Confirmed
              <div className="text-[9px] text-text-secondary font-normal">
                50% Reveal
              </div>
            </div>

            <div
              className={`p-2 rounded-xl border text-[11px] font-bold transition ${is100 ? "bg-emerald-950/80 border-emerald-600 text-emerald-300" : "bg-surface shadow-sm border-surface-dim text-text-secondary"}`}
            >
              <Eye className="w-4 h-4 mx-auto mb-1 text-blue-400" />
              GPS Check-In
              <div className="text-[9px] text-text-secondary font-normal">
                100% Reveal
              </div>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          {!is100 && (
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              {is20 && (
                <button
                  onClick={() => confirmVenueMutation.mutate()}
                  disabled={confirmVenueMutation.isPending}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {confirmVenueMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  Confirm Meetup Venue (Unlock 50%)
                </button>
              )}

              {(is20 || is50) && (
                <button
                  onClick={() => gpsCheckInMutation.mutate()}
                  disabled={gpsCheckInMutation.isPending}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {gpsCheckInMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4" />
                  )}
                  Simulate GPS Arrival (Unlock 100%)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
