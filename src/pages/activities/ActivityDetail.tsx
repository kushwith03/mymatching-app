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

  if (isActivityLoading) return <div className="p-8 animate-pulse text-trust-blue font-medium">Loading activity...</div>;
  if (!activityData) return <div className="p-8 text-trust-red font-bold">Activity not found.</div>;

  const isHost = user?.id === activityData.host_id;
  const status = participationData?.status;
  const hasRestriction = restrictionsData && restrictionsData.length > 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <div className="flex items-center gap-1.5 text-trust-green font-bold bg-trust-green/5 px-3 py-1 rounded-full text-xs uppercase tracking-wider"><CheckCircle size={14} /> Approved</div>;
      case 'PENDING': return <div className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-3 py-1 rounded-full text-xs uppercase tracking-wider"><Clock3 size={14} /> Pending Host Approval</div>;
      case 'WAITLISTED': return <div className="flex items-center gap-1.5 text-trust-blue font-bold bg-trust-blue/5 px-3 py-1 rounded-full text-xs uppercase tracking-wider"><Users size={14} /> On Waitlist</div>;
      case 'REJECTED': return <div className="flex items-center gap-1.5 text-trust-red font-bold bg-trust-red/5 px-3 py-1 rounded-full text-xs uppercase tracking-wider"><XCircle size={14} /> Request Rejected</div>;
      default: return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <Link to="/" className="flex items-center gap-2 text-trust-blue hover:text-trust-green mb-8 transition-colors">
        <ChevronLeft size={20} />
        <span className="font-medium">Back to Marketplace</span>
      </Link>

      <div className="grid grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="col-span-2 space-y-12">
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-trust-green uppercase tracking-widest bg-trust-green/5 px-3 py-1 rounded">
                {activityData.category}
              </span>
              {status && getStatusBadge(status)}
            </div>
            <h1 className="text-5xl font-extrabold text-foreground tracking-tight leading-tight">
              {activityData.title}
            </h1>
            <p className="text-lg text-trust-blue leading-relaxed max-w-2xl">
              {activityData.description || 'No description provided.'}
            </p>
          </section>

          {/* Host Dashboard (Visible only to Host) */}
          {isHost && (
            <div className="space-y-8">
              <section className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-xl font-bold text-foreground">Participation Management</h2>
                  <div className="flex gap-4 text-xs font-bold uppercase tracking-widest text-trust-blue">
                    <span>Approved: {activityData.approved_count}</span>
                    <span>Waitlist: {activityData.waitlist_count}</span>
                  </div>
                </div>
                <div className="divide-y divide-gray-50">
                  {participantsData?.length > 0 ? (
                    participantsData.map((p: any) => (
                      <div key={p.id} className="p-6 flex items-center justify-between hover:bg-gray-50/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-trust-green flex items-center justify-center text-white font-bold">
                            {p.display_name?.slice(0, 2).toUpperCase() || '??'}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{p.display_name || 'Anonymous User'}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-trust-green uppercase">Reliable Member</span>
                              <span className="text-gray-300">•</span>
                              <span className="text-xs font-medium text-trust-blue">{p.status}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-3">
                          {p.status === 'PENDING' && (
                            <>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'REJECT' })}
                                className="px-4 py-2 text-sm font-bold text-trust-red hover:bg-trust-red/5 rounded-lg transition-colors"
                              >
                                Reject
                              </button>
                              <button 
                                onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
                                className="px-4 py-2 text-sm font-bold text-white bg-trust-green rounded-lg hover:opacity-90 transition-all shadow-md shadow-trust-green/10"
                              >
                                Approve
                              </button>
                            </>
                          )}
                          {p.status === 'APPROVED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'WAITLIST' })}
                              className="px-4 py-2 text-sm font-bold text-trust-blue hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              Move to Waitlist
                            </button>
                          )}
                          {p.status === 'WAITLISTED' && (
                            <button 
                              onClick={() => transitionMutation.mutate({ participationId: p.id, status: 'APPROVE' })}
                              className="px-4 py-2 text-sm font-bold text-trust-green hover:bg-trust-green/5 rounded-lg transition-colors"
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

              <section className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/50">
                  <h2 className="text-xl font-bold text-foreground">Attendance Verification</h2>
                  <p className="text-xs text-trust-blue font-bold uppercase tracking-widest mt-1">Manual Override & Verification Queue</p>
                </div>
                <div className="divide-y divide-gray-50">
                  {attendanceListData?.length > 0 ? (
                    attendanceListData.map((a: any) => (
                      <div key={a.id} className="p-6 flex items-center justify-between hover:bg-gray-50/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-trust-blue font-bold border-2 border-white ring-2 ring-gray-50">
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
                            className="px-4 py-2 text-xs font-bold text-trust-green border border-trust-green/20 hover:bg-trust-green/5 rounded-lg transition-all"
                          >
                            Confirm Attendance
                          </button>
                        )}
                        {a.status === 'HOST_CONFIRMED' && (
                          <div className="flex items-center gap-1.5 text-trust-green font-bold text-xs uppercase">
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

          {/* Location Info */}
          <div className="p-8 bg-gray-50 rounded-3xl space-y-6">
            <h2 className="text-sm font-bold text-trust-blue uppercase tracking-widest">Venue & Location</h2>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-trust-green/10 flex items-center justify-center text-trust-green shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground leading-none mb-2">{activityData.venue_name || 'Location details restricted'}</p>
                <p className="text-sm text-trust-blue font-medium leading-relaxed">
                  Exact location and venue navigation are visible to approved participants only.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar / Context Card */}
        <div className="space-y-8">
          <div className="p-8 bg-white border border-gray-100 rounded-[32px] shadow-sm space-y-8 sticky top-24">
            <div className="flex items-center gap-4 pb-8 border-b border-gray-50">
              <div className="w-14 h-14 rounded-full bg-gray-100 ring-4 ring-trust-green/5" />
              <div>
                <p className="text-sm font-bold text-foreground uppercase tracking-tight">Host Identity</p>
                <div className="flex items-center gap-1.5 text-trust-green mt-1">
                  <ShieldCheck size={16} />
                  <span className="text-sm font-extrabold uppercase tracking-tighter">Trusted Member</span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-4 text-trust-blue">
                <Calendar className="shrink-0" size={20} />
                <span className="text-sm font-bold">{new Date(activityData.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-4 text-trust-blue">
                <Clock className="shrink-0" size={20} />
                <span className="text-sm font-bold">
                  {new Date(activityData.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                  {new Date(activityData.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-4 text-trust-blue">
                <Users className="shrink-0" size={20} />
                <div className="text-sm font-bold flex flex-col">
                  <span>{activityData.approved_count} / {activityData.max_participants} Spots Filled</span>
                  {activityData.waitlist_count > 0 && (
                    <span className="text-[11px] text-amber-600 uppercase tracking-tighter">+{activityData.waitlist_count} on waitlist</span>
                  )}
                </div>
              </div>
            </div>

            {!isHost && (
              <div className="space-y-4">
                {!status ? (
                  <button 
                    onClick={() => !hasRestriction && setIsCommitModalOpen(true)}
                    disabled={hasRestriction}
                    className="w-full bg-trust-green text-white py-4 rounded-2xl font-bold shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all text-base disabled:opacity-50 disabled:bg-gray-400"
                  >
                    {hasRestriction ? 'Account Restricted' : 'Request to Join'}
                  </button>
                ) : status === 'PENDING' || status === 'WAITLISTED' ? (
                  <button 
                    onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                    className="w-full border-2 border-gray-100 text-trust-blue py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all text-base"
                  >
                    Cancel Request
                  </button>
                ) : status === 'APPROVED' ? (
                  <button 
                    onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                    className="w-full border-2 border-trust-red/20 text-trust-red py-4 rounded-2xl font-bold hover:bg-trust-red/5 transition-all text-base"
                  >
                    Cancel Participation
                  </button>
                ) : null}

                {hasRestriction && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 text-trust-red animate-in fade-in zoom-in duration-300">
                    <ShieldAlert size={18} className="shrink-0" />
                    <p className="text-[11px] font-bold leading-tight">
                      You are temporarily restricted from joining new activities due to a recent no-show.
                    </p>
                  </div>
                )}
                
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest font-extrabold leading-tight">
                    Reliability rules apply. No-shows impact marketplace access.
                  </p>
                </div>
              </div>
            )}

            {isHost && (
              <button className="w-full border-2 border-gray-100 text-trust-blue py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all text-base">
                Edit Activity
              </button>
            )}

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
