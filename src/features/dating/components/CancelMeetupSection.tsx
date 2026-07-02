import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelChallenge } from '@/features/dating/api/datingApi';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

interface CancelMeetupSectionProps {
  activeChallengeId: string;
  partnerName?: string;
  setErrorMsg: (msg: string | null) => void;
}

export const CancelMeetupSection: React.FC<CancelMeetupSectionProps> = ({ activeChallengeId, partnerName, setErrorMsg }) => {
  const queryClient = useQueryClient();
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  const cancelMutation = useMutation({
    mutationFn: () => cancelChallenge(activeChallengeId, cancelReason),
    onSuccess: (res) => {
      setCancelSuccess(res.message || 'Challenge cancelled successfully.');
      setCancelReason('');
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      queryClient.invalidateQueries({ queryKey: ['mysteryInvitations'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to cancel meetup');
    },
  });

  return (
    <div className="border-t border-surface-dim pt-5 space-y-4">
      <h4 className="text-sm font-bold text-white flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-500" />
        Cancel Active Meetup
      </h4>

      {cancelSuccess ? (
        <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {cancelSuccess}
        </div>
      ) : (
        <div className="bg-surface shadow-sm border border-surface-dim p-4 rounded-xl space-y-3">
          <p className="text-[11px] text-text-secondary leading-relaxed">
            ⚠️ Cancelling a meetup will instantly notify {partnerName || 'your partner'}. If you report a <strong>no-show or fake check-in</strong>, the system will apply a Reliability Score penalty to their account.
          </p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Why are you cancelling? (e.g. Partner never showed up, fake location coordinates, plans changed...)"
            className="w-full h-16 bg-canvas border border-surface-dim rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B] resize-none"
          />
          <button
            onClick={() => cancelMutation.mutate()}
            disabled={!cancelReason || cancelMutation.isPending}
            className="w-full py-2 bg-amber-600/90 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {cancelMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            Confirm Cancellation
          </button>
        </div>
      )}
    </div>
  );
};
