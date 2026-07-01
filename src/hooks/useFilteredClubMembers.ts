import { useClubMembers } from "@/hooks/useClubs";

export function useFilteredClubMembers(clubId: string) {
  const { data: members, isLoading, error } = useClubMembers(clubId);

  const pendingMembers =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    members?.filter((m: any) => m.status === "PENDING") || [];
  const approvedMembers =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    members?.filter((m: any) => m.status === "APPROVED") || [];

  return {
    pendingMembers,
    approvedMembers,
    allMembers: members || [],
    isLoading,
    error,
  };
}
