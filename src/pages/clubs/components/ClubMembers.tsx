import { useClubPermissions } from "@/hooks/useClubPermissions";
import { useFilteredClubMembers } from "@/hooks/useFilteredClubMembers";
import { useApproveMemberFlow } from "@/hooks/useClubFlows";
import { ShieldAlert, ShieldCheck, Check, X } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";

export default function ClubMembers({ clubId }: { clubId: string }) {
  const { isAdmin } = useClubPermissions(clubId);
  const { pendingMembers, approvedMembers, isLoading } =
    useFilteredClubMembers(clubId);
  const { handleApprove, isPending } = useApproveMemberFlow();

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <div className="animate-spin w-6 h-6 border-2 border-[#064E3B] border-t-transparent rounded-full" />
      </div>
    );
  }

  const onApprove = async (userId: string) => {
    await handleApprove(clubId, userId);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "OWNER":
        return <ShieldAlert size={14} className="text-yellow-500" />;
      case "ADMIN":
        return <ShieldCheck size={14} className="text-[#064E3B]" />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {isAdmin && pendingMembers.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full text-xs">
              {pendingMembers.length}
            </span>
            Pending Requests
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingMembers.map((member: { user_id?: unknown; profile_picture_url?: unknown; display_name?: unknown; username?: unknown; joined_at?: unknown }) => (
              <div
                key={member.user_id}
                className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {member.profile_picture_url ? (
                    <img
                      src={member.profile_picture_url}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500">
                      {member.display_name?.charAt(0) || "U"}
                    </div>
                  )}
                  <div>
                    <Link
                      to={`/profile/${member.username}`}
                      className="font-bold text-gray-900 text-sm hover:underline"
                    >
                      {member.display_name}
                    </Link>
                    <p className="text-xs text-gray-500">
                      Requested{" "}
                      {format(new Date(member.joined_at), "MMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onApprove(member.user_id)}
                    disabled={isPending}
                    className="p-2 bg-[#064E3B]/10 text-[#064E3B] hover:bg-[#064E3B]/20 rounded-lg transition-colors"
                  >
                    <Check size={18} />
                  </button>
                  <button className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors">
                    <X size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Members{" "}
          <span className="text-gray-500 font-normal text-base ml-1">
            ({approvedMembers.length})
          </span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {approvedMembers.map((member: { user_id?: unknown; profile_picture_url?: unknown; display_name?: unknown; username?: unknown; role?: unknown; joined_at?: unknown }) => (
            <div
              key={member.user_id}
              className="bg-white border border-gray-100 hover:border-gray-200 rounded-xl p-4 flex items-center gap-3 transition-colors"
            >
              {member.profile_picture_url ? (
                <img
                  src={member.profile_picture_url}
                  alt=""
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500 text-lg">
                  {member.display_name?.charAt(0) || "U"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link
                    to={`/profile/${member.username}`}
                    className="font-bold text-gray-900 text-sm hover:underline truncate"
                  >
                    {member.display_name}
                  </Link>
                  {getRoleIcon(member.role)}
                </div>
                <p className="text-xs text-gray-500">
                  Joined {format(new Date(member.joined_at), "MMM d, yyyy")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}