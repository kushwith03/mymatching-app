import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useTrustOutcomes } from "@/features/trust/hooks/useTrustInsights";

export function useProfileSettings() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const focusParam = searchParams.get("focus");

  const [phone, setPhone] = useState("");
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"trust" | "settings">(
    focusParam === "phone" ? "settings" : "trust"
  );

  useEffect(() => {
    if (focusParam === "phone" && activeTab === "settings") {
      setTimeout(() => {
        const input = document.getElementById("phone-verification-input");
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }
  }, [focusParam, activeTab]);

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
