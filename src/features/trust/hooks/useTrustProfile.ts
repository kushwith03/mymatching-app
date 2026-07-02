import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export const useTrustProfile = (
  identifier?: string,
  type: "id" | "username" = "id",
) => {
  const loggedInUser = useAuthStore((state) => state.user);

  // If no identifier is provided, we fetch for the current logged in user
  const isMe =
    !identifier ||
    (type === "id" && identifier === loggedInUser?.id) ||
    (type === "username" && identifier === loggedInUser?.username);

  return useQuery({
    queryKey: ["trust-profile", identifier || "me", type],
    queryFn: async () => {
      if (isMe) {
        const { data } = await api.get("/trust/me");
        return data.profile;
      }

      const endpoint =
        type === "username"
          ? `/trust/username/${identifier}`
          : `/trust/${identifier}`;
      const { data } = await api.get(endpoint);
      return data.profile;
    },
    enabled: isMe ? !!loggedInUser : !!identifier,
  });
};
