import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { MapPin, Calendar, Clock, Users, ShieldCheck, ChevronLeft, CheckCircle, Clock3, XCircle, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTrustRestrictions } from '@/hooks/useTrustInsights';
import CommitmentModal from './CommitmentModal';
import CheckInControl from './CheckInControl';

export default function ActivityDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);

  const { data: activityData, isLoading: isActivityLoading, error: activityError } = useQuery({
    queryKey: ['activity', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}`);
      return data.activity;
    },
    enabled: !!id,
    retry: 1,
  });

  const { data: participationData } = useQuery({
    queryKey: ['participation', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/my-status`);
      return data.participation;
    },
    enabled: !!user && !!id && !!activityData,
  });

  const { data: participantsData } = useQuery({
    queryKey: ['participants', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/participants`);
      return data.participants;
    },
    enabled: !!user && activityData?.host_id === user.id,
  });

  const { data: attendanceListData } = useQuery({
    queryKey: ['attendance-list', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/attendance`);
      return data.attendance;
    },
    enabled: !!user && activityData?.host_id === user.id,
  });

  const { data: restrictionsData } = useTrustRestrictions();

  const joinMutation = useMutation({
    mutationFn: async (message: string) => {
      const { data } = await api.post(`/activities/${id}/join`, { message });
      return data.participation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participation', id] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      setIsCommitModalOpen(false);
    },
  });

  const transitionMutation = useMutation({
    mutationFn: async ({ participationId, status }: { participationId: string, status: string }) => {
      const { data } = await api.patch(`/participations/${participationId}/${status.toLowerCase()}`);
      return data.participation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participants', id] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
  });

  const hostConfirmMutation = useMutation({
    mutationFn: async (attendanceId: string) => {
      const { data } = await api.post(`/attendance/${attendanceId}/host-confirm`);
      return data.attendance;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-list', id] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
  });

  if (isActivityLoading) return (
    <div className="w-full h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-trust-green border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-trust-blue font-black uppercase tracking-widest text-xs">Syncing Activity Data...</p>
      </div>
    </div>
  );

  if (activityError || !activityData) return (
    <div className="w-full h-screen flex items-center justify-center bg-background p-12">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-trust-red">
          <XCircle size={40} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-foreground uppercase tracking-tight">Activity Not Found</h1>
          <p className="text-trust-blue font-medium leading-relaxed">
            The requested activity may have been cancelled, removed, or the link is invalid.
          </p>
        </div>
        <Link to="/" className="inline-block bg-trust-green text-white px-8 py-3 rounded-lg font-black uppercase tracking-widest text-xs shadow-lg shadow-trust-green/20">
          Return to Marketplace
        </Link>
      </div>
    </div>
  );

  const isHost = user?.id === activityData.host_id;
  const status = participationData?.status;
  const hasRestriction = Array.isArray(restrictionsData) && restrictionsData.length > 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <div className="flex items-center gap-1.5 text-trust-green font-bold bg-trust-green/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-green/10"><CheckCircle size={12} /> Approved Access</div>;
      case 'PENDING': return <div className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-amber-100"><Clock3 size={12} /> Pending Approval</div>;
      case 'WAITLISTED': return <div className="flex items-center gap-1.5 text-trust-blue font-bold bg-trust-blue/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-blue/10"><Users size={12} /> On Waitlist</div>;
      case 'REJECTED': return <div className="flex items-center gap-1.5 text-trust-red font-bold bg-trust-red/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-red/10"><XCircle size={12} /> Access Rejected</div>;
      default: return null;
    }
  };

  return (
    <div className="w-full min-h-screen pb-20">
      {/* Navigation Header */}
      <div className="px-12 py-8 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2 text-trust-blue hover:text-trust-green transition-colors">
          <ChevronLeft size={20} />
          <span className="font-black uppercase tracking-widest text-[10px]">Marketplace</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-black text-trust-green uppercase tracking-widest bg-trust-green/5 px-4 py-1.5 rounded-lg border border-trust-green/10">
            {activityData.category}
          </span>
          {status && getStatusBadge(status)}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-0 max-w-[1920px] mx-auto">
        {/* Main Content Area */}
        <div className="col-span-12 lg:col-span-8 p-12 space-y-16">
          
          {/* Trust Header (Priority 1) */}
          <section className="flex items-center justify-between p-10 bg-white border border-gray-100 rounded-lg shadow-sm relative overflow-hidden group hover:border-trust-green/20 transition-all">
            <div className="flex items-center gap-8 relative z-10">
              <div className="w-24 h-24 rounded-lg bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-trust-green/20 transform -rotate-3 group-hover:rotate-0 transition-transform">
                {activityData.host_display_name?.slice(0, 2).toUpperCase() || 'H'}
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Marketplace Organizer</p>
                <p className="text-3xl font-black text-foreground tracking-tight">{activityData.host_display_name || 'Anonymous Host'}</p>
                <div className="flex items-center gap-2 text-trust-green">
                  <ShieldCheck size={20} />
                  <span className="text-sm font-black uppercase tracking-widest">
                    {activityData.host_reliability_score >= 4.8 ? 'Elite Member' : 'Trusted Member'}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right space-y-1 relative z-10 bg-white/80 backdrop-blur-sm p-4 rounded-lg">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Reliability Score</p>
              <p className="text-5xl font-black text-trust-green tracking-tighter">
                {(activityData.host_reliability_score || 5.0).toFixed(2)}
              </p>
            </div>
            <ShieldCheck className="absolute -right-12 -bottom-12 text-black/[0.02] rotate-12" size={300} />
          </section>

          {/* Activity Metadata */}
          <section className="space-y-8">
            <div className="space-y-2">
               <p className="text-[10px] font-black text-trust-green uppercase tracking-[0.3em]">Confirmed Activity</p>
               <h1 className="text-7xl font-black text-foreground tracking-tighter leading-[0.85]">
                {activityData.title}
              </h1>
            </div>
            <p className="text-2xl text-trust-blue leading-relaxed font-medium max-w-3xl">
              {activityData.description || 'No description provided for this marketplace listing.'}
            </p>
          </section>

          {/* Location & Time Grid */}
          <div className="grid grid-cols-2 gap-8">
            <section className="p-10 bg-gray-50 rounded-lg space-y-8 border border-gray-100 flex flex-col justify-between">
              <div className="space-y-2">
                <h2 className="text-xs font-black text-trust-blue uppercase tracking-[0.2em]">Venue Context</h2>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Physical Location</p>
              </div>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-lg bg-trust-green text-white flex items-center justify-center shrink-0 shadow-xl shadow-trust-green/10">
                  <MapPin size={32} />
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground mb-1">{activityData.venue_name || 'Location Restricted'}</p>
                  <p className="text-xs text-trust-blue font-bold uppercase tracking-widest opacity-50">
                    Precision GPS Sync Required for Check-in
                  </p>
                </div>
              </div>
            </section>

            <section className="p-10 bg-trust-green/5 rounded-lg space-y-8 border border-trust-green/10 flex flex-col justify-between">
              <div className="space-y-2">
                <h2 className="text-xs font-black text-trust-green uppercase tracking-[0.2em]">Activity Schedule</h2>
                <p className="text-sm font-bold text-trust-green/40 uppercase tracking-widest">Time Registry</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-foreground">
                  <Calendar size={24} className="text-trust-green" />
                  <span className="text-xl font-black uppercase tracking-tight">{new Date(activityData.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-4 text-foreground">
                  <Clock size={24} className="text-trust-green" />
                  <span className="text-xl font-black uppercase tracking-tight">
                    {new Date(activityData.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(activityData.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Host Dashboard (Only visible to Organizer) */}
          {isHost && (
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
                          <div className="w-14 h-14 rounded-lg bg-trust-green flex items-center justify-center text-white font-black text-lg shadow-sm transition-transform group-hover:scale-105">
                            {p.display_name?.slice(0, 2).toUpperCase() || '??'}
                          </div>
                          <div className="space-y-1">
                            <p className="text-lg font-black text-foreground uppercase tracking-tight">{p.display_name || 'Anonymous Participant'}</p>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black text-trust-green uppercase tracking-widest bg-trust-green/5 px-2 py-0.5 rounded">RS: {(p.reliability_score || 5.0).toFixed(2)}</span>
                              <span className="text-gray-200">/</span>
                              <span className="text-[10px] font-black text-trust-blue uppercase tracking-widest">{p.status}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-4">
                          {p.status === 'PENDING' && (
                            <>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'REJECT' })}
                                className="px-6 py-3 text-xs font-black text-trust-red hover:bg-trust-red/5 rounded-lg transition-all uppercase tracking-widest border border-transparent hover:border-trust-red/20"
                              >
                                Reject
                              </button>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
                                className="px-6 py-3 text-xs font-black text-white bg-trust-green rounded-lg hover:opacity-90 transition-all shadow-xl shadow-trust-green/20 uppercase tracking-widest"
                              >
                                Approve
                              </button>
                            </>
                          )}
                          {p.status === 'APPROVED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'WAITLIST' })}
                              className="px-6 py-3 text-xs font-black text-trust-blue hover:bg-gray-100 rounded-lg transition-all uppercase tracking-widest border border-gray-100"
                            >
                              Waitlist
                            </button>
                          )}
                          {p.status === 'WAITLISTED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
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
                            onClick={() => hostConfirmMutation.mutate(a.id)}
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
          )}
        </div>

        {/* Right Action Sidebar (Stationary) */}
        <div className="col-span-12 lg:col-span-4 bg-gray-50/30 border-l border-gray-100 min-h-[calc(100vh-80px)]">
          <div className="p-12 space-y-10 sticky top-24">
            
            {/* Participation Logic Card */}
            <section className="p-10 bg-white border border-gray-200 rounded-lg shadow-2xl shadow-black/[0.03] space-y-10">
              <div className="space-y-3">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Marketplace Capacity</p>
                 <div className="flex items-end justify-between">
                    <p className="text-5xl font-black text-foreground tracking-tighter leading-none">
                      {activityData.approved_count}
                      <span className="text-2xl text-gray-200 font-bold ml-1">/ {activityData.max_participants}</span>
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
                      onClick={() => !hasRestriction && setIsCommitModalOpen(true)}
                      disabled={hasRestriction}
                      className="w-full bg-trust-green text-white py-6 rounded-lg font-black shadow-2xl shadow-trust-green/30 hover:opacity-90 active:scale-[0.98] transition-all text-xl uppercase tracking-[0.1em] disabled:opacity-50 disabled:bg-gray-400"
                    >
                      {hasRestriction ? 'Account Locked' : 'Request Access'}
                    </button>
                  ) : (
                    <button 
                      onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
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
                    onClick={() => transitionMutation.mutate({ participationId: 'N/A', status: 'CANCELLED' })} // This still needs backend activity status route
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

            {/* Verification Widget */}
            <CheckInControl activityId={id!} isHost={isHost} />
          </div>
        </div>
      </div>

      <CommitmentModal 
        isOpen={isCommitModalOpen}
        onClose={() => setIsCommitModalOpen(false)}
        isLoading={joinMutation.isPending}
        onConfirm={(message) => joinMutation.mutate(message)}
      />
    </div>
  );
}
