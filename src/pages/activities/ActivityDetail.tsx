import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { XCircle, MapPin } from 'lucide-react';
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

export default function ActivityDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'coordination'>('details');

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

  if (isActivityLoading) return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB]">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-[#064E3B] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-[#064E3B] font-bold uppercase tracking-widest text-[10px]">Loading Intent Details...</p>
      </div>
    </div>
  );

  if (activityError || !activityData) return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB] p-12">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-trust-red"><XCircle size={40} /></div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight uppercase">Activity Not Found</h1>
          <p className="text-gray-500 font-medium leading-relaxed">The requested activity may have been cancelled, removed, or the link is invalid.</p>
        </div>
        <Link to="/" className="inline-block bg-[#064E3B] text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-90">Return to Marketplace</Link>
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
  const isTier0 = !user?.phone_number;
  const meetsScoreReq = !activityData.min_reliability_score || userScore >= activityData.min_reliability_score;
  const meetsTierReq = !activityData.require_identity_tier || (user?.identity_tier || 0) >= activityData.require_identity_tier;
  const canRequest = !isTier0 && meetsScoreReq && meetsTierReq;

  const getRequirementLabel = () => {
    if (isTier0) return 'Verify Mobile to Join';
    if (!meetsScoreReq) return `Min Score ${activityData.min_reliability_score} Required`;
    if (!meetsTierReq) return `${activityData.require_identity_tier === 2 ? 'Gov ID' : 'Mobile'} Verification Required`;
    return null;
  };

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      <ActivitySubHeader activeTab={activeTab} setActiveTab={setActiveTab} isRevealed={isRevealed} category={activityData.category} />

      <div className="max-w-[1600px] mx-auto flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 p-4 lg:p-12">
        <div className="order-1 lg:col-span-8 space-y-8 lg:space-y-12">
          {activeTab === 'details' ? (
            <div className="space-y-8 lg:space-y-12 animate-in fade-in duration-500">
              {isHost && (
                <div className="lg:hidden">
                   <HostControls activityData={activityData} participantsData={participantsData || []} onTransition={(data) => transitionMutation.mutate(data)} />
                </div>
              )}
              <ActivityDetailHeader title={activityData.title} category={activityData.category} startTime={startTime} venueLocality={activityData.venue_locality} />
              {isHost && (
                <div className="hidden lg:block">
                   <HostControls activityData={activityData} participantsData={participantsData || []} onTransition={(data) => transitionMutation.mutate(data)} />
                </div>
              )}
              <ActivityPlan description={activityData.description} />
              <ActivityHostCard hostDisplayName={activityData.host_display_name} hostReliabilityScore={activityData.host_reliability_score} />
              <ActivityAttendeeGrid approvedParticipants={approvedParticipants} />
            </div>
          ) : (
            <div className="animate-in fade-in duration-500">
              <MessageBoard activityId={id!} isHost={isHost} status={activityData.status} />
            </div>
          )}
        </div>

        <div className="order-2 lg:col-span-4 lg:block">
          <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
            <JoinWidget 
              activityData={activityData} status={status} hasRestriction={hasRestriction} canRequest={canRequest}
              meetsScoreReq={meetsScoreReq} meetsTierReq={meetsTierReq} getRequirementLabel={getRequirementLabel}
              onJoin={() => setIsCommitModalOpen(true)} onWithdraw={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
            />
            <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] overflow-hidden shadow-soft h-56 lg:h-64 relative group">
               <ActivityLocationMap activityData={activityData} isRevealed={isRevealed} />
               <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl lg:rounded-2xl border border-white/50 shadow-lg z-[1000] opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#064E3B]" />
                    <p className="text-[9px] lg:text-[10px] font-bold text-gray-900 uppercase truncate">{isRevealed ? activityData.venue_name : `${activityData.venue_locality} (Protected)`}</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      <CommitmentModal isOpen={isCommitModalOpen} onClose={() => setIsCommitModalOpen(false)} isLoading={joinMutation.isPending} onConfirm={(message) => joinMutation.mutate(message)} />
    </div>
  );
}
