import { useState, useMemo, useEffect } from "react";
import {
  useFriends,
  useFriendRequests,
  useSearchUsers,
  useAcceptFriendRequest,
  useRemoveFriend,
  useSendFriendRequest,
  FriendProfile,
} from "@/hooks/useFriends";
import { useInitiateDm } from "@/hooks/useInitiateDm";
import {
  UserCircle,
  Check,
  X,
  Search,
  MessageCircle,
  User,
  UserPlus,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

const FriendRowSkeleton = () => (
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

const FriendRow = ({
  friend,
}: {
  friend: FriendProfile;
  context?: "FRIENDS" | "REQUESTS" | "SEARCH";
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const acceptMutation = useAcceptFriendRequest();
  const removeMutation = useRemoveFriend();
  const sendRequestMutation = useSendFriendRequest();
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

  const handleAddFriend = (e: React.MouseEvent) => {
    e.stopPropagation();
    sendRequestMutation.mutate(friend.user_id);
  };

  const handleAvatarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/profile/${friend.username || friend.user_id}`);
  };

  const handleRowClick = () => {
    if (friend.status === "ACCEPTED") {
      initiateDm.mutate(friend.user_id);
    } else {
      navigate(`/profile/${friend.username || friend.user_id}`);
    }
  };

  // Determine which actions to show based on friendship status
  const renderActions = () => {
    if (friend.status === "ACCEPTED") {
      return (
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {initiateDm.isPending ? (
            <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          ) : (
            <MessageCircle size={20} className="text-primary fill-primary/20" />
          )}
        </div>
      );
    }

    if (friend.status === "PENDING") {
      // Did I send it, or did they send it?
      const iSentIt = friend.friendship_action_user_id === currentUser?.id;

      if (iSentIt) {
        return (
          <div className="px-3 py-1.5 rounded-full bg-surface-dim border border-surface-dim text-text-secondary text-xs font-bold flex items-center gap-1.5 cursor-default">
            <Clock size={14} />
            Requested
          </div>
        );
      } else {
        // They sent it to me
        return (
          <div className="flex items-center gap-2">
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
          </div>
        );
      }
    }

    // No relationship
    return (
      <button
        onClick={handleAddFriend}
        disabled={sendRequestMutation.isPending}
        className="px-4 py-1.5 rounded-full bg-primary text-surface text-sm font-bold flex items-center gap-2 hover:bg-primary-hover hover:scale-105 active:scale-95 transition-all shadow-elevation-1 disabled:opacity-50"
      >
        <UserPlus size={16} strokeWidth={2.5} />
        Add
      </button>
    );
  };

  return (
    <div
      onClick={handleRowClick}
      className={cn(
        "flex items-center justify-between p-4 bg-surface rounded-2xl border border-transparent transition-all group cursor-pointer",
        "hover:bg-surface-dim hover:scale-[0.99] active:scale-95",
      )}
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div
          onClick={handleAvatarClick}
          className="w-14 h-14 rounded-full overflow-hidden bg-canvas border border-surface-dim shrink-0 relative hover:ring-2 hover:ring-primary hover:ring-offset-2 transition-all shadow-sm"
        >
          {friend.profile_photo_url ? (
            <img
              src={friend.profile_photo_url}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-secondary">
              <UserCircle size={32} strokeWidth={1.5} />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-0.5">
          <h3 className="font-bold text-text-primary text-base">
            {friend.display_name}
          </h3>
          <p className="text-sm font-medium text-text-secondary">
            @{friend.username}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">{renderActions()}</div>
    </div>
  );
};

export const FriendsDirectory = () => {
  const { data: friends = [], isLoading: loadingFriends } = useFriends();
  const { data: requests = [], isLoading: loadingRequests } =
    useFriendRequests();

  const [activeTab, setActiveTab] = useState<"FRIENDS" | "REQUESTS" | "SEARCH">(
    "FRIENDS",
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input for the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: searchResults = [],
    isLoading: loadingSearch,
    error: searchError,
  } = useSearchUsers(debouncedSearch);

  // Filter local lists based on search input (immediate, no debounce needed)
  const filteredFriends = useMemo(() => {
    if (!searchInput) return friends;
    const lowerQ = searchInput.toLowerCase();
    return friends.filter(
      (f) =>
        f.display_name?.toLowerCase().includes(lowerQ) ||
        f.username?.toLowerCase().includes(lowerQ),
    );
  }, [friends, searchInput]);

  const filteredRequests = useMemo(() => {
    if (!searchInput) return requests;
    const lowerQ = searchInput.toLowerCase();
    return requests.filter(
      (f) =>
        f.display_name?.toLowerCase().includes(lowerQ) ||
        f.username?.toLowerCase().includes(lowerQ),
    );
  }, [requests, searchInput]);

  let activeData: FriendProfile[] = [];
  let isLoading = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let activeError: any = null;

  if (activeTab === "FRIENDS") {
    activeData = filteredFriends;
    isLoading = loadingFriends;
  } else if (activeTab === "REQUESTS") {
    activeData = filteredRequests;
    isLoading = loadingRequests;
  } else if (activeTab === "SEARCH") {
    activeData = searchResults;
    isLoading = loadingSearch;
    activeError = searchError;
  }

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col items-center">
      <div className="w-full max-w-2xl bg-surface border-x border-surface-dim min-h-screen shadow-2xl relative flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-surface/90 backdrop-blur-xl border-b border-surface-dim px-6 pt-10 pb-4 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">
              Network
            </h1>
          </div>

          {/* Segmented Control */}
          <div className="flex p-1 bg-canvas rounded-full border border-surface-dim">
            <button
              onClick={() => setActiveTab("FRIENDS")}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300",
                activeTab === "FRIENDS"
                  ? "bg-surface shadow-elevation-1 text-primary"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              Friends
            </button>
            <button
              onClick={() => setActiveTab("REQUESTS")}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300 relative",
                activeTab === "REQUESTS"
                  ? "bg-surface shadow-elevation-1 text-primary"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              Requests
              {requests.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error animate-pulse" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("SEARCH")}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300",
                activeTab === "SEARCH"
                  ? "bg-surface shadow-elevation-1 text-primary"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              Discover
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              type="text"
              placeholder={
                activeTab === "FRIENDS"
                  ? "Search your friends..."
                  : activeTab === "REQUESTS"
                    ? "Search pending requests..."
                    : "Search users globally by name or username..."
              }
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-canvas border border-surface-dim rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {isLoading && activeData.length === 0 ? (
            <div className="space-y-1">
              <FriendRowSkeleton />
              <FriendRowSkeleton />
              <FriendRowSkeleton />
              <FriendRowSkeleton />
            </div>
          ) : activeError ? (
            <div className="p-4 bg-error/10 text-error rounded-xl">
              <h3 className="font-bold">Error loading users</h3>
              <pre className="text-xs mt-2 overflow-auto">
                {JSON.stringify(activeError, null, 2)}
              </pre>
            </div>
          ) : activeData.length > 0 ? (
            <div className="space-y-1">
              {activeData.map((friend) => (
                <FriendRow
                  key={friend.user_id}
                  friend={friend}
                  context={activeTab}
                />
              ))}
              {isLoading && activeTab === "SEARCH" && (
                <div className="pt-4 pb-2 flex justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
              <div className="w-20 h-20 bg-canvas rounded-full flex items-center justify-center border border-surface-dim shadow-inner">
                {activeTab === "FRIENDS" ? (
                  <MessageCircle
                    size={32}
                    className="text-text-secondary opacity-50"
                  />
                ) : activeTab === "SEARCH" ? (
                  <Search
                    size={32}
                    className="text-text-secondary opacity-50"
                  />
                ) : (
                  <User size={32} className="text-text-secondary opacity-50" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-text-primary">
                  {searchInput && activeTab !== "SEARCH"
                    ? "No results found"
                    : activeTab === "FRIENDS"
                      ? "No friends yet"
                      : activeTab === "SEARCH"
                        ? searchInput.length < 2
                          ? "Find People"
                          : "No users found"
                        : "No pending requests"}
                </p>
                <p className="text-sm text-text-secondary px-8">
                  {searchInput && activeTab !== "SEARCH"
                    ? "Try searching for a different name or username."
                    : activeTab === "FRIENDS"
                      ? "Attend activities and connect with people to build your network."
                      : activeTab === "SEARCH"
                        ? searchInput.length < 2
                          ? "Type at least 2 characters to search globally."
                          : "Try a different username."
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
