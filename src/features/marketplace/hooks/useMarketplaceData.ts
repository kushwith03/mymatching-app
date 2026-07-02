import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useMarketplaceData(
  filters: any,
  queryParam: string,
  startDate?: string,
  endDate?: string
) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["activities", filters, queryParam, startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get("/activities", {
        params: {
          ...filters,
          query: queryParam,
          startDate,
          endDate,
          subCategory: filters.subCategory,
          sortBy: filters.sortBy,
          isUrgent: filters.isUrgent,
          startingSoon: filters.startingSoon,
          beginnerFriendly: filters.beginnerFriendly,
          verifiedHost: filters.verifiedHost,
          highTrust: filters.highTrust,
          newActivities: filters.newActivities,
        },
      });
      return data;
    },
    retry: 1,
  });

  const { data: recommendedData } = useQuery({
    queryKey: ["activities-recommended", filters.lat, filters.lng],
    queryFn: async () => {
      const { data } = await api.get("/activities", {
        params: {
          sortBy: "recommended",
          limit: 5,
          lat: filters.lat,
          lng: filters.lng,
        },
      });
      return data;
    },
  });

  const { data: trendingData } = useQuery({
    queryKey: ["activities-trending", filters.lat, filters.lng],
    queryFn: async () => {
      const { data } = await api.get("/activities", {
        params: {
          sortBy: "trending",
          limit: 5,
          lat: filters.lat,
          lng: filters.lng,
        },
      });
      return data;
    },
  });

  return {
    data,
    isLoading,
    error,
    refetch,
    recommendedData,
    trendingData,
  };
}
