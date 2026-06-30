import { useState } from "react";
import { Award, History, Flag } from "lucide-react";
import ScoreHistoryModal from "./ScoreHistoryModal";

interface ReliabilityScoreCardProps {
  scoreBase: number;
  userId: string;
  onReportClick: () => void;
}

export default function ReliabilityScoreCard({
  scoreBase,
  userId,
  onReportClick,
}: ReliabilityScoreCardProps) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return (
    <div className="order-2 lg:col-span-5 space-y-6 lg:space-y-8">
      <div className="bg-primary rounded-2xl lg:rounded-[32px] p-6 lg:p-10 text-white shadow-elevation-2 space-y-6 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-[9px] lg:text-[10px] font-black text-white/40 uppercase tracking-widest">
              Reliability Score
            </p>
            <p className="text-4xl lg:text-5xl font-black tracking-tighter mt-1">
              {scoreBase}
              <span className="text-base opacity-30 ml-2">/ 1000</span>
            </p>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-1000"
              style={{ width: `${(scoreBase / 1000) * 100}%` }}
            />
          </div>
          <p className="text-[9px] lg:text-[10px] font-medium text-white/60 leading-relaxed uppercase tracking-wider">
            This user's reliability score reflects their past activity
            participation.
          </p>
        </div>
        <Award
          className="absolute -right-8 -bottom-8 text-white/[0.03] rotate-12"
          size={160}
        />
      </div>

      <div className="flex flex-col gap-3 lg:gap-4">
        <button
          onClick={() => setIsHistoryOpen(true)}
          className="w-full py-4 bg-surface border border-surface-dim text-text-primary rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-elevation-1 hover:bg-canvas transition-all flex items-center justify-center gap-3"
        >
          <History size={16} className="text-text-secondary" />
          Score Breakdown & History
        </button>
        <button
          onClick={onReportClick}
          className="w-full py-4 bg-surface border border-destructive-red/20 text-destructive-red rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-elevation-1 hover:bg-destructive-red/5 transition-all flex items-center justify-center gap-3"
        >
          <Flag size={16} className="text-destructive-red/60" />
          Report Profile
        </button>
      </div>

      <ScoreHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        userId={userId}
      />
    </div>
  );
}
