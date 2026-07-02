import { useParams } from "react-router-dom";
import { useActivityDetail } from "@/features/activities/hooks/useActivityDetail";
import MessageBoard from "@/features/activities/components/MessageBoard";
import ChatSkeleton from "@/components/ui/ChatSkeleton";

export default function ActivityChatWrapper() {
  const { id } = useParams<{ id: string }>();

  const { activityData, isActivityLoading, activityError, isHost } =
    useActivityDetail(id);

  if (isActivityLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F9FAFB]">
        <ChatSkeleton />
      </div>
    );
  }

  if (activityError || !activityData) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white">
        <p className="text-gray-500 font-medium">Activity not found.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <MessageBoard
        activityId={id!}
        isHost={isHost}
        status={activityData.status}
        hostId={activityData.host_id}
      />
    </div>
  );
}
