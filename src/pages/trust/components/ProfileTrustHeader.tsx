import {
  ShieldCheck,
  Award,
  CheckCircle2,
  UserPlus,
  UserCheck,
  Clock,
  Users,
  MessageSquare,
  Settings,
  LogOut,
} from "lucide-react";
import { useSendFriendRequest, useRemoveFriend } from "@/hooks/useFriends";
import { useAuthStore } from "@/store/authStore";
import { useInitiateDm } from "@/hooks/useDms";
import { useLogout } from "@/hooks/useLogout";
import { Link } from "react-router-dom";

interface ProfileTrustHeaderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  profile: any;
  joinDate: string;
}

export default function ProfileTrustHeader({
  profile,
  joinDate,
}: ProfileTrustHeaderProps) {
  const { user } = useAuthStore();
  const sendRequest = useSendFriendRequest();
  const removeFriend = useRemoveFriend();
  const initiateDm = useInitiateDm();
  const logoutMutation = useLogout();

  const isSelf = user?.id === profile.id;

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleFriendAction = () => {
    if (profile.friendship_status === "ACCEPTED") {
      removeFriend.mutate(profile.id);
    } else if (profile.friendship_status === "PENDING") {
      // It might be a request to them or from them. We'll simplify for now
      // If it's from them (need more data to know exactly, but let's assume accept for demo if we can't tell)
      // Actually we'd need action_user_id in profile. Let's just do a basic implementation
    } else {
      sendRequest.mutate(profile.id);
    }
  };

  const getFriendButtonLabel = () => {
    if (profile.friendship_status === "ACCEPTED")
      return {
        label: "Friends",
        icon: UserCheck,
        color: "bg-emerald-100 text-emerald-800",
      };
    if (profile.friendship_status === "PENDING")
      return {
        label: "Pending",
        icon: Clock,
        color: "bg-amber-100 text-amber-800",
      };
    return {
      label: "Add Friend",
      icon: UserPlus,
      color: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    };
  };

  const friendBtn = getFriendButtonLabel();

  return (
    <div className="bg-surface border border-surface-dim rounded-2xl p-8 lg:p-12 shadow-elevation-2 relative overflow-hidden">
      {/* Trust Level Banner - Responsive Position */}
      <div className="absolute top-0 right-0 p-4 lg:p-8">
        <div className="px-4 py-1.5 lg:px-5 lg:py-2 bg-primary text-white rounded-md shadow-elevation-1 flex items-center gap-2">
          <Award size={14} className="lg:size-4" />
          <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
            {profile.tier?.replace("_", " ") || "Silver"}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center text-center space-y-6 lg:space-y-8 relative z-10 pt-4 lg:pt-0">
        <div className="relative">
          <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-canvas border-[4px] lg:border-[6px] border-surface shadow-elevation-2 flex items-center justify-center text-3xl lg:text-4xl font-bold text-primary uppercase overflow-hidden">
            {profile.display_name?.slice(0, 1)}
          </div>
          {profile.identity_tier >= 2 && (
            <div className="absolute -bottom-1 -right-1 lg:-bottom-2 lg:-right-2 bg-surface p-1 lg:p-1.5 rounded-full shadow-elevation-1 border border-surface-dim">
              <CheckCircle2
                size={20}
                className="lg:size-6 text-primary fill-primary/10"
              />
            </div>
          )}
        </div>

        <div className="space-y-2 lg:space-y-3">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-2 lg:gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-text-primary tracking-tight uppercase">
              {profile.display_name}
            </h1>
            {profile.identity_tier >= 2 && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-reliability-green/10 text-reliability-green rounded border border-reliability-green/20">
                <ShieldCheck size={12} />
                <span className="text-[8px] font-black uppercase tracking-widest">
                  Gov ID Verified
                </span>
              </div>
            )}
          </div>
          <p className="text-[11px] lg:text-sm font-bold text-text-secondary opacity-60 uppercase tracking-widest leading-none">
            @{profile.username}
          </p>

          {isSelf ? (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-6 py-2.5 bg-canvas text-text-primary border border-surface-dim rounded-md font-bold text-sm hover:bg-surface transition-colors shadow-elevation-1"
              >
                <Settings className="w-4 h-4" />
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-md font-bold text-sm hover:bg-red-100 transition-colors shadow-elevation-1"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
              <button
                onClick={handleFriendAction}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${friendBtn.color}`}
              >
                <friendBtn.icon className="w-4 h-4" />
                {friendBtn.label}
              </button>

              {/* Message Button - Only show if friends */}
              {profile.friendship_status === "ACCEPTED" && (
                <button
                  onClick={() => initiateDm.mutate(profile.id)}
                  disabled={initiateDm.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-md font-bold text-sm hover:bg-primary-hover transition-colors disabled:opacity-50 shadow-elevation-1"
                  title="Send Direct Message"
                >
                  <MessageSquare className="w-4 h-4" />
                  Message
                </button>
              )}

              {profile.mutual_friends_count !== undefined &&
                profile.mutual_friends_count > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-canvas text-text-secondary rounded-md border border-surface-dim text-sm font-bold">
                    <Users className="w-4 h-4" />
                    <span>
                      {profile.mutual_friends_count} Mutual Friend
                      {profile.mutual_friends_count !== 1 && "s"}
                    </span>
                  </div>
                )}
            </div>
          )}
        </div>

        <div className="w-full grid grid-cols-3 gap-4 lg:gap-10 pt-6 max-w-2xl border-t border-surface-dim">
          <div className="space-y-1">
            <p className="text-[8px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
              Joined
            </p>
            <p className="text-[11px] lg:text-base font-bold text-text-primary uppercase">
              {joinDate.split(" ")[0]}
            </p>
          </div>
          <div className="space-y-1 border-x border-surface-dim px-1">
            <p className="text-[8px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
              Done
            </p>
            <p className="text-[11px] lg:text-base font-bold text-text-primary">
              {profile.completed_activities_count}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-[8px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-widest">
              Reliability
            </p>
            <p className="text-[11px] lg:text-base font-bold text-primary">
              {profile.attendance_rate}%
            </p>
          </div>
        </div>
      </div>

      <ShieldCheck
        className="absolute -left-12 -bottom-12 text-primary/5 -rotate-12 hidden lg:block"
        size={300}
      />
    </div>
  );
}
