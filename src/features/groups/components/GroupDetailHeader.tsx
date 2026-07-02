import React from 'react';
import { Users, Trash2, Check } from 'lucide-react';

interface GroupDetailHeaderProps {
  group: any;
  members: any[];
  user: any;
  isUserMember: boolean;
  isOwner: boolean;
  onJoin: () => void;
  onLeave: () => void;
  onDeleteGroup: () => void;
}

export const GroupDetailHeader: React.FC<GroupDetailHeaderProps> = ({
  group,
  members,
  user,
  isUserMember,
  isOwner,
  onJoin,
  onLeave,
  onDeleteGroup,
}) => {
  return (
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
                    onClick={onLeave}
                    className="px-5 py-2.5 border border-gray-200 text-gray-600 font-semibold rounded-xl text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all shadow-sm active:scale-95"
                  >
                    Leave Group
                  </button>
                )}
                {isOwner && (
                  <button
                    onClick={onDeleteGroup}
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
                  onClick={onJoin}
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
  );
};
