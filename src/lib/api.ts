import axios from "axios";
import { useAuthStore } from "@/store/authStore";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "/v1" : "http://localhost:4000/v1"),
  withCredentials: true,
  headers: {
    "X-CSRF-Protection": "1",
  },
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Break loop if the refresh request itself fails or if it's already a retry
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register")
    ) {
      originalRequest._retry = true;
      try {
        await api.post("/auth/refresh");
        return api(originalRequest);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (refreshError: any) {
        // Only clear auth state if the refresh explicitly failed (e.g. 401/403),
        // not if the server is just temporarily offline (Network Error / 5xx)
        if (
          refreshError.response &&
          refreshError.response.status >= 400 &&
          refreshError.response.status < 500
        ) {
          useAuthStore.getState().logout();
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
