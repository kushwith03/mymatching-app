import React from "react";
import { ShieldCheck, MapPin, Award, UserCheck, Heart } from "lucide-react";
import { CandidateProfile } from "@/lib/datingApi";

interface ProfileCardProps {
  profile: CandidateProfile;
  onInfoClick?: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  onInfoClick,
}) => {
  const distanceKm = profile.distance_meters
    ? (profile.distance_meters / 1000).toFixed(1)
    : "< 1";

  const getTierBadge = (tier: number) => {
    switch (tier) {
      case 3:
        return {
          label: "Tier 3 • Vetted Leader",
          bg: "bg-[#064E3B]",
          text: "text-white",
        };
      case 2:
        return {
          label: "Tier 2 • ID Verified",
          bg: "bg-emerald-100 dark:bg-emerald-900/40",
          text: "text-[#064E3B] dark:text-emerald-300",
        };
      default:
        return {
          label: "Tier 1 • Reliable Member",
          bg: "bg-slate-100 dark:bg-slate-800",
          text: "text-slate-600 dark:text-slate-300",
        };
    }
  };

  const tierInfo = getTierBadge(profile.identity_tier || 1);

  return (
    <div className="relative w-full max-w-sm mx-auto h-[520px] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-b from-surface to-surface-dim border border-surface-dim flex flex-col justify-between transition-all duration-300 hover:shadow-[0_20px_50px_rgba(6,78,59,0.15)] group select-none">
      {/* Background visual placeholder gradient / Avatar simulation */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#064E3B]/80 via-[#064E3B]/40 to-emerald-900/90 z-0 flex items-center justify-center overflow-hidden">
        <div className="w-48 h-48 rounded-full bg-white/10 backdrop-blur-3xl flex items-center justify-center border border-white/20 shadow-inner">
          <span className="text-7xl font-extrabold text-white tracking-wider uppercase drop-shadow-lg">
            {(profile.display_name || profile.username || "?").slice(0, 2)}
          </span>
        </div>
        {/* Subtle decorative background blur elements */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-400/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-teal-400/20 rounded-full blur-2xl" />
      </div>

      {/* Top badges bar */}
      <div className="relative z-10 p-5 flex items-center justify-between gap-2">
        <div
          className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md backdrop-blur-md ${tierInfo.bg} ${tierInfo.text}`}
        >
          <ShieldCheck size={14} className="shrink-0" />
          <span>{tierInfo.label}</span>
        </div>

        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[#064E3B] dark:text-emerald-400 px-3 py-1.5 rounded-full text-xs font-black tracking-wide flex items-center gap-1 shadow-md border border-emerald-500/20">
          <Award size={14} className="text-amber-500" />
          <span>RS {profile.reliability_score || 100}</span>
        </div>
      </div>

      {/* Bottom Glass Overlay with Profile Info */}
      <div className="relative z-10 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl p-6 border-t border-white/20 dark:border-slate-800 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {profile.display_name || profile.username}
            </h2>
            <UserCheck
              size={18}
              className="text-[#064E3B] dark:text-emerald-400 shrink-0"
            />
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            <MapPin size={13} className="text-emerald-600" />
            <span>{distanceKm} km away</span>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed min-h-[3rem]">
          {profile.bio ||
            "No bio provided yet. Committed to high reliability and real-world connections."}
        </p>

        {/* Mutual interests or trust indicators */}
        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B] dark:text-emerald-400 flex items-center gap-1">
            <Heart size={12} className="fill-current" /> Trust Engine Verified
          </span>

          {onInfoClick && (
            <button
              onClick={onInfoClick}
              type="button"
              className="text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[#064E3B] dark:hover:text-emerald-400 underline underline-offset-4 transition-colors"
            >
              Full Profile & Stats →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
