import React, { useState, useEffect } from "react";
import { Heart, MessageCircle, ShieldCheck, Award } from "lucide-react";
import { DatingMatch, getDatingMatches } from "@/lib/datingApi";

interface MatchScreenProps {
  onStartChat?: (matchId: string) => void;
}

export const MatchScreen: React.FC<MatchScreenProps> = ({ onStartChat }) => {
  const [matches, setMatches] = useState<DatingMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const data = await getDatingMatches();
        setMatches(data);
      } catch (err) {
        console.error("Failed to load dating matches", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-3">
        <div className="w-8 h-8 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Loading Mutual Matches...
        </p>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-surface-dim rounded-3xl border border-surface space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#064E3B]/10 flex items-center justify-center text-[#064E3B] mx-auto">
          <Heart size={32} />
        </div>
        <h3 className="text-lg font-black text-slate-800 dark:text-white">
          No matches yet
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          When you and another member mutually like each other on the Swipe
          Screen, your connection will appear here ready for real-world
          activities.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto py-2">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#064E3B] dark:text-emerald-400 flex items-center gap-1.5">
          <Heart size={16} className="fill-current" /> Mutual Matches (
          {matches.length})
        </h2>
        <span className="text-xs font-semibold text-slate-400">
          Verified by Trust Engine
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map((m) => {
          const partner = m.partner;
          if (!partner) return null;

          return (
            <div
              key={m.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-lg transition-all flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#064E3B] to-emerald-800 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-inner">
                  {(partner.display_name || partner.username || "?")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white truncate text-base flex items-center gap-1.5">
                    {partner.display_name || partner.username}
                    <ShieldCheck
                      size={15}
                      className="text-[#064E3B] dark:text-emerald-400 shrink-0"
                    />
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-emerald-100 dark:bg-emerald-950/60 text-[#064E3B] dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1">
                      <Award size={11} className="text-amber-500" /> RS{" "}
                      {partner.reliability_score || 100}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Tier {partner.identity_tier || 1}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => (onStartChat ? onStartChat(m.id) : null)}
                  className="p-2.5 rounded-xl bg-[#064E3B] text-white hover:bg-emerald-900 shadow-md transition-transform active:scale-95"
                  title="Message Partner"
                >
                  <MessageCircle size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
