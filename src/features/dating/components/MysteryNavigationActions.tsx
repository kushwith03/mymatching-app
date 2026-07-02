import React from 'react';
import { Loader2, ShieldCheck, PartyPopper, Star } from 'lucide-react';
import { UseMutationResult } from '@tanstack/react-query';

interface MysteryNavigationActionsProps {
  isCompleted: boolean;
  isInProgress: boolean;
  userPos: [number, number] | null;
  venuePos: [number, number];
  checkInMutation: UseMutationResult<any, any, [number, number], unknown>;
  completeMutation: UseMutationResult<any, any, void, unknown>;
  onOpenRating?: () => void;
}

export const MysteryNavigationActions: React.FC<MysteryNavigationActionsProps> = ({
  isCompleted,
  isInProgress,
  userPos,
  venuePos,
  checkInMutation,
  completeMutation,
  onOpenRating,
}) => {
  return (
    <>
      {!isCompleted && (
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {!isInProgress && (
            <>
              <button
                onClick={() => userPos ? checkInMutation.mutate(userPos) : checkInMutation.mutate(venuePos)}
                disabled={checkInMutation.isPending}
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {checkInMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Verify 100m GPS Arrival (Unlock 100% Reveal)
              </button>

              <button
                onClick={() => checkInMutation.mutate(venuePos)}
                disabled={checkInMutation.isPending}
                className="px-3 py-3 bg-canvas hover:bg-slate-700 text-text-secondary font-bold text-xs rounded-xl transition"
                title="Simulate GPS check-in at exact venue coordinates for demonstration"
              >
                Demo GPS Check-In
              </button>
            </>
          )}

          {isInProgress && (
            <button
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              {completeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <PartyPopper className="w-4 h-4" />}
              Complete Mystery Challenge
            </button>
          )}
        </div>
      )}

      {(isCompleted || completeMutation.isSuccess) && onOpenRating && (
        <button
          onClick={onOpenRating}
          className="w-full px-4 py-3.5 bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 animate-bounce"
        >
          <Star className="w-4 h-4 fill-current text-amber-300" />
          Submit Verified Safety & Trust Rating
        </button>
      )}
    </>
  );
};
