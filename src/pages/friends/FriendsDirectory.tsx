import { useFriends, useFriendRequests, useAcceptFriendRequest, useRemoveFriend, FriendProfile } from '../../hooks/useFriends';
import { UserCircle, Check, X, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const FriendCardSkeleton = () => (
  <div className="bg-surface rounded-lg border border-surface-dim p-4 flex items-center justify-between animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-surface-dim"></div>
      <div className="space-y-2">
        <div className="h-4 bg-surface-dim rounded w-24"></div>
        <div className="h-3 bg-surface-dim rounded w-16"></div>
        <div className="h-4 bg-surface-dim rounded-full w-20 mt-1"></div>
      </div>
    </div>
    <div className="w-10 h-10 rounded-lg bg-surface-dim"></div>
  </div>
);

const FriendCard = ({ friend, isRequest = false }: { friend: FriendProfile; isRequest?: boolean }) => {
  const acceptMutation = useAcceptFriendRequest();
  const removeMutation = useRemoveFriend();

  const handleAccept = () => {
    acceptMutation.mutate(friend.user_id);
  };

  const handleRejectOrRemove = () => {
    removeMutation.mutate(friend.user_id);
  };

  return (
    <div className="bg-white rounded-lg border p-4 flex items-center justify-between">
      <Link to={`/profile/${friend.username || friend.user_id}`} className="flex items-center gap-4 hover:opacity-80">
        {friend.profile_photo_url ? (
          <img src={friend.profile_photo_url} alt="Profile" className="w-12 h-12 rounded-full object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <UserCircle className="w-8 h-8" />
          </div>
        )}
        <div>
          <h3 className="font-semibold text-gray-900">{friend.display_name}</h3>
          <p className="text-sm text-gray-500">@{friend.username}</p>
          <div className="flex gap-2 mt-1">
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium">
              Score: {friend.reliability_score}
            </span>
          </div>
        </div>
      </Link>
      
      <div className="flex gap-2">
        {isRequest ? (
          <>
            <button 
              onClick={handleAccept}
              disabled={acceptMutation.isPending}
              className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Check className="w-5 h-5" />
            </button>
            <button 
              onClick={handleRejectOrRemove}
              disabled={removeMutation.isPending}
              className="bg-gray-100 text-gray-600 p-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </>
        ) : (
          <button 
            onClick={handleRejectOrRemove}
            disabled={removeMutation.isPending}
            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export const FriendsDirectory = () => {
  const { data: friends, isLoading: loadingFriends } = useFriends();
  const { data: requests, isLoading: loadingRequests } = useFriendRequests();

  if (loadingFriends || loadingRequests) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-surface-dim rounded w-32 animate-pulse"></div>
          <div className="h-8 bg-surface-dim rounded-full w-32 animate-pulse"></div>
        </div>
        
        <section className="space-y-4">
          <div className="h-6 bg-surface-dim rounded w-48 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FriendCardSkeleton />
            <FriendCardSkeleton />
            <FriendCardSkeleton />
            <FriendCardSkeleton />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Friends</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-3 py-1.5 rounded-full border shadow-sm">
          <Users className="w-4 h-4" />
          <span className="font-medium">{friends?.length || 0} Connections</span>
        </div>
      </div>

      {requests && requests.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Pending Requests ({requests.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map(req => (
              <FriendCard key={req.user_id} friend={req} isRequest={true} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">All Friends</h2>
        {friends && friends.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {friends.map(friend => (
              <FriendCard key={friend.user_id} friend={friend} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-gray-900 font-medium">No friends yet</h3>
            <p className="text-gray-500 text-sm mt-1">Connect with people after activities to build your network.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default FriendsDirectory;
