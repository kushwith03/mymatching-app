import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface MysteryNavigationStatusesProps {
  myArrival: string | Date | null | undefined;
  partnerArrival: string | Date | null | undefined;
  isInProgress: boolean;
}

export const MysteryNavigationStatuses: React.FC<MysteryNavigationStatusesProps> = ({
  myArrival,
  partnerArrival,
  isInProgress,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="bg-surface shadow-sm border border-surface-dim p-3.5 rounded-xl flex items-center justify-between text-xs">
        <span className="text-text-secondary font-semibold">Your Arrival Status</span>
        {myArrival ? (
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Verified Arrived
          </span>
        ) : (
          <span className="text-amber-400 font-semibold">En Route...</span>
        )}
      </div>

      <div className="bg-surface shadow-sm border border-surface-dim p-3.5 rounded-xl flex items-center justify-between text-xs">
        <span className="text-text-secondary font-semibold">Partner Arrival</span>
        {isInProgress || partnerArrival ? (
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Partner Arrived
          </span>
        ) : (
          <span className="text-text-secondary font-semibold">Waiting at venue...</span>
        )}
      </div>
    </div>
  );
};
