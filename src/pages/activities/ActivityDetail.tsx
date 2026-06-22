import { useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { XCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
import { useAuthStore } from '@/store/authStore';
import { useTrustRestrictions } from '@/hooks/useTrustInsights';
import CommitmentModal from './CommitmentModal';
import HostControls from './components/HostControls';
import MessageBoard from './components/MessageBoard';
import ActivityLocationMap from './components/ActivityLocationMap';
import ActivityPlan from './components/ActivityPlan';
import ActivityHostCard from './components/ActivityHostCard';
import ActivityAttendeeGrid from './components/ActivityAttendeeGrid';
import ActivitySubHeader from './components/ActivitySubHeader';
import ActivityDetailHeader from './components/ActivityDetailHeader';
import JoinWidget from '@/components/activities/JoinWidget';
import ActivityDetailSkeleton from './components/ActivityDetailSkeleton';
import ActivityRecap from './components/ActivityRecap';

export default function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'details' | 'coordination'>(
    searchParams.get('tab') === 'coordination' ? 'coordination' : 'details'
  );

  const handleTabChange = (tab: 'details' | 'coordination') => {
    setActiveTab(tab);
    setSearchParams(tab === 'details' ? {} : { tab });
  };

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
    enabled: !!id,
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
      const endpoint = `/participations/${participationId}/${status.toLowerCase()}`;
      const { data } = await api.patch(endpoint);
      return data.participation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participation', id] });
      queryClient.invalidateQueries({ queryKey: ['participants', id] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
  });

  if (isActivityLoading) return <ActivityDetailSkeleton />;

  if (activityError || !activityData) return (
    <div className="w-full min-h-screen flex items-center justify-center bg-canvas p-12">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 bg-destructive-red/10 rounded-full flex items-center justify-center mx-auto text-destructive-red"><XCircle size={40} /></div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight uppercase">Activity Not Found</h1>
          <p className="text-text-secondary font-medium leading-relaxed">The requested activity may have been cancelled, removed, or the link is invalid.</p>
        </div>
        <Link to="/" className="inline-block bg-primary text-surface px-8 py-3 rounded-md font-bold uppercase tracking-widest text-xs shadow-elevation-1 transition-all hover:bg-primary-hover">Return to Marketplace</Link>
      </div>
    </div>
  );

  const isHost = user?.id === activityData.host_id;
  const status = participationData?.status;
  const isRevealed = isHost || status === 'APPROVED';
  const startTime = new Date(activityData.start_time);
  const hasRestriction = Array.isArray(restrictionsData) && restrictionsData.length > 0;
  const approvedParticipants = participantsData?.filter((p: any) => p.status === 'APPROVED') || [];

  const userScore = user ? parseFloat((user as any).reliability_score || '5.0') * 200 : 0;
  const isTier0 = user ? !user.phone_number : false;
  const meetsScoreReq = !activityData.min_reliability_score || userScore >= activityData.min_reliability_score;
  const meetsTierReq = !activityData.require_identity_tier || (user?.identity_tier || 0) >= activityData.require_identity_tier;
  const canRequest = !!user && !isTier0 && meetsScoreReq && meetsTierReq;

  const getRequirementLabel = () => {
    if (!user) return 'Log in to Join';
    if (isTier0) return 'Verify Mobile to Join';
    if (!meetsScoreReq) return `Min Score ${activityData.min_reliability_score} Required`;
    if (!meetsTierReq) return `${activityData.require_identity_tier === 2 ? 'Gov ID' : 'Mobile'} Verification Required`;
    return null;
  };

  const handleJoinClick = () => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
    if (isTier0) {
      navigate('/verify-identity');
      return;
    }
    setIsCommitModalOpen(true);
  };

  const handleOpenVettingChat = async (participationId: string) => {
    try {
      const { data } = await api.get(`/participations/${participationId}/vetting-chat`);
      if (data.room_id) {
        navigate(`/messages/dm/${data.room_id}`);
      }
    } catch (error) {
      console.error('Failed to open vetting chat:', error);
    }
  };

  return (
    <div className="w-full min-h-screen bg-canvas">
      <ActivitySubHeader activeTab={activeTab} setActiveTab={handleTabChange} isRevealed={isRevealed} category={activityData.category} />

      <div className="max-w-[1440px] mx-auto flex flex-col lg:grid lg:grid-cols-12 gap-8 p-4 lg:p-8 pb-32 lg:pb-8">
        <div className="order-1 lg:col-span-8 space-y-8">
          {activeTab === 'details' ? (
            <div className="space-y-12 animate-in fade-in duration-500">
              
              {/* COGNITIVE ZONE 1: Summary & Header */}
              <div>
                {isHost && (
                  <div className="lg:hidden mb-8">
                    <HostControls 
                      activityData={activityData} 
                      participantsData={participantsData || []} 
                      onTransition={(data) => transitionMutation.mutate(data)} 
                      onOpenCoordination={() => handleTabChange('coordination')}
                      onOpenVettingChat={handleOpenVettingChat}
                    />
                  </div>
                )}
                <ActivityDetailHeader title={activityData.title} category={activityData.category} subCategory={activityData.sub_category} startTime={startTime} venueLocality={activityData.venue_locality} />
                {isHost && (
                  <div className="hidden lg:block mt-8">
                    <HostControls 
                      activityData={activityData} 
                      participantsData={participantsData || []} 
                      onTransition={(data) => transitionMutation.mutate(data)} 
                      onOpenCoordination={() => handleTabChange('coordination')}
                      onOpenVettingChat={handleOpenVettingChat}
                    />
                  </div>
                )}
                
                {activityData.status === 'COMPLETED' && (
                  <div className="mt-8">
                    <ActivityRecap 
                      activityId={activityData.id} 
                      isHost={isHost} 
                      status={activityData.status} 
                      participationStatus={status} 
                    />
                  </div>
                )}
              </div>

              {/* COGNITIVE ZONE 2: Trust Signals */}
              <div className="border-t border-surface-dim pt-8">
                <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-4">Trust Validation</h3>
                <ActivityHostCard hostDisplayName={activityData.host_display_name} hostReliabilityScore={activityData.host_reliability_score} />
                <div className="mt-8">
                  <ActivityAttendeeGrid approvedParticipants={approvedParticipants} />
                </div>
              </div>

              {/* COGNITIVE ZONE 3: Details & Logistics */}
              <div className="border-t border-surface-dim pt-8">
                <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-4">Logistics & Plan</h3>
                <ActivityPlan description={activityData.description} />
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500 bg-surface rounded-lg shadow-elevation-1 border border-surface-dim h-[800px]">
              <MessageBoard activityId={id!} isHost={isHost} status={activityData.status} hostId={activityData.host_id} />
            </div>
          )}
        </div>

        <div className="order-2 lg:col-span-4 lg:block">
          <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
            <JoinWidget 
              activityData={activityData} status={status} hasRestriction={hasRestriction} canRequest={canRequest}
              meetsScoreReq={meetsScoreReq} meetsTierReq={meetsTierReq} getRequirementLabel={getRequirementLabel}
              onJoin={handleJoinClick} 
              onAccept={() => transitionMutation.mutate({ participationId: participationData.id, status: 'APPROVED' })}
              onWithdraw={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
              onCheckIn={() => navigate(`/activities/${id}/check-in`)}
              isHost={isHost}
            />
            <ActivityLocationMap activityData={activityData} isRevealed={isRevealed} />
          </div>
        </div>
      </div>

      <CommitmentModal isOpen={isCommitModalOpen} onClose={() => setIsCommitModalOpen(false)} isLoading={joinMutation.isPending} onConfirm={(message) => joinMutation.mutate(message)} />

      {/* Mobile Sticky Action Bar */}
      {!isHost && activeTab === 'details' && (
        <div className="lg:hidden fixed bottom-[64px] left-0 right-0 bg-surface/95 backdrop-blur-md border-t border-surface-dim z-[90] shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="space-y-0.5 shrink-0 pr-4">
              <p className="text-sm font-black text-text-primary tracking-tight">
                {activityData.is_free ? 'Free' : 'Self-Paid'}
              </p>
              <p className={cn(
                "text-[9px] font-black uppercase tracking-widest",
                activityData.max_participants - activityData.approved_count <= 3 ? "text-orange-600" : "text-text-secondary"
              )}>
                {activityData.max_participants - activityData.approved_count} spots left
              </p>
            </div>
            <div className="flex-1 flex justify-end">
              {!status ? (
                <button 
                  onClick={handleJoinClick}
                  disabled={hasRestriction || (activityData.status !== 'OPEN' && activityData.status !== 'PUBLISHED') || (!canRequest && getRequirementLabel() !== 'Verify Mobile to Join' && getRequirementLabel() !== 'Log in to Join')}
                  className="w-full max-w-[200px] py-2.5 bg-primary text-white rounded-lg font-bold text-xs uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 disabled:grayscale truncate px-2"
                >
                  {activityData.status === 'FULL' ? 'Activity Full' : getRequirementLabel() || 'Request to Join'}
                </button>
              ) : status === 'PROMOTION_PENDING' ? (
                <div className="flex items-center gap-2 w-full max-w-[240px]">
                  <button 
                    onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'APPROVED' })}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-blue-700 active:scale-95"
                  >
                    Accept
                  </button>
                  <button 
                    onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                    className="flex-1 py-2.5 border border-surface-dim text-text-secondary rounded-lg font-bold text-[10px] uppercase tracking-widest transition-colors hover:bg-surface-dim"
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                  className={cn(
                    "w-full max-w-[200px] py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors shadow-sm truncate px-2",
                    status === 'APPROVED' ? "bg-emerald-50 border border-emerald-100 text-emerald-700 hover:bg-red-50 hover:text-red-600 hover:border-red-100" :
                    status === 'PENDING' ? "bg-amber-50 border border-amber-100 text-amber-700 hover:bg-red-50 hover:text-red-600 hover:border-red-100" :
                    status === 'EXPIRED' ? "bg-red-50 border border-red-100 text-red-600" :
                    "bg-surface-dim border border-surface-dim text-text-secondary"
                  )}
                  disabled={status === 'EXPIRED' || status === 'REJECTED' || status === 'CANCELLED'}
                >
                  {status === 'APPROVED' ? 'Withdraw' : status === 'PENDING' ? 'Cancel Request' : status}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
