import React from 'react';
import { Calendar, Users, MessageSquare } from 'lucide-react';

interface GroupDetailTabsProps {
  activeTab: "activities" | "members" | "chat";
  setActiveTab: (tab: "activities" | "members" | "chat") => void;
  activitiesCount: number;
  membersCount: number;
  isUserMember: boolean;
}

export const GroupDetailTabs: React.FC<GroupDetailTabsProps> = ({
  activeTab,
  setActiveTab,
  activitiesCount,
  membersCount,
  isUserMember,
}) => {
  return (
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
        <span>Activities ({activitiesCount})</span>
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
        <span>Members ({membersCount})</span>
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
  );
};
