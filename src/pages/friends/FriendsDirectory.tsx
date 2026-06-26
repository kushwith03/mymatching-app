import { useState, useMemo } from 'react';
import { useFriends, useFriendRequests, useAcceptFriendRequest, useRemoveFriend, FriendProfile } from '../../hooks/useFriends';
import { useInitiateDm } from '../../hooks/useInitiateDm';
import { UserCircle, Check, X, Search, MessageCircle, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/Skeleton';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FriendCardSkeleton = () => (
  <div className="flex items-center justify-between p-4 bg-surface rounded-2xl border border-surface-dim mb-3">
    <div className="flex items-center gap-4">
      <Skeleton className="w-14 h-14 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-5 w-32 rounded-md" />
        <Skeleton className="h-3 w-20 rounded-md" />
      </div>
    </div>
  </div>
);

const FriendRow = ({ friend, isRequest = false }: { friend: FriendProfile; isRequest?: boolean }) => {
  const acceptMutation = useAcceptFriendRequest();
  const removeMutation = useRemoveFriend();
  const initiateDm = useInitiateDm();
  const navigate = useNavigate();

  const handleAccept = (e: React.MouseEvent) => {
    e.stopPropagation();
    acceptMutation.mutate(friend.user_id);
  };

  const handleRejectOrRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeMutation.mutate(friend.user_id);
  };

  const handleAvatarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/profile/${friend.username || friend.user_id}`);
  };

  const handleRowClick = () => {
    if (isRequest) {
      navigate(`/profile/${friend.username || friend.user_id}`);
    } else {
      // It's a friend, open DM immediately like a chat app
      initiateDm.mutate(friend.user_id);
    }
  };

  return (
    <div 
      onClick={handleRowClick}
      className={cn(
        "flex items-center justify-between p-4 bg-surface rounded-2xl border border-transparent transition-all group cursor-pointer",
        "hover:bg-surface-dim hover:scale-[0.99] active:scale-95"
      )}
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div 
          onClick={handleAvatarClick}
          className="w-14 h-14 rounded-full overflow-hidden bg-canvas border border-surface-dim shrink-0 relative hover:ring-2 hover:ring-primary hover:ring-offset-2 transition-all shadow-sm"
        >
          {friend.profile_photo_url ? (
            <img src={friend.profile_photo_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-secondary">
              <UserCircle size={32} strokeWidth={1.5} />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-0.5">
          <h3 className="font-bold text-text-primary text-base">{friend.display_name}</h3>
          <p className="text-sm font-medium text-text-secondary">@{friend.username}</p>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-2">
        {isRequest ? (
          <>
            <button 
              onClick={handleAccept}
              disabled={acceptMutation.isPending}
              className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-surface hover:bg-primary-hover hover:scale-105 active:scale-95 transition-all shadow-elevation-1 disabled:opacity-50"
            >
              <Check size={18} strokeWidth={3} />
            </button>
            <button 
              onClick={handleRejectOrRemove}
              disabled={removeMutation.isPending}
              className="w-10 h-10 rounded-full bg-canvas border border-surface-dim flex items-center justify-center text-text-secondary hover:text-error hover:border-error/30 hover:bg-error/10 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
            >
              <X size={18} strokeWidth={2.5} />
            </button>
          </>
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            {initiateDm.isPending ? (
              <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            ) : (
              <MessageCircle size={20} className="text-primary fill-primary/20" />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const FriendsDirectory = () => {
  const { data: friends = [], isLoading: loadingFriends } = useFriends();
  const { data: requests = [], isLoading: loadingRequests } = useFriendRequests();
  
  const [activeTab, setActiveTab] = useState<'FRIENDS' | 'REQUESTS'>('FRIENDS');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter lists based on search query
  const filteredFriends = useMemo(() => {
    if (!searchQuery) return friends;
    const lowerQ = searchQuery.toLowerCase();
    return friends.filter(f => 
      f.display_name?.toLowerCase().includes(lowerQ) || 
      f.username?.toLowerCase().includes(lowerQ)
    );
  }, [friends, searchQuery]);

  const filteredRequests = useMemo(() => {
    if (!searchQuery) return requests;
    const lowerQ = searchQuery.toLowerCase();
    return requests.filter(f => 
      f.display_name?.toLowerCase().includes(lowerQ) || 
      f.username?.toLowerCase().includes(lowerQ)
    );
  }, [requests, searchQuery]);

  const activeData = activeTab === 'FRIENDS' ? filteredFriends : filteredRequests;
  const isLoading = activeTab === 'FRIENDS' ? loadingFriends : loadingRequests;

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col items-center">
      <div className="w-full max-w-2xl bg-surface border-x border-surface-dim min-h-screen shadow-2xl relative flex flex-col">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-surface/90 backdrop-blur-xl border-b border-surface-dim px-6 pt-10 pb-4 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">Network</h1>
          </div>

          {/* Segmented Control */}
          <div className="flex p-1 bg-canvas rounded-full border border-surface-dim">
            <button
              onClick={() => setActiveTab('FRIENDS')}
              className={cn(
                "flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300",
                activeTab === 'FRIENDS' 
                  ? "bg-surface shadow-elevation-1 text-primary" 
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              Friends ({friends.length})
            </button>
            <button
              onClick={() => setActiveTab('REQUESTS')}
              className={cn(
                "flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300 relative",
                activeTab === 'REQUESTS' 
                  ? "bg-surface shadow-elevation-1 text-primary" 
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              Requests
              {requests.length > 0 && (
                <span className="absolute top-2 right-4 w-2 h-2 rounded-full bg-error animate-pulse" />
              )}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input 
              type="text" 
              placeholder={activeTab === 'FRIENDS' ? "Search your friends..." : "Search pending requests..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-canvas border border-surface-dim rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-1">
              <FriendCardSkeleton />
              <FriendCardSkeleton />
              <FriendCardSkeleton />
              <FriendCardSkeleton />
            </div>
          ) : activeData.length > 0 ? (
            <div className="space-y-1">
              {activeData.map(friend => (
                <FriendRow key={friend.user_id} friend={friend} isRequest={activeTab === 'REQUESTS'} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
              <div className="w-20 h-20 bg-canvas rounded-full flex items-center justify-center border border-surface-dim shadow-inner">
                {activeTab === 'FRIENDS' ? (
                  <MessageCircle size={32} className="text-text-secondary opacity-50" />
                ) : (
                  <User size={32} className="text-text-secondary opacity-50" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-text-primary">
                  {searchQuery 
                    ? "No results found" 
                    : activeTab === 'FRIENDS' 
                      ? "No friends yet" 
                      : "No pending requests"}
                </p>
                <p className="text-sm text-text-secondary px-8">
                  {searchQuery 
                    ? "Try searching for a different name or username."
                    : activeTab === 'FRIENDS'
                      ? "Attend activities and connect with people to build your network."
                      : "When people want to connect with you, their requests will appear here."}
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default FriendsDirectory;
