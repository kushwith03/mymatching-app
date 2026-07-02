import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useMyScheduleCounts() {
  return useQuery({
    queryKey: ["my-schedule-counts"],
    queryFn: async () => {
      const { data } = await api.get("/users/me/activities/counts");
      return data.counts as {
        upcoming: number;
        hosting: number;
        pending: number;
        past: number;
      };
    },
    refetchInterval: 60000, // Refresh counts every minute
  });
}

export function useMyScheduleList(tab: string) {
  return useInfiniteQuery({
    queryKey: ["my-schedule", tab],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get(`/users/me/activities/${tab}`, {
        params: {
          limit: 10,
          cursor: pageParam,
        },
      });
      return data;
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  });
}
