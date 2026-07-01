import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useTrustOutcomes } from "@/hooks/useTrustInsights";

export function useProfileSettings() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"trust" | "settings">("trust");

  const { data: trustData } = useQuery({
    queryKey: ["trust-profile"],
    queryFn: async () => {
      const { data } = await api.get("/trust/me");
      return data.profile;
    },
  });

  const { data: outcomesData } = useTrustOutcomes();

  const MOUNT_TIME = Date.now();
  const placeholders = useMemo(() => {
    return [
      {
        id: "p1",
        activity_title: "Hike at Peak",
        outcome: "ATTENDED",
        created_at: new Date(MOUNT_TIME - 86400000 * 5).toISOString(),
        points: 10,
      },
      {
        id: "p2",
        activity_title: "Evening Badminton",
        outcome: "ATTENDED",
        created_at: new Date(MOUNT_TIME - 86400000 * 12).toISOString(),
        points: 10,
      },
    ];
  }, []);

  const displayOutcomes = outcomesData?.length > 0 ? outcomesData : placeholders;

  const handleConnectGoogle = () => {
    const apiUrl = import.meta.env.VITE_API_URL || "/v1";
    window.location.href = `${apiUrl}/auth/google`;
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      useAuthStore.getState().logout();
      navigate("/auth/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return {
    user,
    setUser,
    phone,
    setPhone,
    isAadhaarModalOpen,
    setIsAadhaarModalOpen,
    activeTab,
    setActiveTab,
    trustData,
    displayOutcomes,
    handleConnectGoogle,
    handleLogout
  };
}
