import React, { useState } from 'react';
import { useClubs, useMyClubs, useJoinClub } from '@/hooks/useClubs';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, Users, Shield, ArrowRight, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function DiscoverClubs() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'explore' | 'my-clubs'>('explore');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: allClubs, isLoading: isLoadingAll } = useClubs(searchQuery);
  const { data: myClubs, isLoading: isLoadingMy } = useMyClubs();

  const joinMutation = useJoinClub();

  const handleJoin = async (e: React.MouseEvent, clubId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/auth/login');
      return;
    }
    try {
      await joinMutation.mutateAsync(clubId);
      // Wait, could show success toast
    } catch (err) {
      console.error('Failed to join club:', err);
    }
  };

  const clubsToDisplay = activeTab === 'explore' ? allClubs : myClubs;
  const isLoading = activeTab === 'explore' ? isLoadingAll : isLoadingMy;

  const isMember = (clubId: string) => {
    return myClubs?.some((c: any) => c.id === clubId) ?? false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clubs & Squads</h1>
          <p className="text-gray-500 mt-1">Connect and coordinate activities with trusted interest communities.</p>
        </div>
        {user && (
          <Link
            to="/clubs/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white font-semibold rounded-xl hover:bg-[#043427] transition-all shadow-sm hover:shadow active:scale-95"
          >
            <Plus size={18} />
            <span>Create Club</span>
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
            Explore Clubs
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('my-clubs')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'my-clubs'
                  ? 'bg-[#064E3B]/10 text-[#064E3B]'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              My Clubs
            </button>
          )}
        </div>

        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search clubs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] text-sm"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-[#064E3B] border-t-transparent rounded-full" />
        </div>
      ) : clubsToDisplay && clubsToDisplay.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubsToDisplay.map((club: any) => {
            const joined = isMember(club.id);
            return (
              <div
                key={club.id}
                onClick={() => navigate(`/clubs/${club.slug || club.id}`)}
                className="bg-white border border-gray-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer flex flex-col group relative overflow-hidden"
              >
                {/* Cover Image Background */}
                <div className="h-24 w-full bg-gray-100 relative">
                  {club.cover_image_url ? (
                    <img src={club.cover_image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-gray-100 to-gray-200" />
                  )}
                  {club.is_private && (
                    <span className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 backdrop-blur-sm">
                      <Shield size={10} /> Private
                    </span>
                  )}
                </div>

                <div className="p-6 pt-0 relative flex-1 flex flex-col">
                  {/* Logo Overlay */}
                  <div className="flex items-end justify-between mb-3 -mt-8 relative z-10">
                    {club.logo_url ? (
                      <img
                        src={club.logo_url}
                        alt={club.name}
                        className="w-16 h-16 rounded-xl object-cover border-4 border-white shadow-sm bg-white"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl border-4 border-white shadow-sm bg-[#064E3B] flex items-center justify-center text-white font-bold text-2xl">
                        {club.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-[#064E3B] transition-colors leading-tight line-clamp-1">
                      {club.name}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {club.member_count || 1} members
                      </span>
                      <span className="px-1.5 py-0.5 bg-gray-100 rounded-full font-medium">
                        {club.category}
                      </span>
                      <span>{club.city}</span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mt-4 mb-6 flex-1 line-clamp-2">
                    {club.description || 'No description provided.'}
                  </p>

                  {/* Card Action Buttons */}
                  <div className="flex gap-2">
                    {joined ? (
                      <button
                        disabled
                        className="flex-1 py-2 px-3 bg-gray-100 text-gray-600 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 opacity-70"
                      >
                        <Check size={12} />
                        <span>Joined</span>
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleJoin(e, club.id)}
                        disabled={joinMutation.isPending}
                        className="flex-1 py-2 px-3 bg-[#064E3B] text-white font-semibold rounded-xl text-xs hover:bg-[#043427] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {club.is_private ? 'Request to Join' : 'Join Club'}
                      </button>
                    )}
                    <Link
                      to={`/clubs/${club.slug || club.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`flex-1 py-2 px-3 border border-[#064E3B] text-[#064E3B] font-semibold rounded-xl text-xs hover:bg-[#064E3B]/5 transition-all flex items-center justify-center gap-1.5`}
                    >
                      <span>View Club</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-3xl">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">No clubs found</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-6">
            Try adjusting your search terms or explore other categories.
          </p>
          {user && (
            <Link
              to="/clubs/create"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] text-white font-semibold rounded-xl text-sm hover:bg-[#043427] transition-all"
            >
              <Plus size={16} />
              <span>Create First Club</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
