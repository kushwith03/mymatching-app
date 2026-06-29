import { useClubMembers } from "@/hooks/useClubs";

export function useFilteredClubMembers(clubId: string) {
  const { data: members, isLoading, error } = useClubMembers(clubId);

  const pendingMembers =
    members?.filter((m: any) => m.status === "PENDING") || [];
  const approvedMembers =
    members?.filter((m: any) => m.status === "APPROVED") || [];

  return {
    pendingMembers,
    approvedMembers,
    allMembers: members || [],
    isLoading,
    error,
  };
}
