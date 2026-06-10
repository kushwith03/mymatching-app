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

  const { data: activityData, isLoading: isActivityLoading } = useQuery({
    queryKey: ['activity', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}`);
      return data.activity;
    },
  });

  const { data: participationData } = useQuery({
    queryKey: ['participation', id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}/my-status`);
      return data.participation;
    },
    enabled: !!user && !!id,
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

  if (isActivityLoading) return <div className="p-12 animate-pulse text-trust-blue font-medium">Loading activity...</div>;
  if (!activityData) return <div className="p-12 text-trust-red font-bold text-center">Activity not found.</div>;

  const isHost = user?.id === activityData.host_id;
  const status = participationData?.status;
  const hasRestriction = restrictionsData && restrictionsData.length > 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <div className="flex items-center gap-1.5 text-trust-green font-bold bg-trust-green/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider"><CheckCircle size={12} /> Approved</div>;
      case 'PENDING': return <div className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider"><Clock3 size={12} /> Pending Approval</div>;
      case 'WAITLISTED': return <div className="flex items-center gap-1.5 text-trust-blue font-bold bg-trust-blue/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider"><Users size={12} /> On Waitlist</div>;
      case 'REJECTED': return <div className="flex items-center gap-1.5 text-trust-red font-bold bg-trust-red/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider"><XCircle size={12} /> Rejected</div>;
      default: return null;
    }
  };

  return (
    <div className="w-full min-h-screen">
      <div className="px-12 py-8 bg-white border-b border-gray-100 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-trust-blue hover:text-trust-green transition-colors">
          <ChevronLeft size={20} />
          <span className="font-bold uppercase tracking-widest text-xs">Marketplace</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-black text-trust-green uppercase tracking-widest bg-trust-green/5 px-3 py-1 rounded-lg">
            {activityData.category}
          </span>
          {status && getStatusBadge(status)}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-0">
        {/* Main Content Area */}
        <div className="col-span-8 p-12 space-y-12">
          {/* Visual Header - Priority 1: Host Trust */}
          <section className="flex items-center justify-between p-8 bg-trust-green/[0.02] border border-trust-green/10 rounded-lg">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-trust-green flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-trust-green/20">
                {activityData.host_display_name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest leading-none">Organizer</p>
                <p className="text-2xl font-black text-foreground">{activityData.host_display_name}</p>
                <div className="flex items-center gap-2 text-trust-green">
                  <ShieldCheck size={18} />
                  <span className="text-sm font-black uppercase tracking-tighter">Trusted Member</span>
                </div>
              </div>
            </div>
            <div className="text-right space-y-1">
              <p className="text-sm font-black text-gray-400 uppercase tracking-widest leading-none">Reliability</p>
              <p className="text-4xl font-black text-trust-green">{(activityData.host_reliability_score || 5.0).toFixed(2)}</p>
            </div>
          </section>

          {/* Activity Info */}
          <section className="space-y-6">
            <h1 className="text-6xl font-black text-foreground tracking-tighter leading-[0.9]">
              {activityData.title}
            </h1>
            <p className="text-xl text-trust-blue leading-relaxed font-medium">
              {activityData.description || 'No description provided.'}
            </p>
          </section>

          {/* Location & Attendance */}
          <div className="grid grid-cols-2 gap-8">
            <section className="p-8 bg-gray-50 rounded-lg space-y-6 border border-gray-100">
              <h2 className="text-xs font-black text-trust-blue uppercase tracking-widest">Venue & Location</h2>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-trust-green text-white flex items-center justify-center shrink-0 shadow-md">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground mb-1">{activityData.venue_name || 'Location details restricted'}</p>
                  <p className="text-xs text-trust-blue font-bold leading-relaxed opacity-60">
                    Approved participants receive precise navigation.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-8 bg-trust-green/5 rounded-lg space-y-6 border border-trust-green/10">
              <h2 className="text-xs font-black text-trust-green uppercase tracking-widest">Schedule</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-foreground">
                  <Calendar size={20} className="text-trust-green" />
                  <span className="text-lg font-bold">{new Date(activityData.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-4 text-foreground">
                  <Clock size={20} className="text-trust-green" />
                  <span className="text-lg font-bold">
                    {new Date(activityData.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(activityData.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Host Dashboard (Visible only to Host) */}
          {isHost && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Participation Management</h2>
                  <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest text-trust-blue">
                    <span>Approved: {activityData.approved_count}</span>
                    <span>Waitlist: {activityData.waitlist_count}</span>
                  </div>
                </div>
                <div className="divide-y divide-gray-50">
                  {participantsData?.length > 0 ? (
                    participantsData.map((p: any) => (
                      <div key={p.id} className="p-6 flex items-center justify-between hover:bg-gray-50/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-trust-green flex items-center justify-center text-white font-black">
                            {p.display_name?.slice(0, 2).toUpperCase() || '??'}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{p.display_name || 'Anonymous User'}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black text-trust-green uppercase">Reliable</span>
                              <span className="text-gray-300">•</span>
                              <span className="text-[10px] font-bold text-trust-blue uppercase">{p.status}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          {p.status === 'PENDING' && (
                            <>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'REJECT' })}
                                className="px-4 py-2 text-xs font-black text-trust-red hover:bg-trust-red/5 rounded-lg transition-colors uppercase tracking-widest"
                              >
                                Reject
                              </button>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
                                className="px-4 py-2 text-xs font-black text-white bg-trust-green rounded-lg hover:opacity-90 transition-all shadow-md shadow-trust-green/10 uppercase tracking-widest"
                              >
                                Approve
                              </button>
                            </>
                          )}
                          {p.status === 'APPROVED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'WAITLIST' })}
                              className="px-4 py-2 text-xs font-black text-trust-blue hover:bg-gray-100 rounded-lg transition-colors uppercase tracking-widest"
                            >
                              Move to Waitlist
                            </button>
                          )}
                          {p.status === 'WAITLISTED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
                              className="px-4 py-2 text-xs font-black text-trust-green hover:bg-trust-green/5 rounded-lg transition-colors uppercase tracking-widest"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-12 text-center text-trust-blue font-medium italic">
                      No participants yet.
                    </div>
                  )}
                </div>
              </section>

              <section className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/50">
                  <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Verification Queue</h2>
                  <p className="text-[10px] text-trust-blue font-black uppercase tracking-widest mt-1">Manual Attendance Override</p>
                </div>
                <div className="divide-y divide-gray-50">
                  {attendanceListData?.length > 0 ? (
                    attendanceListData.map((a: any) => (
                      <div key={a.id} className="p-6 flex items-center justify-between hover:bg-gray-50/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-trust-blue font-black border border-gray-200">
                            {a.display_name?.slice(0, 2).toUpperCase() || '??'}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{a.display_name}</p>
                            <div className="flex items-center gap-2">
                              {a.status === 'PENDING' ? (
                                <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Not Checked In</span>
                              ) : (
                                <span className="text-[10px] font-black uppercase text-trust-green bg-trust-green/5 px-2 py-0.5 rounded">{a.status.replace('_', ' ')}</span>
                              )}
                              {a.check_in_method && (
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">via {a.check_in_method}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {a.status !== 'HOST_CONFIRMED' && (
                          <button 
                            onClick={() => hostConfirmMutation.mutate(a.id)}
                            className="px-4 py-2 text-xs font-black text-trust-green border border-trust-green/20 hover:bg-trust-green/5 rounded-lg transition-all uppercase tracking-widest"
                          >
                            Confirm Presence
                          </button>
                        )}
                        {a.status === 'HOST_CONFIRMED' && (
                          <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                            <CheckCircle size={14} /> Verified
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-12 text-center text-trust-blue font-medium italic">
                      Waiting for approved participants.
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Right Action Sidebar */}
        <div className="col-span-4 bg-gray-50/50 border-l border-gray-100 min-h-[calc(100vh-80px)]">
          <div className="p-12 space-y-8 sticky top-0">
            <section className="p-8 bg-white border border-gray-200 rounded-lg shadow-xl shadow-black/[0.02] space-y-8">
              <div className="space-y-2">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Marketplace Capacity</p>
                 <div className="flex items-end justify-between">
                    <p className="text-4xl font-black text-foreground leading-none">
                      {activityData.approved_count}
                      <span className="text-xl text-gray-300"> / {activityData.max_participants}</span>
                    </p>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{activityData.waitlist_count} on Waitlist</p>
                    </div>
                 </div>
                 <div className="h-4 bg-gray-50 rounded-full border border-gray-100 overflow-hidden">
                    <div 
                      className="h-full bg-trust-green transition-all duration-1000"
                      style={{ width: `${(activityData.approved_count / activityData.max_participants) * 100}%` }}
                    />
                 </div>
              </div>

              {!isHost && (
                <div className="space-y-4">
                  {!status ? (
                    <button 
                      onClick={() => !hasRestriction && setIsCommitModalOpen(true)}
                      disabled={hasRestriction}
                      className="w-full bg-trust-green text-white py-5 rounded-lg font-black shadow-2xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all text-lg uppercase tracking-widest disabled:opacity-50 disabled:bg-gray-400"
                    >
                      {hasRestriction ? 'Account Restricted' : 'Request Access'}
                    </button>
                  ) : status === 'PENDING' || status === 'WAITLISTED' ? (
                    <button 
                      onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                      className="w-full border-2 border-gray-200 text-trust-blue py-5 rounded-lg font-black hover:bg-gray-50 transition-all text-lg uppercase tracking-widest"
                    >
                      Cancel Request
                    </button>
                  ) : status === 'APPROVED' ? (
                    <button 
                      onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                      className="w-full border-2 border-trust-red/20 text-trust-red py-5 rounded-lg font-black hover:bg-trust-red/5 transition-all text-lg uppercase tracking-widest"
                    >
                      Withdraw
                    </button>
                  ) : null}

                  {hasRestriction && (
                    <div className="p-6 bg-red-50 border border-red-100 rounded-lg flex gap-4 text-trust-red animate-in zoom-in duration-300">
                      <ShieldAlert size={24} className="shrink-0" />
                      <p className="text-xs font-bold leading-relaxed uppercase tracking-tight">
                        Participation restricted due to previous marketplace violation.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {isHost && (
                <div className="space-y-4">
                  <button className="w-full bg-trust-blue text-white py-5 rounded-lg font-black shadow-xl hover:opacity-90 transition-all text-lg uppercase tracking-widest">
                    Edit Activity
                  </button>
                  <button 
                    onClick={() => transitionMutation.mutate({ participationId: 'N/A', status: 'CANCELLED' })} // Mock
                    className="w-full border-2 border-trust-red/20 text-trust-red py-5 rounded-lg font-black hover:bg-trust-red/5 transition-all text-lg uppercase tracking-widest"
                  >
                    Cancel Event
                  </button>
                </div>
              )}

              <div className="pt-6 border-t border-gray-50">
                 <div className="flex gap-3 text-trust-blue">
                   <ShieldCheck size={18} className="text-trust-green shrink-0" />
                   <p className="text-[10px] font-black uppercase tracking-widest leading-normal">
                     MyMatching Integrity Protocol: No-shows result in automated score penalties and 24h platform exclusion.
                   </p>
                 </div>
              </div>
            </section>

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
