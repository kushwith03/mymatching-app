import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  useGroupDetails,
  useJoinGroup,
  useLeaveGroup,
  useDeleteGroup,
} from "@/features/groups/hooks/useGroups";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { ArrowLeft } from "lucide-react";
import GroupChat from "./components/GroupChat";
import GroupMembersList from "./components/GroupMembersList";
import GroupActivitiesList from "./components/GroupActivitiesList";
import GroupDetailSkeleton from "./components/GroupDetailSkeleton";
import { GroupDetailHeader } from "./components/GroupDetailHeader";
import { GroupDetailTabs } from "./components/GroupDetailTabs";

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"activities" | "members" | "chat">("activities");

  const groupId = id || "";
  const { data: details, isLoading: isLoadingDetails } = useGroupDetails(groupId);

  const { data: groupActivities, isLoading: isLoadingActivities } = useQuery({
    queryKey: ["group-activities", groupId],
    queryFn: async () => {
      const { data } = await api.get("/activities", { params: { groupId } });
      return data.activities;
    },
    enabled: !!groupId,
  });

  const joinMutation = useJoinGroup(groupId);
  const leaveMutation = useLeaveGroup(groupId);
  const deleteGroupMutation = useDeleteGroup();

  const isUserMember = !!details?.userMembership;
  const userRole = details?.userMembership?.role;
  const isOwner = userRole === "OWNER";

  if (isLoadingDetails) {
    return <GroupDetailSkeleton />;
  }

  if (!details) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Group Not Found
        </h2>
        <p className="text-gray-500 mb-6">
          The group you are looking for does not exist or has been deleted.
        </p>
        <Link
          to="/groups"
          className="px-5 py-2.5 bg-[#064E3B] text-white font-semibold rounded-xl"
        >
          Back to Groups
        </Link>
      </div>
    );
  }

  const { group, members } = details;

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync(groupId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeave = async () => {
    if (confirm("Are you sure you want to leave this group?")) {
      try {
        await leaveMutation.mutateAsync(groupId);
        setActiveTab("activities");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteGroup = async () => {
    if (
      confirm(
        "CRITICAL: Are you sure you want to delete this group? This action is permanent.",
      )
    ) {
      try {
        await deleteGroupMutation.mutateAsync(group.id);
        navigate("/groups");
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        to="/groups"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-[#064E3B] transition-all text-sm font-semibold mb-6 group"
      >
        <ArrowLeft
          size={16}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span>Back to Groups</span>
      </Link>

      <GroupDetailHeader
        group={group}
        members={members}
        user={user}
        isUserMember={isUserMember}
        isOwner={isOwner}
        onJoin={handleJoin}
        onLeave={handleLeave}
        onDeleteGroup={handleDeleteGroup}
      />

      <GroupDetailTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activitiesCount={groupActivities?.length || 0}
        membersCount={members.length}
        isUserMember={isUserMember}
      />

      {/* Tab Panels */}
      {activeTab === "activities" && (
        <GroupActivitiesList
          groupId={groupId}
          activities={groupActivities}
          isLoading={isLoadingActivities}
          isUserMember={isUserMember}
        />
      )}

      {activeTab === "members" && (
        <GroupMembersList
          groupId={groupId}
          members={members}
          userRole={userRole || ""}
        />
      )}

      <GroupChat
        groupId={groupId}
        isActive={activeTab === "chat" && isUserMember}
      />
    </div>
  );
}
