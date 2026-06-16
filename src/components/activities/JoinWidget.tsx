import { ShieldCheck, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface JoinWidgetProps {
  activityData: any;
  status?: string;
  hasRestriction: boolean;
  canRequest: boolean;
  meetsScoreReq: boolean;
  meetsTierReq: boolean;
  getRequirementLabel: () => string | null;
  onJoin: () => void;
  onWithdraw: () => void;
  onCheckIn?: () => void;
}

export default function JoinWidget({
  activityData,
  status,
  hasRestriction,
  canRequest,
  meetsScoreReq,
  meetsTierReq,
  getRequirementLabel,
  onJoin,
  onWithdraw,
  onCheckIn,
}: JoinWidgetProps) {
  const navigate = useNavigate();
  const spotsLeft = activityData.max_participants - activityData.approved_count;
  const isTier0 = getRequirementLabel() === 'Verify Mobile to Join';

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 shadow-soft-xl space-y-6 lg:space-y-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />
      
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Participation</p>
          <p className="text-xl lg:text-2xl font-bold text-gray-900">
            {activityData.is_free ? 'Free' : 'Self-Paid'}
          </p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Availability</p>
          <p className={cn(
            "text-base lg:text-lg font-bold uppercase",
            spotsLeft <= 3 ? "text-orange-600" : "text-gray-900"
          )}>
            {spotsLeft} spots left
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Join Requirements Display */}
        {(activityData.min_reliability_score > 0 || activityData.require_identity_tier > 0) && (
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Host Requirements</p>
            <div className="flex flex-wrap gap-2">
              {activityData.min_reliability_score > 0 && (
                <div className={cn(
                  "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                  meetsScoreReq ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-red-50 text-red-600"
                )}>
                  <Star size={10} className={meetsScoreReq ? "fill-[#064E3B]" : "fill-red-600"} />
                  RS {activityData.min_reliability_score}+
                </div>
              )}
              {activityData.require_identity_tier > 0 && (
                <div className={cn(
                  "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                  meetsTierReq ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-red-50 text-red-600"
                )}>
                  <ShieldCheck size={10} />
                  {activityData.require_identity_tier === 2 ? 'Gov ID' : 'Phone'} Verified
                </div>
              )}
            </div>
          </div>
        )}

        {!status ? (
          <button 
            onClick={() => isTier0 ? navigate('/verify-identity') : onJoin()}
            disabled={hasRestriction || activityData.status !== 'OPEN' || (!canRequest && !isTier0)}
            className="w-full py-4 bg-[#064E3B] text-white rounded-xl lg:rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:grayscale"
          >
            {activityData.status === 'FULL' ? 'Activity Full' : getRequirementLabel() || 'Request to Join'}
          </button>
        ) : (
          <div className="space-y-4">
            <div className={cn(
              "p-4 rounded-xl lg:rounded-2xl text-center border font-bold uppercase text-[9px] lg:text-[10px] tracking-widest",
              status === 'APPROVED' ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
              status === 'PENDING' ? "bg-amber-50 border-amber-100 text-amber-700" :
              status === 'EXPIRED' ? "bg-red-50 border-red-100 text-red-600" :
              "bg-gray-100 border-gray-200 text-gray-500"
            )}>
              Status: {status}
            </div>
            {(status === 'PENDING' || status === 'APPROVED') && (
              <div className="flex flex-col lg:flex-row items-center gap-3 w-full">
                {status === 'APPROVED' && onCheckIn && (
                  <button 
                    onClick={onCheckIn}
                    className="flex-1 w-full py-3 bg-[#064E3B] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#064E3B]/90 transition-colors"
                  >
                    Check In
                  </button>
                )}
                <button 
                  onClick={onWithdraw}
                  className="flex-1 w-full py-3 border border-red-100 text-red-600 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 transition-colors"
                >
                  {status === 'APPROVED' ? 'Withdraw Participation' : 'Cancel Request'}
                </button>
              </div>
            )}
          </div>
        )}
        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl lg:rounded-2xl border border-gray-100">
          <ShieldCheck size={16} className="text-[#064E3B] shrink-0 mt-0.5" />
          <p className="text-[10px] text-gray-500 font-medium leading-relaxed uppercase tracking-tighter">
            Your trust score will be shared with the host. Higher scores get priority access.
          </p>
        </div>
      </div>
    </div>
  );
}
