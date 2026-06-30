import { useMyClubs } from '@/hooks/useClubs';

export function useEligibleClubsForHosting() {
  const { data: myClubs, isLoading, error } = useMyClubs();
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const eligibleClubs = myClubs?.filter((c: any) => c.my_role === 'OWNER' || c.my_role === 'ADMIN') || [];

  return {
    eligibleClubs,
    isLoading,
    error,
  };
}
