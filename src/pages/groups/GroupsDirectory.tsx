import React, { useState } from 'react';
import { useGroups, useMyGroups, useJoinGroup, useLeaveGroup } from '@/hooks/useGroups';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, Users, Shield, ArrowRight, LogOut, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function GroupsDirectory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'explore' | 'my-groups'>('explore');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: allGroups, isLoading: isLoadingAll } = useGroups(searchQuery);
  const { data: myGroups, isLoading: isLoadingMy } = useMyGroups();

  const handleJoin = async (e: React.MouseEvent, groupId: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await joinMutation.mutateAsync(groupId);
    } catch (err) {
      console.error('Failed to join group:', err);
    }
  };

  const handleLeave = async (e: React.MouseEvent, groupId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to leave this group?')) {
      try {
        await leaveMutation.mutateAsync(groupId);
      } catch (err) {
        console.error('Failed to leave group:', err);
      }
    }
  };

  // We need specific mutations that can handle invalidating query cache
  const joinMutation = useJoinGroup('');
  const leaveMutation = useLeaveGroup('');

  const groupsToDisplay = activeTab === 'explore' ? allGroups : myGroups;
  const isLoading = activeTab === 'explore' ? isLoadingAll : isLoadingMy;

  const isMember = (groupId: string) => {
    return myGroups?.some((g) => g.id === groupId) ?? false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Groups & Clubs</h1>
          <p className="text-gray-500 mt-1">Connect and coordinate activities with trusted interest communities.</p>
        </div>
        {user && (
          <Link
            to="/groups/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white font-semibold rounded-xl hover:bg-[#043427] transition-all shadow-sm hover:shadow active:scale-95"
          >
            <Plus size={18} />
            <span>Create Group</span>
          </Link>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'explore'
                ? 'bg-[#064E3B]/10 text-[#064E3B]'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            Explore Groups
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('my-groups')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'my-groups'
                  ? 'bg-[#064E3B]/10 text-[#064E3B]'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              My Groups
            </button>
          )}
        </div>

        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search groups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-6 animate-pulse">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
              <div className="h-3 bg-gray-200 rounded w-full mb-2" />
              <div className="h-3 bg-gray-200 rounded w-5/6 mb-4" />
              <div className="h-9 bg-gray-200 rounded-xl w-full" />
            </div>
          ))}
        </div>
      ) : groupsToDisplay && groupsToDisplay.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groupsToDisplay.map((group) => {
            const joined = isMember(group.id);
            return (
              <div
                key={group.id}
                onClick={() => navigate(`/groups/${group.id}`)}
                className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer flex flex-col group relative overflow-hidden"
              >
                {/* Private Badge */}
                {group.is_private && (
                  <span className="absolute top-0 right-0 bg-gray-100 text-gray-600 px-3 py-1 rounded-bl-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <Shield size={10} /> Private
                  </span>
                )}

                <div className="flex items-center gap-4 mb-4">
                  {group.avatar_url ? (
                    <img
                      src={group.avatar_url}
                      alt={group.name}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-100 shadow-sm"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-[#064E3B]/10 rounded-xl flex items-center justify-center text-[#064E3B] font-bold text-lg">
                      {group.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors leading-tight">
                      {group.name}
                    </h3>
                    <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Users size={12} />
                      {group.is_private ? 'Members only' : 'Public interest group'}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-6 flex-1 line-clamp-2">
                  {group.description || 'No description provided.'}
                </p>

                {/* Card Action Buttons */}
                <div className="flex gap-2">
                  {user && (
                    joined ? (
                      <button
                        onClick={(e) => handleLeave(e, group.id)}
                        className="flex-1 py-2 px-3 border border-gray-200 text-gray-600 font-semibold rounded-xl text-xs hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all flex items-center justify-center gap-1.5"
                      >
                        <LogOut size={12} />
                        <span>Leave Group</span>
                      </button>
                    ) : (
                      !group.is_private && (
                        <button
                          onClick={(e) => handleJoin(e, group.id)}
                          className="flex-1 py-2 px-3 bg-[#064E3B] text-white font-semibold rounded-xl text-xs hover:bg-[#043427] transition-all flex items-center justify-center gap-1.5"
                        >
                          <Check size={12} />
                          <span>Join Group</span>
                        </button>
                      )
                    )
                  )}
                  <Link
                    to={`/groups/${group.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={`flex-1 py-2 px-3 border border-[#064E3B] text-[#064E3B] font-semibold rounded-xl text-xs hover:bg-[#064E3B]/5 transition-all flex items-center justify-center gap-1.5 ${
                      !user || (group.is_private && !joined) ? 'w-full' : ''
                    }`}
                  >
                    <span>View Group</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-3xl">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">No groups found</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-6">
            Try adjusting your search terms or explore other categories.
          </p>
          {user && (
            <Link
              to="/groups/create"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] text-white font-semibold rounded-xl text-sm hover:bg-[#043427] transition-all"
            >
              <Plus size={16} />
              <span>Create First Group</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
