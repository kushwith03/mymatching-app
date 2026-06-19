import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useClub, useJoinClub } from '@/hooks/useClubs';
import { useAuthStore } from '@/store/authStore';
import { Users, MapPin, Tag, Shield, Calendar, ArrowLeft, MoreVertical, MessageSquare } from 'lucide-react';
import ClubFeed from './components/ClubFeed';
import ClubMembers from './components/ClubMembers';

export default function ClubProfile() {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const { data: club, isLoading } = useClub(idOrSlug as string);
  const joinMutation = useJoinClub();

  const [activeTab, setActiveTab] = useState<'feed' | 'activities' | 'members' | 'about'>('feed');

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-[#064E3B] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!club) {
    return <div className="text-center py-20">Club not found.</div>;
  }

  const handleJoin = async () => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
    try {
      await joinMutation.mutateAsync(club.id);
    } catch (err) {
      console.error('Failed to join:', err);
    }
  };

  return (
    <div className="min-h-full bg-canvas pb-24">
      {/* Header / Cover */}
      <div className="relative h-64 md:h-80 w-full bg-gray-200">
        {club.cover_image_url ? (
          <img src={club.cover_image_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Top actions */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <button 
            onClick={() => navigate('/clubs')}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <button className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 sm:-mt-24 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6">
            {/* Logo */}
            <div className="shrink-0 relative">
              {club.logo_url ? (
                <img 
                  src={club.logo_url} 
                  alt={club.name} 
                  className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-white object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-[#064E3B] flex items-center justify-center text-white text-5xl font-bold">
                  {club.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              {club.is_private && (
                <div className="absolute -top-2 -right-2 bg-black text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm border-2 border-white">
                  <Shield size={12} />
                  Private
                </div>
              )}
            </div>

            {/* Title & Stats */}
            <div className="flex-1 pb-2">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">{club.name}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-gray-600 mt-2">
                <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg">
                  <Tag size={14} className="text-gray-400" />
                  {club.category}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-gray-400" />
                  {club.city}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-gray-400" />
                  {club.member_count || 1} members
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pb-2 sm:w-auto w-full">
              <button
                onClick={handleJoin}
                disabled={joinMutation.isPending}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#064E3B] text-white font-bold rounded-xl shadow-sm hover:bg-[#043427] transition-all disabled:opacity-50 flex items-center justify-center"
              >
                {joinMutation.isPending ? 'Joining...' : 'Join Club'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8 overflow-x-auto custom-scrollbar">
          <nav className="flex space-x-8 min-w-max px-2">
            {[
              { id: 'feed', label: 'Feed', icon: MessageSquare },
              { id: 'activities', label: 'Activities', icon: Calendar },
              { id: 'members', label: 'Members', icon: Users },
              { id: 'about', label: 'About', icon: Shield },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  whitespace-nowrap py-4 px-1 border-b-2 font-bold text-sm flex items-center gap-2 transition-colors
                  ${activeTab === tab.id
                    ? 'border-[#064E3B] text-[#064E3B]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-8 min-h-[400px]">
          {activeTab === 'feed' && <ClubFeed clubId={club.id} isPrivate={club.is_private} />}
          {activeTab === 'activities' && (
            <div className="text-center py-10 text-gray-500">
              Activities feed coming soon.
            </div>
          )}
          {activeTab === 'members' && <ClubMembers clubId={club.id} />}
          {activeTab === 'about' && (
            <div className="space-y-8 max-w-3xl">
              <section>
                <h3 className="text-lg font-bold text-gray-900 mb-3">About Us</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {club.description}
                </p>
              </section>
              {club.rules && (
                <section>
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield size={18} className="text-[#064E3B]" />
                    Club Rules
                  </h3>
                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {club.rules}
                    </p>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
