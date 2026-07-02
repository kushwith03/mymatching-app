import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { blockUser, reportUser } from '@/features/dating/api/datingApi';
import { Ban, CheckCircle2, Flag, Loader2 } from 'lucide-react';

interface BlockReportSectionProps {
  partnerId: string;
  partnerName?: string;
  setErrorMsg: (msg: string | null) => void;
}

export const BlockReportSection: React.FC<BlockReportSectionProps> = ({ partnerId, partnerName, setErrorMsg }) => {
  const queryClient = useQueryClient();
  const [reportReason, setReportReason] = useState('');
  const [reportCategory, setReportCategory] = useState<'HARASSMENT' | 'SPAM' | 'SAFETY' | 'NO_SHOW' | 'OTHER'>('SAFETY');
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);
  const [blockSuccess, setBlockSuccess] = useState<string | null>(null);

  const blockMutation = useMutation({
    mutationFn: () => blockUser(partnerId),
    onSuccess: () => {
      setBlockSuccess('User has been blocked. They will no longer appear in your discovery feed.');
      queryClient.invalidateQueries({ queryKey: ['datingMatches'] });
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to block user');
    },
  });

  const reportMutation = useMutation({
    mutationFn: () => reportUser({
      reported_user_id: partnerId,
      category: reportCategory,
      reason: reportReason,
    }),
    onSuccess: () => {
      setReportSuccess('Your report has been logged and sent to the moderation desk.');
      setReportReason('');
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to submit report');
    },
  });

  return (
    <div className="border-t border-surface-dim pt-5 space-y-4">
      <h4 className="text-sm font-bold text-white flex items-center gap-2">
        <Ban className="w-4 h-4 text-red-400" />
        Moderate Participant: {partnerName || 'Partner'}
      </h4>

      {blockSuccess ? (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {blockSuccess}
        </div>
      ) : (
        <button
          onClick={() => {
            if (confirm(`Are you sure you want to block ${partnerName || 'this user'}? This will immediately end matches and chats.`)) {
              blockMutation.mutate();
            }
          }}
          disabled={blockMutation.isPending}
          className="w-full py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 hover:text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
        >
          {blockMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ban className="w-3.5 h-3.5" />}
          Block {partnerName || 'Partner'}
        </button>
      )}

      {reportSuccess ? (
        <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {reportSuccess}
        </div>
      ) : (
        <div className="bg-surface shadow-sm border border-surface-dim p-4 rounded-xl space-y-3">
          <h5 className="text-xs font-bold text-text-secondary flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-amber-400" />
            File Safety Report
          </h5>
          <div className="space-y-1">
            <label className="text-[11px] text-text-secondary">Report Category</label>
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value as any)}
              className="w-full bg-canvas border border-surface-dim rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]"
            >
              <option value="SAFETY">Safety Concerns / Harassment</option>
              <option value="NO_SHOW">No-Show / Late Arrival</option>
              <option value="SPAM">Fake Profile / Spam</option>
              <option value="OTHER">Other Issues</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-text-secondary">Reason / Details</label>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Please provide specific details for the moderation team..."
              className="w-full h-16 bg-canvas border border-surface-dim rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B] resize-none"
            />
          </div>
          <button
            onClick={() => reportMutation.mutate()}
            disabled={reportReason.length < 5 || reportMutation.isPending}
            className="w-full py-2 bg-canvas hover:bg-slate-700 text-text-primary font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {reportMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Flag className="w-3.5 h-3.5" />}
            Submit Report to Admin
          </button>
        </div>
      )}
    </div>
  );
};
