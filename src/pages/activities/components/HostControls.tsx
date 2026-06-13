import { Users, CheckCircle } from 'lucide-react';

interface HostControlsProps {
  activityData: any;
  participantsData: any[];
  attendanceListData: any[];
  onTransition: (data: { participationId: string, status: string }) => void;
  onHostConfirm: (attendanceId: string) => void;
}

export default function HostControls({ 
  activityData, 
  participantsData, 
  attendanceListData, 
  onTransition, 
  onHostConfirm 
}: HostControlsProps) {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 pt-12 border-t border-gray-100">
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-foreground uppercase tracking-tight">Organizer Control</h2>
        <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-50">Operational Management Dashboard</p>
      </div>

      <section className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
            <Users size={18} /> Participation Registry
          </h3>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-trust-blue">
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-trust-green" /> Approved: {activityData.approved_count}</span>
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500" /> Waitlist: {activityData.waitlist_count}</span>
          </div>
        </div>
        <div className="divide-y divide-gray-50">
          {Array.isArray(participantsData) && participantsData.length > 0 ? (
            participantsData.map((p: any) => (
              <div key={p.id} className="p-8 flex items-center justify-between hover:bg-gray-50/30 transition-colors group">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-lg bg-trust-green flex items-center justify-center text-white font-black text-lg shadow-sm transition-transform group-hover:scale-105 uppercase">
                    {p.display_name?.slice(0, 2) || p.username?.slice(0, 2) || '??'}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-lg font-black text-foreground uppercase tracking-tight leading-none">{p.display_name || 'Anonymous'}</p>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">@{p.username || 'user'}</p>
                    <div className="flex items-center gap-3 pt-2">
                      <span className="text-[10px] font-black text-trust-green uppercase tracking-widest bg-trust-green/5 px-2 py-0.5 rounded">RS: {parseFloat(p.reliability_score || 5.0).toFixed(2)}</span>
                      <span className="text-gray-200">/</span>
                      <span className="text-[10px] font-black text-trust-blue uppercase tracking-widest">{p.status}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  {p.status === 'PENDING' && (
                    <>
                      <button 
                        onClick={() => onTransition({ participationId: p.id, status: 'REJECT' })}
                        className="px-6 py-3 text-xs font-black text-trust-red hover:bg-trust-red/5 rounded-lg transition-all uppercase tracking-widest border border-transparent hover:border-trust-red/20"
                      >
                        Reject
                      </button>
                      <button 
                        onClick={() => onTransition({ participationId: p.id, status: 'APPROVE' })}
                        className="px-6 py-3 text-xs font-black text-white bg-trust-green rounded-lg hover:opacity-90 transition-all shadow-xl shadow-trust-green/20 uppercase tracking-widest"
                      >
                        Approve
                      </button>
                    </>
                  )}
                  {p.status === 'APPROVED' && (
                    <button 
                      onClick={() => onTransition({ participationId: p.id, status: 'WAITLIST' })}
                      className="px-6 py-3 text-xs font-black text-trust-blue hover:bg-gray-100 rounded-lg transition-all uppercase tracking-widest border border-gray-100"
                    >
                      Waitlist
                    </button>
                  )}
                  {p.status === 'WAITLISTED' && (
                    <button 
                      onClick={() => onTransition({ participationId: p.id, status: 'APPROVE' })}
                      className="px-6 py-3 text-xs font-black text-trust-green hover:bg-trust-green/5 rounded-lg transition-all uppercase tracking-widest border border-trust-green/10"
                    >
                      Grant Access
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-20 text-center text-trust-blue font-black uppercase tracking-[0.2em] opacity-30 italic">
              Zero Participant Requests
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 bg-gray-50/50">
           <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
            <CheckCircle size={18} /> Verification Queue
          </h3>
          <p className="text-[10px] text-trust-blue font-black uppercase tracking-widest mt-1 opacity-60">Manual Attendance Override Registry</p>
        </div>
        <div className="divide-y divide-gray-50">
          {Array.isArray(attendanceListData) && attendanceListData.length > 0 ? (
            attendanceListData.map((a: any) => (
              <div key={a.id} className="p-8 flex items-center justify-between hover:bg-gray-50/30 transition-colors">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center text-trust-blue font-black text-lg border border-gray-200">
                    {a.display_name?.slice(0, 2).toUpperCase() || '??'}
                  </div>
                  <div className="space-y-1">
                    <p className="text-lg font-black text-foreground uppercase tracking-tight">{a.display_name}</p>
                    <div className="flex items-center gap-3">
                      {a.status === 'PENDING' ? (
                        <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">Waiting for Sync</span>
                      ) : (
                        <span className="text-[10px] font-black uppercase text-trust-green bg-trust-green/5 px-2 py-0.5 rounded border border-trust-green/10">{a.status.replace('_', ' ')}</span>
                      )}
                      {a.check_in_method && (
                        <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">via {a.check_in_method}</span>
                      )}
                    </div>
                  </div>
                </div>

                {a.status !== 'HOST_CONFIRMED' && (
                  <button 
                    onClick={() => onHostConfirm(a.id)}
                    className="px-6 py-3 text-xs font-black text-trust-green border-2 border-trust-green/10 hover:bg-trust-green hover:text-white transition-all uppercase tracking-widest rounded-lg shadow-sm"
                  >
                    Verify Presence
                  </button>
                )}
                {a.status === 'HOST_CONFIRMED' && (
                  <div className="flex items-center gap-2 text-trust-green font-black text-xs uppercase tracking-widest px-6">
                    <CheckCircle size={16} /> Verified
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-20 text-center text-trust-blue font-black uppercase tracking-[0.2em] opacity-30 italic">
              Queue Empty
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
