import { 
  Users, CheckCircle, MessageSquare, ShieldCheck, 
  MapPin, Clock, Edit3, Smartphone, X, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface HostControlsProps {
  activityData: any;
  participantsData: any[];
  onTransition: (data: { participationId: string, status: string }) => void;
  onOpenCoordination: () => void;
  onOpenVettingChat?: (participationId: string) => void;
}

export default function HostControls({ 
  activityData, 
  participantsData, 
  onTransition,
  onOpenCoordination,
  onOpenVettingChat
}: HostControlsProps) {
  
  const pendingRequests = participantsData.filter(p => p.status === 'PENDING');
  const approvedGuests = participantsData.filter(p => p.status === 'APPROVED');

  const queryClient = useQueryClient();
  const hostConfirmMutation = useMutation({
    mutationFn: async (userId: string) => {
      // Find the participation ID for this user
      const p = participantsData.find(p => p.user_id === userId);
      if (!p) throw new Error("Participant not found");
      await api.post(`/activities/attendance/${activityData.id}/host-confirm`, { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activity', activityData.id] });
      queryClient.invalidateQueries({ queryKey: ['activity-participants', activityData.id] });
    }
  });

  const startTime = new Date(activityData.start_time);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Left Column: Management Area (Vetting + Guests) */}
      <div className="order-1 lg:col-span-8 space-y-8 lg:space-y-12">
        
        {/* 1. Page Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft gap-4">
           <div className="space-y-1">
             <h2 className="text-lg lg:text-xl font-bold text-gray-900 uppercase tracking-tight">Manage Intent</h2>
             <p className="text-xs lg:text-sm font-medium text-gray-500 truncate max-w-[300px]">{activityData.title}</p>
           </div>
           <div className="px-4 py-2 bg-[#064E3B]/5 border border-[#064E3B]/10 rounded-xl lg:rounded-2xl shrink-0">
              <p className="text-[9px] lg:text-[10px] font-black text-[#064E3B] uppercase tracking-widest text-center">
                {activityData.approved_count}/{activityData.max_participants} Spots Filled
              </p>
           </div>
        </div>

        {/* 2. Pending Requests (The Vetting Queue) */}
        <section className="space-y-4 lg:space-y-6">
          <div className="flex items-center gap-3 text-gray-400 px-2">
            <Users size={16} />
            <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Vetting Queue ({pendingRequests.length})</h3>
          </div>
          
          <div className="space-y-4">
            {pendingRequests.length > 0 ? pendingRequests.map((p: any) => (
              <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft hover:shadow-soft-lg transition-all flex flex-col gap-6 lg:gap-8 items-stretch">
                
                {/* Header: Identity & Stats */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-gray-50 border-2 border-white shadow-md flex items-center justify-center text-[#064E3B] font-bold text-lg uppercase shrink-0">
                      {p.display_name?.slice(0, 1) || 'U'}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm lg:text-base font-bold text-gray-900 uppercase tracking-tight">{p.display_name}</p>
                      <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#064E3B]/5 rounded-md border border-[#064E3B]/10">
                        <span className="text-[9px] font-black text-[#064E3B]">Score: {Math.round(p.reliability_score * 200)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-40">
                    <ShieldCheck size={14} className="text-[#064E3B]" />
                    <Smartphone size={14} className="text-[#064E3B]" />
                  </div>
                </div>

                {/* Body: Message of Intent */}
                <div className="bg-gray-50/50 rounded-2xl p-4 lg:p-6 border border-gray-100">
                   <p className="text-[8px] lg:text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 lg:mb-2 text-center lg:text-left">Intent Message</p>
                   <p className="text-xs lg:text-sm text-gray-600 font-medium italic leading-relaxed text-center lg:text-left">
                     "{p.message || "No message provided. User is interested in joining."}"
                   </p>
                </div>

                {/* Footer: Actions */}
                <div className="flex flex-col gap-3 w-full">
                   <button 
                     onClick={() => onOpenVettingChat && onOpenVettingChat(p.id)}
                     className="w-full py-3 bg-[#064E3B]/10 text-[#064E3B] border border-[#064E3B]/20 rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest hover:bg-[#064E3B]/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                   >
                     <MessageSquare size={14} />
                     Vetting Chat
                   </button>
                   <div className="flex items-center gap-3 w-full">
                     <button 
                       onClick={() => onTransition({ participationId: p.id, status: 'APPROVE' })}
                       className="flex-1 py-3 bg-[#064E3B] text-white rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-lg shadow-[#064E3B]/10 active:scale-95 transition-all"
                     >
                       Approve
                     </button>
                     <button 
                       onClick={() => onTransition({ participationId: p.id, status: 'REJECT' })}
                       className="flex-1 py-3 bg-white text-gray-400 border border-gray-200 rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest hover:text-red-500 active:scale-95 transition-all"
                     >
                       Decline
                     </button>
                   </div>
                </div>
              </div>
            )) : (
              <div className="py-16 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[24px] lg:rounded-[32px] shadow-sm px-8">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">The queue is currently empty</p>
              </div>
            )}
          </div>
        </section>

        {/* 3. Approved Guest List */}
        <section className="space-y-4 lg:space-y-6">
          <div className="flex items-center gap-3 text-gray-400 px-2">
            <CheckCircle size={16} />
            <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Guest List ({approvedGuests.length})</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 pb-12 lg:pb-0">
            {approvedGuests.map((p: any) => (
              <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-5 lg:p-6 shadow-soft flex items-center justify-between group hover:border-[#064E3B]/20 transition-all">
                <Link to={`/profile/${p.username}`} className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold shadow-inner border border-gray-100 shrink-0">
                    {p.display_name?.slice(0, 1) || 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs lg:text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors uppercase truncate">{p.display_name}</p>
                    <p className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-wider mt-0.5 opacity-60">Guest</p>
                  </div>
                </Link>
                <div className="flex items-center gap-2 shrink-0">
                   {p.attendance_status === 'CHECKED_IN' || p.attendance_status === 'HOST_CONFIRMED' ? (
                     <div className="px-3 py-1.5 bg-emerald-50 rounded-lg flex items-center gap-2 border border-emerald-100">
                       <CheckCircle size={14} className="text-emerald-600" />
                       <span className="text-[10px] font-bold text-emerald-700 uppercase">Present</span>
                     </div>
                   ) : (
                     <button
                       onClick={() => hostConfirmMutation.mutate(p.user_id)}
                       disabled={hostConfirmMutation.isPending}
                       className="px-3 py-1.5 bg-gray-50 hover:bg-[#064E3B]/10 rounded-lg flex items-center gap-2 transition-colors border border-gray-200 hover:border-[#064E3B]/20 group/btn"
                     >
                       <ShieldCheck size={14} className="text-gray-400 group-hover/btn:text-[#064E3B] transition-colors" />
                       <span className="text-[10px] font-bold text-gray-500 group-hover/btn:text-[#064E3B] uppercase">Mark Present</span>
                     </button>
                   )}
                </div>
              </div>
            ))}
            {approvedGuests.length === 0 && (
              <div className="col-span-full py-10 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[24px] lg:rounded-[32px]">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">No guests approved</p>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Right Column: Activity Logistics & Actions (Stacked on Mobile) */}
      <div className="order-2 lg:col-span-4 space-y-6 lg:space-y-8 pb-12 lg:pb-0">
           
           {/* Logistics Card */}
           <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft-xl space-y-6 lg:space-y-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />
              <div className="flex items-center gap-3 text-gray-400">
                <Clock size={14} />
                <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Logistics</h3>
              </div>

              <div className="space-y-4 lg:space-y-6">
                 <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Time</p>
                      <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase leading-snug">
                        {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        <br />
                        {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
                      <MapPin size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                      <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase truncate">{activityData.venue_locality}</p>
                      <p className="text-[9px] lg:text-[10px] font-medium text-gray-500 mt-0.5 truncate">{activityData.venue_name}</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 shrink-0">
                      <ShieldCheck size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Check-In PIN</p>
                      <p className="text-xs lg:text-sm font-bold text-gray-900 mt-1 uppercase tracking-[0.2em]">{activityData.check_in_pin || 'N/A'}</p>
                      <p className="text-[9px] lg:text-[10px] font-medium text-gray-500 mt-0.5 truncate">Share with guests at venue</p>
                    </div>
                 </div>
              </div>

              <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                 <Link 
                    to={`/activities/${activityData.id}/edit`}
                    className="flex items-center gap-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#064E3B] transition-colors"
                 >
                    <Edit3 size={14} />
                    Edit
                 </Link>
                 <button className="flex items-center gap-2 text-[9px] font-bold text-red-400 uppercase tracking-widest hover:text-red-600 transition-colors">
                    <X size={14} />
                    Cancel
                 </button>
              </div>
           </div>

           {/* Group Actions Card */}
           <div className="bg-[#064E3B] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft-xl space-y-4 lg:space-y-6 text-white relative overflow-hidden">
              <div className="space-y-2 relative z-10">
                <h4 className="text-base lg:text-lg font-bold uppercase tracking-tight">Coordination</h4>
                <p className="text-[9px] font-medium text-white/60 leading-relaxed uppercase tracking-wider">
                  Verified guests can see group messages.
                </p>
              </div>
              <button 
                onClick={onOpenCoordination}
                disabled={approvedGuests.length === 0}
                className="w-full py-3.5 bg-white text-[#064E3B] rounded-xl lg:rounded-2xl font-bold text-[10px] lg:text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all disabled:opacity-30 relative z-10"
              >
                <MessageSquare size={16} />
                Message Group
              </button>
              <MessageSquare size={120} className="absolute -right-8 -bottom-8 text-white/[0.03] -rotate-12" />
           </div>

        </div>
      </div>
  );
}
