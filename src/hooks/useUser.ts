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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        // Only wipe the user session if the server explicitly says the token is invalid (401),
        // not if the server is just restarting or offline (Network Error).
        if (error.response?.status === 401) {
          setUser(null);
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
