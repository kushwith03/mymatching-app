import { useState, useMemo, useEffect } from "react";
import {
  useFriends,
  useFriendRequests,
  useSearchUsers,
  FriendProfile,
} from "@/features/friends/hooks/useFriends";
import { Search, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { FriendRow, FriendRowSkeleton } from "./components/FriendRow";

export const FriendsDirectory = () => {
  const { data: friends = [], isLoading: loadingFriends } = useFriends();
  const { data: requests = [], isLoading: loadingRequests } = useFriendRequests();

  const [activeTab, setActiveTab] = useState<"FRIENDS" | "REQUESTS" | "SEARCH">("FRIENDS");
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
