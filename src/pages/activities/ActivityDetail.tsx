import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  ChevronLeft, Clock, Users, XCircle, 
  MapPin, Calendar, ShieldCheck, Info, Star
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTrustRestrictions } from '@/hooks/useTrustInsights';
import CommitmentModal from './CommitmentModal';
import HostControls from './components/HostControls';
import MessageBoard from './components/MessageBoard';
import ActivityImage from '@/components/activities/ActivityImage';
import ActivityLocationMap from './components/ActivityLocationMap';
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
    enabled: !!id,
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
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-trust-red">
          <XCircle size={40} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight uppercase">Activity Not Found</h1>
          <p className="text-gray-500 font-medium leading-relaxed">
            The requested activity may have been cancelled, removed, or the link is invalid.
          </p>
        </div>
        <Link to="/" className="inline-block bg-[#064E3B] text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-90">
          Return to Marketplace
        </Link>
      </div>
    </div>
  );

  const isHost = user?.id === activityData.host_id;
  const status = participationData?.status;
  const isRevealed = isHost || status === 'APPROVED';
  const spotsLeft = activityData.max_participants - activityData.approved_count;
  const startTime = new Date(activityData.start_time);
  const hasRestriction = Array.isArray(restrictionsData) && restrictionsData.length > 0;

  const approvedParticipants = participantsData?.filter((p: any) => p.status === 'APPROVED') || [];

  const userScore = user ? parseFloat((user as any).reliability_score || '5.0') * 200 : 0;
  const isTier0 = !user?.phone_number;
  const meetsScoreReq = !activityData.min_reliability_score || userScore >= activityData.min_reliability_score;
  const meetsTierReq = !activityData.require_identity_tier || (user?.identity_tier || 0) >= activityData.require_identity_tier;
  
  // To join ANY activity, you must be at least Tier 1 (Phone)
  const canRequest = !isTier0 && meetsScoreReq && meetsTierReq;

  const getRequirementLabel = () => {
    if (isTier0) return 'Verify Mobile to Join';
    if (!meetsScoreReq) return `Min Score ${activityData.min_reliability_score} Required`;
    if (!meetsTierReq) {
      const tierLabel = activityData.require_identity_tier === 2 ? 'Gov ID' : 'Mobile';
      return `${tierLabel} Verification Required`;
    }
    return null;
  };

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      {/* Sticky Sub-Header */}
      <div className="px-4 lg:px-12 h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-[#064E3B] transition-colors group">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="hidden md:inline font-bold uppercase tracking-widest text-[10px]">Explore</span>
        </Link>
        <div className="flex items-center gap-3 lg:gap-6">
          <div className="flex items-center gap-1 lg:gap-2">
            <button
              onClick={() => setActiveTab('details')}
              className={cn(
                "px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all",
                activeTab === 'details' ? "bg-[#064E3B]/5 text-[#064E3B]" : "text-gray-400 hover:text-gray-600"
              )}
            >
              Details
            </button>
            {isRevealed && (
              <button
                onClick={() => setActiveTab('coordination')}
                className={cn(
                  "px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all",
                  activeTab === 'coordination' ? "bg-[#064E3B]/5 text-[#064E3B]" : "text-gray-400 hover:text-gray-600"
                )}
              >
                Chat
              </button>
            )}
          </div>
          <div className="h-6 w-px bg-[#E5E7EB] hidden md:block" />
          <span className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-widest bg-[#064E3B]/5 px-3 py-1 rounded-full border border-[#064E3B]/10">
            {activityData.category}
          </span>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 p-4 lg:p-12">
        {/* Left Column: Main Content (Stacked on Mobile) */}
        <div className="order-1 lg:col-span-8 space-y-8 lg:space-y-12">
          {activeTab === 'details' ? (
            <div className="space-y-8 lg:space-y-12 animate-in fade-in duration-500">
              
              {isHost && (
                <div className="lg:hidden">
                   <HostControls 
                     activityData={activityData}
                     participantsData={participantsData || []}
                     onTransition={(data) => transitionMutation.mutate(data)} 
                   />
                </div>
              )}

              {/* Hero Image */}
              <div className="relative aspect-video lg:aspect-[21/9] w-full rounded-[24px] lg:rounded-[32px] overflow-hidden shadow-soft-xl bg-gray-200">
                <ActivityImage 
                  title={activityData.title} 
                  category={activityData.category} 
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Title & Summary */}
              <div className="space-y-4 lg:space-y-6">
                <h1 className="text-2xl lg:text-4xl font-bold text-gray-900 tracking-tight leading-tight uppercase">
                  {activityData.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 lg:gap-6">
                  <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
                    <Calendar size={16} className="text-[#064E3B]" />
                    <span className="text-[11px] lg:text-sm font-bold text-gray-700">
                      {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
                    <Clock size={16} className="text-[#064E3B]" />
                    <span className="text-[11px] lg:text-sm font-bold text-gray-700">
                      {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 bg-white rounded-xl lg:rounded-2xl border border-[#E5E7EB] shadow-soft">
                    <MapPin size={16} className="text-[#064E3B]" />
                    <span className="text-[11px] lg:text-sm font-bold text-gray-700">{activityData.venue_locality || 'Nearby'}</span>
                  </div>
                </div>
              </div>

              {/* Desktop Host Controls */}
              {isHost && (
                <div className="hidden lg:block">
                   <HostControls 
                     activityData={activityData}
                     participantsData={participantsData || []}
                     onTransition={(data) => transitionMutation.mutate(data)} 
                   />
                </div>
              )}


              {/* "The Plan" Section */}
              <div className="space-y-3 lg:space-y-4">
                <div className="flex items-center gap-2 text-gray-400">
                  <Info size={16} />
                  <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">The Plan</h2>
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
                  <div className="prose prose-sm max-w-none text-gray-600 font-medium leading-relaxed whitespace-pre-wrap text-sm">
                    {activityData.description || "No description provided for this intent."}
                  </div>
                </div>
              </div>

              {/* "Meet Your Host" Section (TRUST CORE) */}
              <div className="space-y-3 lg:space-y-4">
                <div className="flex items-center gap-2 text-gray-400">
                  <ShieldCheck size={16} />
                  <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Meet Your Host</h2>
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 flex flex-col md:flex-row gap-8 lg:gap-10 shadow-soft relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#064E3B]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  
                  <div className="relative z-10 flex flex-col items-center text-center space-y-3 shrink-0">
                    <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-[#064E3B] flex items-center justify-center text-white text-2xl lg:text-3xl font-bold border-4 border-white shadow-xl">
                      {activityData.host_display_name?.slice(0, 1) || 'H'}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-center gap-1.5">
                        <p className="text-base lg:text-lg font-bold text-gray-900 uppercase tracking-tight">{activityData.host_display_name}</p>
                        <ShieldCheck size={14} className="text-[#064E3B]" />
                      </div>
                      <p className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-widest bg-[#064E3B]/5 px-2 py-0.5 rounded-full inline-block border border-[#064E3B]/10">Verified Host</p>
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 space-y-6 lg:space-y-8">
                    <div className="grid grid-cols-3 gap-4 lg:gap-6 border-b lg:border-none pb-4 lg:pb-0">
                      <div className="space-y-1 text-center lg:text-left">
                        <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Reputation</p>
                        <p className="text-base lg:text-xl font-bold text-gray-900">{activityData.host_reliability_score || '4.9'} <span className="text-[10px] text-gray-400 ml-0.5">★</span></p>
                      </div>
                      <div className="space-y-1 text-center lg:text-left border-x lg:border-none px-2">
                        <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Hosted</p>
                        <p className="text-base lg:text-xl font-bold text-gray-900">12+</p>
                      </div>
                      <div className="space-y-1 text-center lg:text-left">
                        <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Since</p>
                        <p className="text-base lg:text-xl font-bold text-gray-900">2023</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                       <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">About Host</p>
                       <p className="text-xs lg:text-sm text-gray-600 font-medium leading-relaxed">
                         Active member of the community focusing on sports and outdoor activities. I value punctuality and clear communication.
                       </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* "Who’s Coming" Section */}
              <div className="space-y-3 lg:space-y-4 pb-12">
                <div className="flex items-center gap-2 text-gray-400 px-1">
                  <Users size={16} />
                  <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Who's Coming</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-6">
                  {approvedParticipants.length > 0 ? approvedParticipants.map((p: any) => (
                    <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-xl lg:rounded-2xl p-4 flex items-center gap-3 lg:gap-4 shadow-soft hover:border-[#064E3B]/20 transition-all group">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold text-[10px] shadow-inner border border-gray-100 shrink-0">
                        {p.user_display_name?.slice(0, 1) || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] lg:text-xs font-bold text-gray-900 truncate uppercase">{p.user_display_name}</p>
                        <p className="text-[8px] lg:text-[9px] font-bold text-[#064E3B] uppercase tracking-wider mt-0.5">Trusted</p>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full py-10 lg:py-12 text-center bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] border-dashed">
                      <p className="text-[10px] lg:text-xs font-bold text-gray-400 uppercase tracking-widest">Be the first to join</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="animate-in fade-in duration-500">
              <MessageBoard 
                activityId={id!} 
                isHost={isHost} 
                status={activityData.status} 
              />
            </div>
          )}
        </div>

        {/* Right Column: Action Widget (Sticky) */}
        <div className="order-2 lg:col-span-4 lg:block">
          <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
            <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 shadow-soft-xl space-y-6 lg:space-y-8 relative overflow-hidden">
               <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />
               
               <div className="flex items-center justify-between">
                 <div className="space-y-1">
                   <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Participation</p>
                   <p className="text-xl lg:text-2xl font-bold text-gray-900">
                     {activityData.is_free ? 'Free' : 'Self-Paid'}
                   </p>
                 </div>
                 <div className="text-right space-y-1">
                   <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Availability</p>
                   <p className={cn(
                     "text-base lg:text-lg font-bold uppercase",
                     spotsLeft <= 3 ? "text-orange-600" : "text-gray-900"
                   )}>
                     {spotsLeft} spots left
                   </p>
                 </div>
               </div>

               <div className="space-y-4">
                 {/* Join Requirements Display */}
                 {(activityData.min_reliability_score > 0 || activityData.require_identity_tier > 0) && (
                   <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                     <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Host Requirements</p>
                     <div className="flex flex-wrap gap-2">
                        {activityData.min_reliability_score > 0 && (
                          <div className={cn(
                            "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                            meetsScoreReq ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-red-50 text-red-600"
                          )}>
                            <Star size={10} className={meetsScoreReq ? "fill-[#064E3B]" : "fill-red-600"} />
                            RS {activityData.min_reliability_score}+
                          </div>
                        )}
                        {activityData.require_identity_tier > 0 && (
                          <div className={cn(
                            "flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase",
                            meetsTierReq ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-red-50 text-red-600"
                          )}>
                            <ShieldCheck size={10} />
                            {activityData.require_identity_tier === 2 ? 'Gov ID' : 'Phone'} Verified
                          </div>
                        )}
                     </div>
                   </div>
                 )}

                 {!status ? (
                   <button 
                     onClick={() => setIsCommitModalOpen(true)}
                     disabled={hasRestriction || activityData.status !== 'OPEN' || !canRequest}
                     className="w-full py-4 bg-[#064E3B] text-white rounded-xl lg:rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:grayscale"
                   >
                     {activityData.status === 'FULL' ? 'Activity Full' : getRequirementLabel() || 'Request to Join'}
                   </button>
                 ) : (
                   <div className="space-y-4">
                     <div className={cn(
                       "p-4 rounded-xl lg:rounded-2xl text-center border font-bold uppercase text-[9px] lg:text-[10px] tracking-widest",
                       status === 'APPROVED' ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                       status === 'PENDING' ? "bg-amber-50 border-amber-100 text-amber-700" :
                       "bg-gray-100 border-gray-200 text-gray-500"
                     )}>
                       Status: {status}
                     </div>
                     {(status === 'PENDING' || status === 'APPROVED') && (
                       <button 
                         onClick={() => transitionMutation.mutate({ participationId: participationData.id, status: 'CANCEL' })}
                         className="w-full py-3 border border-red-100 text-red-600 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 transition-colors"
                       >
                         {status === 'APPROVED' ? 'Withdraw Participation' : 'Cancel Request'}
                       </button>
                     )}
                   </div>
                 )}
                 <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl lg:rounded-2xl border border-gray-100">
                   <ShieldCheck size={16} className="text-[#064E3B] shrink-0 mt-0.5" />
                   <p className="text-[10px] text-gray-500 font-medium leading-relaxed uppercase tracking-tighter">
                     Your trust score will be shared with the host. Higher scores get priority access.
                   </p>
                 </div>
               </div>
            </div>

            {/* Small Map View Footer */}
            <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] overflow-hidden shadow-soft h-56 lg:h-64 relative group">
               <ActivityLocationMap activityData={activityData} isRevealed={isRevealed} />
               <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl lg:rounded-2xl border border-white/50 shadow-lg z-[1000] opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#064E3B]" />
                    <p className="text-[9px] lg:text-[10px] font-bold text-gray-900 uppercase truncate">
                      {isRevealed ? activityData.venue_name : `${activityData.venue_locality} (Protected)`}
                    </p>
                  </div>
               </div>
            </div>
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
