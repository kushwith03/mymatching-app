import { ShieldCheck, ShieldAlert } from 'lucide-react';
import CheckInControl from '../CheckInControl';

interface ParticipantSidebarProps {
  activityData: any;
  isHost: boolean;
  status?: string;
  hasRestriction: boolean;
  participationData?: any;
  onRequestAccess: () => void;
  onCancelRequest: () => void;
  onAbortActivity?: () => void;
  activityId: string;
}

export default function ParticipantSidebar({
  activityData,
  isHost,
  status,
  hasRestriction,
  participationData,
  onRequestAccess,
  onCancelRequest,
  onAbortActivity,
  activityId
}: ParticipantSidebarProps) {
  return (
    <div className="col-span-12 lg:col-span-4 bg-gray-50/30 border-l border-gray-100 min-h-[calc(100vh-80px)]">
      <div className="p-12 space-y-10 sticky top-24">
        
        <section className="p-10 bg-white border border-gray-200 rounded-lg shadow-2xl shadow-black/[0.03] space-y-10">
          <div className="space-y-3">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Marketplace Capacity</p>
             <div className="flex items-end justify-between">
                <p className="text-5xl font-black text-foreground tracking-tighter leading-none">
                  {activityData.approved_count}
                  <span className="text-2xl text-gray-200 font-bold ml-1"> / {activityData.max_participants}</span>
                </p>
                <div className="text-right">
                   <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded leading-none">{activityData.waitlist_count} Waitlisted</p>
                </div>
             </div>
             <div className="h-5 bg-gray-50 rounded-full border border-gray-100 overflow-hidden p-1">
                <div 
                  className="h-full bg-trust-green rounded-full transition-all duration-1000 shadow-sm"
                  style={{ width: `${Math.min(100, (activityData.approved_count / activityData.max_participants) * 100)}%` }}
                />
             </div>
          </div>

          {!isHost && (
            <div className="space-y-6">
              {!status ? (
                <button 
                  onClick={onRequestAccess}
                  disabled={hasRestriction}
                  className="w-full bg-trust-green text-white py-6 rounded-lg font-black shadow-2xl shadow-trust-green/30 hover:opacity-90 active:scale-[0.98] transition-all text-xl uppercase tracking-[0.1em] disabled:opacity-50 disabled:bg-gray-400"
                >
                  {hasRestriction ? 'Account Locked' : 'Request Access'}
                </button>
              ) : (
                <button 
                  onClick={onCancelRequest}
                  className="w-full border-2 border-gray-200 text-trust-blue py-6 rounded-lg font-black hover:bg-gray-50 transition-all text-xl uppercase tracking-[0.1em]"
                >
                  {status === 'APPROVED' ? 'Withdraw Participation' : 'Revoke Request'}
                </button>
              )}

              {hasRestriction && (
                <div className="p-6 bg-red-50 border border-red-100 rounded-lg flex gap-4 text-trust-red animate-in zoom-in duration-300">
                  <ShieldAlert size={28} className="shrink-0" />
                  <p className="text-xs font-black leading-relaxed uppercase tracking-tight">
                    Participation restricted by integrity protocol. Check trust dashboard for details.
                  </p>
                </div>
              )}
            </div>
          )}

          {isHost && (
            <div className="grid grid-cols-1 gap-4">
              <button className="w-full bg-trust-blue text-white py-6 rounded-lg font-black shadow-xl hover:opacity-90 transition-all text-lg uppercase tracking-widest">
                Update Registry
              </button>
              <button 
                onClick={onAbortActivity}
                className="w-full border-2 border-trust-red/10 text-trust-red py-4 rounded-lg font-black hover:bg-trust-red/5 transition-all text-sm uppercase tracking-widest"
              >
                Abort Activity
              </button>
            </div>
          )}

          <div className="pt-8 border-t border-gray-100">
             <div className="flex gap-4 text-trust-blue bg-gray-50/50 p-6 rounded-lg">
               <ShieldCheck size={24} className="text-trust-green shrink-0" />
               <p className="text-[10px] font-black uppercase tracking-widest leading-loose opacity-70">
                 MyMatching Protocol: Automated penalty enforcement active. Every no-show is logged to the reputation registry.
               </p>
             </div>
          </div>
        </section>

        <CheckInControl activityId={activityId} isHost={isHost} />
      </div>
    </div>
  );
}
