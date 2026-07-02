import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitChallengeRating } from '@/features/dating/api/datingApi';
import { ShieldCheck, Star, AlertTriangle, Loader2, CheckCircle2, HeartHandshake } from 'lucide-react';

interface PostChallengeRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  challengeId: string;
  partnerId: string;
  partnerName: string;
}

export const PostChallengeRatingModal: React.FC<PostChallengeRatingModalProps> = ({
  isOpen,
  onClose,
  challengeId,
  partnerId,
  partnerName,
}) => {
  const queryClient = useQueryClient();
  const [safetyRating, setSafetyRating] = useState<number>(5);
  const [trustRating, setTrustRating] = useState<number>(5);
  const [comments, setComments] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rateMutation = useMutation({
    mutationFn: () => submitChallengeRating(challengeId, {
      ratee_id: partnerId,
      safety_rating: safetyRating,
      trust_rating: trustRating,
      comments: comments || undefined,
    }),
    onSuccess: () => {
      setSuccessMsg('Thank you! Your verified trust rating has been recorded.');
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      setTimeout(() => {
        onClose();
      }, 1500);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to submit rating');
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="bg-slate-950 border border-surface-dim rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center mx-auto text-emerald-400">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-white">Rate Your Mystery Meetup</h3>
          <p className="text-xs text-text-secondary">
            Help maintain MyMatching&apos;s Trust Engine (<span className="text-emerald-400 font-bold">&lt; 5% no-show rate</span>). Your ratings directly impact {partnerName}&apos;s Reliability Score.
          </p>
        </div>

        {successMsg ? (
          <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-center text-xs font-bold flex flex-col items-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            {successMsg}
          </div>
        ) : (
          <div className="space-y-5">
            {errorMsg && (
              <div className="bg-red-950/80 border border-red-800 p-3 rounded-xl text-xs text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Safety Rating */}
            <div className="space-y-2 bg-surface shadow-sm p-4 rounded-xl border border-surface-dim">
              <div className="flex justify-between items-center text-xs font-bold text-text-primary">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Physical Safety & Comfort
                </span>
                <span className="text-emerald-400">{safetyRating}/5</span>
              </div>
              <div className="flex justify-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSafetyRating(star)}
                    className={`p-1.5 rounded transition ${star <= safetyRating ? 'text-amber-400 scale-110' : 'text-text-primary'}`}
                  >
                    <Star className="w-6 h-6 fill-current" />
                  </button>
                ))}
              </div>
              {safetyRating <= 2 && (
                <p className="text-[11px] text-red-400 font-medium text-center">
                  ⚠️ Low safety rating flags this user for immediate 24/7 Moderation Review.
                </p>
              )}
            </div>

            {/* Trust & Punctuality Rating */}
            <div className="space-y-2 bg-surface shadow-sm p-4 rounded-xl border border-surface-dim">
              <div className="flex justify-between items-center text-xs font-bold text-text-primary">
                <span>Reliability & Punctuality</span>
                <span className="text-emerald-400">{trustRating}/5</span>
              </div>
              <div className="flex justify-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setTrustRating(star)}
                    className={`p-1.5 rounded transition ${star <= trustRating ? 'text-amber-400 scale-110' : 'text-text-primary'}`}
                  >
                    <Star className="w-6 h-6 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-secondary">Confidential Feedback (Optional)</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Share venue ambiance, punctuality details, or verification feedback..."
                className="w-full h-20 bg-surface shadow-sm border border-surface-dim rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-surface shadow-sm hover:bg-canvas text-text-secondary font-bold text-xs rounded-xl transition"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => rateMutation.mutate()}
                disabled={rateMutation.isPending}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-1.5"
              >
                {rateMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Verified Rating
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
