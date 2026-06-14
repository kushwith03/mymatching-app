import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ChevronLeft, CheckCircle, Clock, Users, XCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTrustRestrictions } from '@/hooks/useTrustInsights';
import CommitmentModal from './CommitmentModal';
import TrustInsights from './components/TrustInsights';
import ActivityHeader from './components/ActivityHeader';
import HostControls from './components/HostControls';
import ParticipantSidebar from './components/ParticipantSidebar';
import MessageBoard from './components/MessageBoard';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ActivityDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'coordination'>('details');

  // Queries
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

  // Mutations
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
  const isRevealed = isHost || status === 'APPROVED';
  const hasRestriction = Array.isArray(restrictionsData) && restrictionsData.length > 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <div className="flex items-center gap-1.5 text-trust-green font-bold bg-trust-green/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-green/10"><CheckCircle size={12} /> Approved Access</div>;
      case 'PENDING': return <div className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-amber-100"><Clock size={12} /> Pending Approval</div>;
      case 'WAITLISTED': return <div className="flex items-center gap-1.5 text-trust-blue font-bold bg-trust-blue/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-blue/10"><Users size={12} /> On Waitlist</div>;
      case 'REJECTED': return <div className="flex items-center gap-1.5 text-trust-red font-bold bg-trust-red/5 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-trust-red/10"><XCircle size={12} /> Access Rejected</div>;
      default: return null;
    }
  };

  return (
    <div className="w-full min-h-screen pb-20">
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
        <div className="col-span-12 lg:col-span-8 p-12 space-y-12">
          <TrustInsights activityData={activityData} />
          
          <div className="flex items-center gap-2 border-b border-gray-100 mb-8">
            <button
              onClick={() => setActiveTab('details')}
              className={cn(
                "px-8 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative",
                activeTab === 'details' ? "text-trust-green" : "text-gray-400 hover:text-trust-blue"
              )}
            >
              Activity Details
              {activeTab === 'details' && <div className="absolute bottom-0 left-0 w-full h-1 bg-trust-green" />}
            </button>
            {isRevealed && (
              <button
                onClick={() => setActiveTab('coordination')}
                className={cn(
                  "px-8 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative",
                  activeTab === 'coordination' ? "text-trust-green" : "text-gray-400 hover:text-trust-blue"
                )}
              >
                Coordination Board
                {activeTab === 'coordination' && <div className="absolute bottom-0 left-0 w-full h-1 bg-trust-green" />}
              </button>
            )}
          </div>

          {activeTab === 'details' ? (
            <div className="space-y-16 animate-in fade-in duration-300">
              <ActivityHeader activityData={activityData} isRevealed={isRevealed} />
              {isHost && (
                <HostControls 
                  activityData={activityData}
                  participantsData={participantsData || []}
                  attendanceListData={attendanceListData || []}
                  onTransition={(data) => transitionMutation.mutate(data)}
                  onHostConfirm={(attendanceId) => hostConfirmMutation.mutate(attendanceId)}
                />
              )}
            </div>
          ) : (
            <div className="animate-in fade-in duration-300">
              <MessageBoard 
                activityId={id!} 
                isHost={isHost} 
                status={activityData.status} 
              />
            </div>
          )}
        </div>

        <ParticipantSidebar 
          activityData={activityData}
          isHost={isHost}
          status={status}
          hasRestriction={hasRestriction}
          onRequestAccess={() => {
            if (!hasRestriction) setIsCommitModalOpen(true);
          }}
          onCancelRequest={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
          activityId={id!}
        />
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
