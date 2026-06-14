import { 
  Users, CheckCircle, MessageSquare, ShieldCheck, 
  MapPin, Clock, Edit3, Smartphone, X, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface HostControlsProps {
  activityData: any;
  participantsData: any[];
  onTransition: (data: { participationId: string, status: string }) => void;
}

export default function HostControls({ 
  activityData, 
  participantsData, 
  onTransition 
}: HostControlsProps) {
  
  const pendingRequests = participantsData.filter(p => p.status === 'PENDING');
  const approvedGuests = participantsData.filter(p => p.status === 'APPROVED');

  const startTime = new Date(activityData.start_time);

  return (
    <div className="grid grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Left Column: Management Area (Vetting + Guests) */}
      <div className="col-span-12 lg:col-span-8 space-y-12">
        
        {/* 1. Page Header Summary */}
        <div className="flex items-center justify-between bg-white border border-[#E5E7EB] rounded-[32px] p-8 shadow-soft">
           <div className="space-y-1">
             <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">Manage Activity</h2>
             <p className="text-sm font-medium text-gray-500">{activityData.title}</p>
           </div>
           <div className="px-5 py-2 bg-[#064E3B]/5 border border-[#064E3B]/10 rounded-2xl">
              <p className="text-[10px] font-black text-[#064E3B] uppercase tracking-widest">
                Active • {activityData.approved_count}/{activityData.max_participants} Spots Filled
              </p>
           </div>
        </div>

        {/* 2. Pending Requests (The Vetting Queue) */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-gray-400 px-2">
            <Users size={18} />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Vetting Queue ({pendingRequests.length})</h3>
          </div>
          
          <div className="space-y-4">
            {pendingRequests.length > 0 ? pendingRequests.map((p: any) => (
              <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-[32px] p-8 shadow-soft hover:shadow-soft-lg transition-all flex flex-col md:flex-row gap-8 items-start">
                
                {/* Left: Identity */}
                <div className="flex items-center gap-5 shrink-0 min-w-[200px]">
                   <div className="w-16 h-16 rounded-full bg-gray-50 border-2 border-white shadow-md flex items-center justify-center text-[#064E3B] font-bold text-xl uppercase">
                     {p.display_name?.slice(0, 1) || 'U'}
                   </div>
                   <div className="space-y-1">
                     <p className="text-base font-bold text-gray-900 uppercase tracking-tight">{p.display_name}</p>
                     <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#064E3B]/5 rounded-md border border-[#064E3B]/10">
                        <span className="text-[10px] font-black text-[#064E3B]">Score: {Math.round(p.reliability_score * 200)}</span>
                     </div>
                     <div className="flex items-center gap-2 pt-1 opacity-40">
                        <ShieldCheck size={12} className="text-[#064E3B]" />
                        <Smartphone size={12} className="text-[#064E3B]" />
                     </div>
                   </div>
                </div>

                {/* Center: Message of Intent */}
                <div className="flex-1 bg-gray-50/50 rounded-2xl p-6 border border-gray-100">
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Message of Intent</p>
                   <p className="text-sm text-gray-600 font-medium italic leading-relaxed">
                     "{p.join_message || "No message provided. User is interested in joining your activity."}"
                   </p>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-col gap-3 shrink-0 self-center">
                   <button 
                     onClick={() => onTransition({ participationId: p.id, status: 'APPROVE' })}
                     className="px-8 py-3 bg-[#064E3B] text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#064E3B]/10 hover:opacity-90 transition-all active:scale-95"
                   >
                     Approve
                   </button>
                   <button 
                     onClick={() => onTransition({ participationId: p.id, status: 'REJECT' })}
                     className="px-8 py-3 bg-white text-gray-400 border border-gray-200 rounded-xl font-bold text-xs uppercase tracking-widest hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all active:scale-95"
                   >
                     Decline
                   </button>
                </div>
              </div>
            )) : (
              <div className="py-20 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[32px] shadow-sm">
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No pending join requests</p>
              </div>
            )}
          </div>
        </section>

        {/* 3. Approved Guest List */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-gray-400 px-2">
            <CheckCircle size={18} />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Guest List ({approvedGuests.length})</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedGuests.map((p: any) => (
              <Link to={`/profile/${p.username}`} key={p.id} className="bg-white border border-[#E5E7EB] rounded-[32px] p-6 shadow-soft flex items-center justify-between group hover:border-[#064E3B]/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold shadow-inner">
                    {p.display_name?.slice(0, 1) || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors uppercase">{p.display_name}</p>
                    <p className="text-[10px] font-bold text-[#064E3B] uppercase tracking-wider mt-0.5">Trusted Member</p>
                  </div>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-[#064E3B]/5 transition-colors">
                   <ShieldCheck size={14} className="text-gray-300 group-hover:text-[#064E3B] transition-colors" />
                </div>
              </Link>
            ))}
            {approvedGuests.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[32px]">
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No guests approved yet</p>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Right Column: Activity Logistics & Actions (Sidebar/Sticky) */}
      <div className="col-span-12 lg:col-span-4">
        <div className="sticky top-28 space-y-8">
           
           {/* Logistics Card */}
           <div className="bg-white border border-[#E5E7EB] rounded-[32px] p-8 shadow-soft-xl space-y-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />
              <div className="flex items-center gap-3 text-gray-400">
                <Clock size={16} />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Activity Details</h3>
              </div>

              <div className="space-y-6">
                 <div className="flex items-start gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Time</p>
                      <p className="text-sm font-bold text-gray-900 mt-1 uppercase">
                        {startTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        <br />
                        {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                      <p className="text-sm font-bold text-gray-900 mt-1 uppercase">{activityData.venue_locality}</p>
                      <p className="text-[10px] font-medium text-gray-500 mt-0.5">{activityData.venue_name}</p>
                    </div>
                 </div>
              </div>

              <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                 <button className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#064E3B] transition-colors">
                    <Edit3 size={14} />
                    Edit Activity
                 </button>
                 <button className="flex items-center gap-2 text-[10px] font-bold text-red-400 uppercase tracking-widest hover:text-red-600 transition-colors">
                    <X size={14} />
                    Cancel Intent
                 </button>
              </div>
           </div>

           {/* Group Actions Card */}
           <div className="bg-[#064E3B] rounded-[32px] p-8 shadow-soft-xl space-y-6 text-white">
              <div className="space-y-2">
                <h4 className="text-lg font-bold uppercase tracking-tight">Coordination</h4>
                <p className="text-[10px] font-medium text-white/60 leading-relaxed uppercase tracking-wider">
                  Approved guests can now see the coordination board and group messages.
                </p>
              </div>
              <button 
                disabled={approvedGuests.length === 0}
                className="w-full py-4 bg-white text-[#064E3B] rounded-2xl font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-lg hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-30 disabled:grayscale"
              >
                <MessageSquare size={18} />
                Message Group
              </button>
           </div>

        </div>
      </div>

    </div>
  );
}
