import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export const useUser = () => {
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        return data.user;
      } catch (error: any) {
        // Wipe the user session if the token is invalid (401) or the user is not found (404)
        if (error.response?.status === 401 || error.response?.status === 404) {
          setUser(null);
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
