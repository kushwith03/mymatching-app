import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "@/lib/api";

interface User {
  id: string;
  username: string | null;
  phone_number: string | null;
  primary_email: string | null;
  display_name: string | null;
  profile_photo_url: string | null;
  city: string | null;
  reliability_score: number | null;
  completed_activities_count: number;
  identity_tier: number;
  username_changed_at?: string | null;
  verification_details?: {
    status: string;
    provider: string;
    verified_at: string;
    verified_name?: string;
    verified_age?: number;
    verified_dob?: string;
    verified_gender?: string;
    verified_masked_id?: string;
  } | null;
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: async () => {
        try {
          await api.post("/auth/logout");
          set({ user: null });
        } catch (error) {
          console.error("Logout API failed", error);
        }
      },
    }),
    {
      name: "auth-storage",
    },
  ),
);
