import { useClubMembers } from "@/hooks/useClubs";

export function useFilteredClubMembers(clubId: string) {
  const { data: members, isLoading, error } = useClubMembers(clubId);

  const pendingMembers =
    members?.filter((m: { status?: unknown }) => m.status === "PENDING") || [];
  const approvedMembers =
    members?.filter((m: { status?: unknown }) => m.status === "APPROVED") || [];

  return {
    pendingMembers,
    approvedMembers,
    allMembers: members || [],
    isLoading,
    error,
  };
}
