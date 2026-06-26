import { useState } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';

import { useActivityDetail } from '@/hooks/useActivityDetail';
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
import MobileJoinBar from './components/MobileJoinBar';

export default function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'details' | 'coordination'>(
    searchParams.get('tab') === 'coordination' ? 'coordination' : 'details'
  );
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);

  const {
    activityData,
    isActivityLoading,
    activityError,
    participationData,
    participantsData,
    joinMutation,
    transitionMutation,
    isHost,
    status,
    isRevealed,
    hasRestriction,
    approvedParticipants,
    meetsScoreReq,
    meetsTierReq,
    canRequest,
    getRequirementLabel,
    handleOpenVettingChat,
    user
  } = useActivityDetail(id);

  const handleTabChange = (tab: 'details' | 'coordination') => {
    setActiveTab(tab);
    setSearchParams(tab === 'details' ? {} : { tab });
  };

  const handleJoinClick = () => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
    setIsCommitModalOpen(true);
  };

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
                <ActivityDetailHeader title={activityData.title} category={activityData.category} subCategory={activityData.sub_category} startTime={new Date(activityData.start_time)} venueLocality={activityData.venue_locality} />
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

      {!isHost && activeTab === 'details' && (
        <MobileJoinBar 
          activityData={activityData}
          status={status}
          hasRestriction={hasRestriction}
          canRequest={canRequest}
          getRequirementLabel={getRequirementLabel}
          onJoinClick={handleJoinClick}
          onAccept={() => transitionMutation.mutate({ participationId: participationData.id, status: 'APPROVED' })}
          onDecline={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
          onWithdraw={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
          participationId={participationData?.id}
        />
      )}
    </div>
  );
}
