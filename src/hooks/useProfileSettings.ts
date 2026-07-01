import { useState } from "react";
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

  const displayOutcomes = outcomesData || [];

  const handleConnectGoogle = () => {
    const apiUrl = import.meta.env.VITE_API_URL || "/v1";
    window.location.href = `${apiUrl}/auth/google`;
  };

  const handleLogout = async () => {
    await useAuthStore.getState().logout();
    navigate("/auth/login");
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
