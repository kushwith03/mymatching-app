import React from "react";
import { Flame, ShieldAlert } from "lucide-react";

interface MysteryChallengeScreenHeaderProps {
  activeTab: "NEW" | "INVITATIONS" | "HISTORY";
  setActiveTab: (tab: "NEW" | "INVITATIONS" | "HISTORY") => void;
  invitations: any[] | undefined;
  onOpenSafety: () => void;
}

export const MysteryChallengeScreenHeader: React.FC<
  MysteryChallengeScreenHeaderProps
> = ({ activeTab, setActiveTab, invitations, onOpenSafety }) => {
  return (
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
            Skip traditional swiping. Select an activity category, let our algorithm match you
            with a high-trust partner, and unlock stage-by-stage venues.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={onOpenSafety}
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
  );
};
