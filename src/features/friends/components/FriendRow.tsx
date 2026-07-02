import React from "react";
import { FriendProfile, useAcceptFriendRequest, useRemoveFriend, useSendFriendRequest } from "@/features/friends/hooks/useFriends";
import { useInitiateDm } from "@/features/messages/hooks/useInitiateDm";
import { UserCircle, Check, X, MessageCircle, UserPlus, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

export const FriendRowSkeleton = () => (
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

export const FriendRow = ({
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
      const iSentIt = friend.friendship_action_user_id === currentUser?.id;
      if (iSentIt) {
        return (
          <div className="px-3 py-1.5 rounded-full bg-surface-dim border border-surface-dim text-text-secondary text-xs font-bold flex items-center gap-1.5 cursor-default">
            <Clock size={14} />
            Requested
          </div>
        );
      } else {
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
        <div className="space-y-0.5">
          <h3 className="font-bold text-text-primary text-base">{friend.display_name}</h3>
          <p className="text-sm font-medium text-text-secondary">@{friend.username}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">{renderActions()}</div>
    </div>
  );
};
