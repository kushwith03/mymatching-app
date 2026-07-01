import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

import HostVettingQueue from "./host/HostVettingQueue";
import HostGuestList from "./host/HostGuestList";
import HostLogisticsCard from "./host/HostLogisticsCard";
import HostCoordinationCard from "./host/HostCoordinationCard";

interface HostControlsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activityData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  participantsData: any[];
  onTransition: (data: { participationId: string; status: string }) => void;
  onOpenVettingChat?: (participationId: string) => void;
}

export default function HostControls({
  activityData,
  participantsData,
  onTransition,
  onOpenVettingChat,
}: HostControlsProps) {
  const pendingRequests = participantsData.filter(
    (p) => p.status === "PENDING",
  );
  const approvedGuests = participantsData.filter(
    (p) => p.status === "APPROVED",
  );

  const queryClient = useQueryClient();
  const hostConfirmMutation = useMutation({
    mutationFn: async (participationId: string) => {
      await api.post(`/activities/attendance/${activityData.id}/host-confirm`, {
        participationId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activity", activityData.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["activity-participants", activityData.id],
      });
    },
  });

  const startTime = new Date(activityData.start_time);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Left Column: Management Area (Vetting + Guests) */}
      <div className="order-1 lg:col-span-8 space-y-8 lg:space-y-12">
        {/* 1. Page Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft gap-4">
          <div className="space-y-1">
            <h2 className="text-lg lg:text-xl font-bold text-gray-900 uppercase tracking-tight">
              Manage Intent
            </h2>
            <p className="text-xs lg:text-sm font-medium text-gray-500 truncate max-w-[300px]">
              {activityData.title}
            </p>
          </div>
          <div className="px-4 py-2 bg-[#064E3B]/5 border border-[#064E3B]/10 rounded-xl lg:rounded-2xl shrink-0">
            <p className="text-[9px] lg:text-[10px] font-black text-[#064E3B] uppercase tracking-widest text-center">
              {activityData.approved_count}/{activityData.max_participants}{" "}
              Spots Filled
            </p>
          </div>
        </div>

        <HostVettingQueue
          pendingRequests={pendingRequests}
          onTransition={onTransition}
          onOpenVettingChat={onOpenVettingChat}
        />

        <HostGuestList
          approvedGuests={approvedGuests}
          hostConfirmMutation={hostConfirmMutation}
        />
      </div>

      {/* Right Column: Activity Logistics & Actions (Stacked on Mobile) */}
      <div className="order-2 lg:col-span-4 space-y-6 lg:space-y-8 pb-12 lg:pb-0">
        <HostLogisticsCard activityData={activityData} startTime={startTime} />
        <HostCoordinationCard
          approvedGuestsCount={approvedGuests.length}
          activityId={activityData.id}
        />
      </div>
    </div>
  );
}
