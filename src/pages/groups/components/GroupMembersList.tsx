import { UserCheck, Trash } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useKickMember, useUpdateMemberRole } from "@/hooks/useGroups";

interface GroupMembersListProps {
  groupId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  members: any[];
  userRole: string;
}

export default function GroupMembersList({
  groupId,
  members,
  userRole,
}: GroupMembersListProps) {
  const { user } = useAuthStore();
  const isOwner = userRole === "OWNER";
  const isAdminOrOwner = userRole === "OWNER" || userRole === "ADMIN";

  const kickMutation = useKickMember(groupId);
  const updateRoleMutation = useUpdateMemberRole(groupId);

  const handleKick = async (targetUserId: string) => {
    if (confirm("Kick this member from the group?")) {
      try {
        await kickMutation.mutateAsync(targetUserId);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleAdmin = async (
    targetUserId: string,
    currentRole: string,
  ) => {
    const newRole = currentRole === "ADMIN" ? "MEMBER" : "ADMIN";
    try {
      await updateRoleMutation.mutateAsync({
        userId: targetUserId,
        role: newRole,
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Members List</h2>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-400 uppercase tracking-wider">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Trust Score</th>
              {isAdminOrOwner && (
                <th className="px-6 py-4 text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {members.map((member) => (
              <tr
                key={member.user_id}
                className="hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-6 py-4 flex items-center gap-3">
                  {member.profile_photo_url ? (
                    <img
                      src={member.profile_photo_url}
                      alt={member.display_name}
                      className="w-8 h-8 rounded-full object-cover border border-gray-100"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-[#064E3B]/10 rounded-full flex items-center justify-center text-[#064E3B] font-bold text-xs uppercase">
                      {member.display_name.slice(0, 1)}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-950 leading-none">
                      {member.display_name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      @{member.username}
                    </p>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${
                      member.role === "OWNER"
                        ? "bg-[#064E3B]/10 text-[#064E3B]"
                        : member.role === "ADMIN"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {member.role}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <span className="font-semibold text-[#064E3B]">
                    {member.reliability_score != null
                      ? Number(member.reliability_score).toFixed(1)
                      : "N/A"}
                  </span>
                  {member.reliability_score != null && (
                    <span className="text-gray-400 text-xs"> / 5.0</span>
                  )}
                </td>

                {isAdminOrOwner && (
                  <td className="px-6 py-4 text-right space-x-2">
                    {member.user_id !== user?.id && member.role !== "OWNER" && (
                      <>
                        {isOwner && (
                          <button
                            onClick={() =>
                              handleToggleAdmin(member.user_id, member.role)
                            }
                            className="inline-flex items-center gap-1 py-1 px-2.5 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 text-gray-700"
                          >
                            <UserCheck size={12} />
                            <span>
                              {member.role === "ADMIN" ? "Demote" : "Promote"}
                            </span>
                          </button>
                        )}
                        <button
                          onClick={() => handleKick(member.user_id)}
                          className="inline-flex items-center gap-1 py-1 px-2.5 border border-red-100 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-lg"
                        >
                          <Trash size={12} />
                          <span>Kick</span>
                        </button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
