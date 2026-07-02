import React from 'react';
import { Navigation, Clock, ShieldAlert } from 'lucide-react';
import { MysteryChallenge } from '@/features/dating/api/datingApi';

interface MysteryNavigationHeaderProps {
  challenge: MysteryChallenge;
  isInProgress: boolean;
  onOpenSafety?: () => void;
}

export const MysteryNavigationHeader: React.FC<MysteryNavigationHeaderProps> = ({
  challenge,
  isInProgress,
  onOpenSafety,
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-surface-dim pb-4">
      <div>
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
          <Navigation className="w-4 h-4 animate-bounce" />
          Live Trust Perimeter Navigation
        </div>
        <h4 className="text-lg font-extrabold text-white mt-0.5 flex items-center gap-2">
          {challenge.venue_name || 'Designated Meeting Point'}
          {isInProgress && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] px-2 py-0.5 rounded font-mono uppercase">
              Challenge In Progress
            </span>
          )}
        </h4>
      </div>

      <div className="flex items-center gap-2 self-stretch sm:self-auto">
        {challenge.scheduled_at && (
          <div className="flex items-center gap-1.5 text-xs text-text-secondary bg-surface shadow-sm px-3 py-1.5 rounded-xl border border-surface-dim">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Scheduled: {new Date(challenge.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}
        {onOpenSafety && (
          <button
            onClick={onOpenSafety}
            className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            title="Emergency SOS & Safety Center"
          >
            <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
            SOS
          </button>
        )}
      </div>
    </div>
  );
};
