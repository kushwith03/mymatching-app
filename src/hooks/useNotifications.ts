import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  is_seen: boolean;
  activity_id: string | null;
  metadata: any;
  created_at: string;
}

export function useNotifications() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isAuthenticated = !!user;

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const { data } = await api.get("/notifications");
      return data.notifications as Notification[];
    },
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 30000 : false,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401 || error?.response?.status === 403)
        return false;
      return failureCount < 3;
    },
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications-unread-count"],
    queryFn: async () => {
      const { data } = await api.get("/notifications/unseen-count");
      return data.count as number;
    },
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 30000 : false,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401 || error?.response?.status === 403)
        return false;
      return failureCount < 3;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      await queryClient.cancelQueries({
        queryKey: ["notifications-unread-count"],
      });

      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
      ]);
      const previousCount = queryClient.getQueryData<number>([
        "notifications-unread-count",
      ]);

      if (previousNotifications) {
        queryClient.setQueryData(
          ["notifications"],
          previousNotifications.map((n) =>
            n.id === id ? { ...n, is_read: true } : n,
          ),
        );
      }

      if (previousCount !== undefined && previousCount > 0) {
        queryClient.setQueryData(
          ["notifications-unread-count"],
          Math.max(0, previousCount - 1),
        );
      }

      return { previousNotifications, previousCount };
    },
    onError: (_err, _id, context) => {
      if (context) {
        queryClient.setQueryData(
          ["notifications"],
          context.previousNotifications,
        );
        queryClient.setQueryData(
          ["notifications-unread-count"],
          context.previousCount,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["notifications-unread-count"],
      });
    },
  });

  const markAllAsSeenMutation = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/seen");
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["notifications-unread-count"] });
      const previousCount = queryClient.getQueryData<number>(["notifications-unread-count"]);
      queryClient.setQueryData(["notifications-unread-count"], 0);
      return { previousCount };
    },
    onError: (_err, _variables, context) => {
      if (context) {
        queryClient.setQueryData(["notifications-unread-count"], context.previousCount);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.post("/notifications/read-all");
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      await queryClient.cancelQueries({
        queryKey: ["notifications-unread-count"],
      });

      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
      ]);
      const previousCount = queryClient.getQueryData<number>([
        "notifications-unread-count",
      ]);

      if (previousNotifications) {
        queryClient.setQueryData(
          ["notifications"],
          previousNotifications.map((n) => ({ ...n, is_read: true })),
        );
      }

      queryClient.setQueryData(["notifications-unread-count"], 0);

      return { previousNotifications, previousCount };
    },
    onError: (_err, _variables, context) => {
      if (context) {
        queryClient.setQueryData(
          ["notifications"],
          context.previousNotifications,
        );
        queryClient.setQueryData(
          ["notifications-unread-count"],
          context.previousCount,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["notifications-unread-count"],
      });
    },
  });

  return {
    notifications,
    unreadCount,
    isLoading,
    markRead: markReadMutation.mutate,
    markAllRead: markAllReadMutation.mutate,
    markAllAsSeen: markAllAsSeenMutation.mutate,
  };
}
