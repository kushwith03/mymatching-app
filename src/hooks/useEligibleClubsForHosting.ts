import { useMyClubs } from "@/hooks/useClubs";

export function useEligibleClubsForHosting() {
  const { data: myClubs, isLoading, error } = useMyClubs();

  const eligibleClubs =
    myClubs?.filter(
      (c: { my_role?: unknown }) => c.my_role === "OWNER" || c.my_role === "ADMIN",
    ) || [];

  return {
    eligibleClubs,
    isLoading,
    error,
  };
}
