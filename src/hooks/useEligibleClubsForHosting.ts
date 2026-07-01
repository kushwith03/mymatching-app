import { useMyClubs } from "@/hooks/useClubs";

export function useEligibleClubsForHosting() {
  const { data: myClubs, isLoading, error } = useMyClubs();

  const eligibleClubs =
    myClubs?.filter(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (c: any) => c.my_role === "OWNER" || c.my_role === "ADMIN",
    ) || [];

  return {
    eligibleClubs,
    isLoading,
    error,
  };
}
