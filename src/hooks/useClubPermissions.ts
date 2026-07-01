import { useClubMembers } from "@/hooks/useClubs";
import { useAuthStore } from "@/store/authStore";

export function useClubPermissions(clubId: string) {
  const { user } = useAuthStore();
  const { data: members, isLoading } = useClubMembers(clubId);

  const myMember = members?.find((m: { user_id?: unknown }) => m.user_id === user?.id);

  const isApproved = myMember?.status === "APPROVED";
  const isAdmin = ["OWNER", "ADMIN"].includes(myMember?.role);
  const isOwner = myMember?.role === "OWNER";

  const canPost = isApproved;
  const canAnnounce = isAdmin;

  return {
    isApproved,
    isAdmin,
    isOwner,
    canPost,
    canAnnounce,
    isLoading,
  };
}
