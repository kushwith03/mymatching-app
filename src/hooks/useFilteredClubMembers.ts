import { useClubMembers } from '@/hooks/useClubs';

export function useFilteredClubMembers(clubId: string) {
  const { data: members, isLoading, error } = useClubMembers(clubId);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pendingMembers = members?.filter((m: any) => m.status === 'PENDING') || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const approvedMembers = members?.filter((m: any) => m.status === 'APPROVED') || [];

  return {
    pendingMembers,
    approvedMembers,
    allMembers: members || [],
    isLoading,
    error,
  };
}
