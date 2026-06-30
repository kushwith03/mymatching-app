import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export const useTrustOutcomes = (userId?: string) => {
  return useQuery({
    queryKey: ["trust-outcomes", userId || "me"],
    queryFn: async () => {
      const endpoint = userId
        ? `/trust/${userId}/outcomes`
        : "/trust/me/outcomes";
      const { data } = await api.get(endpoint);
      return data.outcomes;
    },
  });
};

export const useTrustRestrictions = (userId?: string) => {
  return useQuery({
    queryKey: ["trust-restrictions", userId || "me"],
    queryFn: async () => {
      const endpoint = userId
        ? `/trust/${userId}/restrictions`
        : "/trust/me/restrictions";
      const { data } = await api.get(endpoint);
      return data.restrictions;
    },
  });
};

export const useTrustHistory = (userId?: string) => {
  return useQuery({
    queryKey: ["trust-history", userId || "me"],
    queryFn: async () => {
      const endpoint = userId
        ? `/trust/${userId}/history`
        : "/trust/me/history";
      const { data } = await api.get(endpoint);
      return data.history;
    },
  });
};
