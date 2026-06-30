import React from "react";
import { X, ShieldCheck, Award, UserCheck, MapPin, Heart } from "lucide-react";
import { CandidateProfile } from "@/lib/datingApi";

interface ProfileDetailsModalProps {
  profile: CandidateProfile | null;
  onClose: () => void;
  onLike?: () => void;
  onPass?: () => void;
}

export const ProfileDetailsModal: React.FC<ProfileDetailsModalProps> = ({
  profile,
  onClose,
  onLike,
  onPass,
}) => {
  if (!profile) return null;

  const distanceKm = profile.distance_meters
    ? (profile.distance_meters / 1000).toFixed(1)
    : "< 1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="relative h-40 bg-gradient-to-r from-[#064E3B] to-emerald-800 p-6 flex items-end justify-between text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center text-3xl font-extrabold shadow-lg">
              {(profile.display_name || profile.username || "?")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-black flex items-center gap-2">
                {profile.display_name || profile.username}
                <UserCheck size={20} className="text-emerald-300" />
              </h2>
              <p className="text-xs text-emerald-200 flex items-center gap-1 mt-1">
                <MapPin size={13} /> {distanceKm} km away • @{profile.username}
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-100">
          {/* Trust Engine Metrics */}
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#064E3B] dark:text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck size={16} /> MyMatching Trust Engine Stats
            </h3>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  Reliability Score
                </span>
                <div className="text-xl font-black text-[#064E3B] dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                  <Award size={18} className="text-amber-500" />
                  <span>{profile.reliability_score || 100}</span>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  Verification Level
                </span>
                <div className="text-lg font-black text-slate-800 dark:text-slate-200 mt-0.5">
                  Tier {profile.identity_tier || 1} Verified
                </div>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              About Me
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
              {profile.bio ||
                "No bio provided yet. Looking to connect for real-world activities with high commitment."}
            </p>
          </div>

          {/* Preferences info */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Dating Preferences
            </h4>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Gender: {profile.gender}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Min Partner RS: {profile.min_required_rs}+
              </span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        {(onLike || onPass) && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            {onPass && (
              <button
                onClick={() => {
                  onPass();
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl font-bold text-sm bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors"
              >
                Pass
              </button>
            )}
            {onLike && (
              <button
                onClick={() => {
                  onLike();
                  onClose();
                }}
                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-[#064E3B] text-white hover:bg-emerald-900 shadow-lg shadow-emerald-900/20 flex items-center gap-2 transition-transform active:scale-95"
              >
                <Heart size={16} className="fill-current" /> Like Profile
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
