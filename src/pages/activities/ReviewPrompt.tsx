import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Star, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import ReviewModal from '@/pages/activities/ReviewModal';

export default function ReviewPrompt() {
  const queryClient = useQueryClient();
  const [selectedReview, setSelectedReview] = useState<any>(null);

  const { data: pendingData, isLoading } = useQuery({
    queryKey: ['pending-reviews'],
    queryFn: async () => {
      const { data } = await api.get('/reviews/pending');
      return data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (reviewData: { rating: number; comment: string }) => {
      const { activity_id, reviewee_id } = selectedReview;
      const { data } = await api.post(`/activities/${activity_id}/reviews`, {
        revieweeId: reviewee_id,
        ...reviewData,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-reviews'] });
      setSelectedReview(null);
    },
  });

  if (isLoading) return null;

  const hasPending = pendingData?.participations?.length > 0 || pendingData?.hosted?.length > 0;
  if (!hasPending) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-trust-blue">
        <Star size={20} className="fill-amber-400 text-amber-400" />
        <h2 className="text-xl font-bold text-foreground tracking-tight">Pending Reviews</h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {pendingData.participations.map((activity: any) => (
          <div 
            key={activity.id} 
            onClick={() => setSelectedReview({ activity_id: activity.id, reviewee_id: activity.host_id, targetName: 'the Host', role: 'Host' })}
            className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm hover:border-trust-green/20 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Rate Host</p>
                <p className="font-bold text-foreground truncate max-w-[200px] group-hover:text-trust-green transition-colors">{activity.title}</p>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-trust-green transition-colors" />
            </div>
          </div>
        ))}

        {pendingData.hosted.map((p: any) => (
          <div 
            key={`${p.activity_id}-${p.participant_id}`} 
            onClick={() => setSelectedReview({ activity_id: p.activity_id, reviewee_id: p.participant_id, targetName: 'the Participant', role: 'Participant' })}
            className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm hover:border-trust-green/20 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Rate Participant</p>
                <p className="font-bold text-foreground truncate max-w-[200px] group-hover:text-trust-green transition-colors">{p.activity_title}</p>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-trust-green transition-colors" />
            </div>
          </div>
        ))}
      </div>

      <ReviewModal 
        isOpen={!!selectedReview}
        onClose={() => setSelectedReview(null)}
        onSubmit={(data) => reviewMutation.mutate(data)}
        isLoading={reviewMutation.isPending}
        targetName={selectedReview?.targetName}
        role={selectedReview?.role}
      />
    </div>
  );
}
