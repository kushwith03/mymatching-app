import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  useGroupDetails,
  useJoinGroup,
  useLeaveGroup,
  useDeleteGroup,
} from "@/hooks/useGroups";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import {
  ArrowLeft,
  Users,
  Calendar,
  MessageSquare,
  Trash2,
  Check,
} from "lucide-react";
import GroupChat from "./components/GroupChat";
import GroupMembersList from "./components/GroupMembersList";
import GroupActivitiesList from "./components/GroupActivitiesList";
import GroupDetailSkeleton from "./components/GroupDetailSkeleton";

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"activities" | "members" | "chat">(
    "activities",
  );

  const groupId = id || "";
  const { data: details, isLoading: isLoadingDetails } =
    useGroupDetails(groupId);

  // Fetch group activities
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

      {/* Profile Header */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-sm mb-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 relative z-10">
          {group.avatar_url ? (
            <img
              src={group.avatar_url}
              alt={group.name}
              className="w-24 h-24 rounded-2xl object-cover border border-gray-100 shadow-sm"
            />
          ) : (
            <div className="w-24 h-24 bg-[#064E3B]/10 rounded-2xl flex items-center justify-center text-[#064E3B] font-bold text-3xl">
              {group.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                {group.name}
              </h1>
              <span
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${
                  group.is_private
                    ? "bg-gray-100 text-gray-700"
                    : "bg-[#064E3B]/10 text-[#064E3B]"
                }`}
              >
                {group.is_private ? "Private Club" : "Public Explorer"}
              </span>
            </div>

            <p className="text-gray-600 text-sm max-w-2xl">
              {group.description || "No description provided."}
            </p>

            <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
              <span className="flex items-center gap-1">
                <Users size={14} />
                {members.length} {members.length === 1 ? "member" : "members"}
              </span>
              <span>•</span>
              <span>
                Created {new Date(group.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto mt-4 md:mt-0">
            {user &&
              (isUserMember ? (
                <>
                  {!isOwner && (
                    <button
                      onClick={handleLeave}
                      className="px-5 py-2.5 border border-gray-200 text-gray-600 font-semibold rounded-xl text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all shadow-sm active:scale-95"
                    >
                      Leave Group
                    </button>
                  )}
                  {isOwner && (
                    <button
                      onClick={handleDeleteGroup}
                      className="px-5 py-2.5 border border-red-200 text-red-600 font-semibold rounded-xl text-sm hover:bg-red-50 transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                    >
                      <Trash2 size={15} />
                      <span>Delete Group</span>
                    </button>
                  )}
                </>
              ) : (
                !group.is_private && (
                  <button
                    onClick={handleJoin}
                    className="px-6 py-2.5 bg-[#064E3B] text-white font-semibold rounded-xl text-sm hover:bg-[#043427] transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                  >
                    <Check size={16} />
                    <span>Join Group</span>
                  </button>
                )
              ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8">
        <button
          onClick={() => setActiveTab("activities")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === "activities"
              ? "border-[#064E3B] text-[#064E3B]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Calendar size={16} />
          <span>Activities ({groupActivities?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab("members")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === "members"
              ? "border-[#064E3B] text-[#064E3B]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Users size={16} />
          <span>Members ({members.length})</span>
        </button>

        {isUserMember && (
          <button
            onClick={() => setActiveTab("chat")}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
              activeTab === "chat"
                ? "border-[#064E3B] text-[#064E3B]"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <MessageSquare size={16} />
            <span>Group Chat</span>
          </button>
        )}
      </div>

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
