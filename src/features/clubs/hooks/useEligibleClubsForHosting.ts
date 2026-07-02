import { useMyClubs } from "@/features/clubs/hooks/useClubs";

export function useEligibleClubsForHosting() {
  const { data: myClubs, isLoading, error } = useMyClubs();

  const eligibleClubs =
    myClubs?.filter(
      (c: any) => c.my_role === "OWNER" || c.my_role === "ADMIN",
    ) || [];

  return {
    eligibleClubs,
    isLoading,
    error,
  };
}
