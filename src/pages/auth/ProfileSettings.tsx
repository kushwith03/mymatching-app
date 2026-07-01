import { ExternalLink, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import api from "@/lib/api";
import AadhaarVerificationModal from "./components/AadhaarVerificationModal";
import IdentityHeader from "./components/IdentityHeader";
import VerifiedIdentityCard from "./components/VerifiedIdentityCard";
import VerificationSourceList from "./components/VerificationSourceList";
import TrustTierGrid from "./components/TrustTierGrid";
import ProfileInterests from "./components/ProfileInterests";
import { useQuery } from "@tanstack/react-query";
import { useTrustOutcomes } from "@/hooks/useTrustInsights";
import TrustScoreCard from "@/pages/trust/components/TrustScoreCard";
import ReliabilityStats from "@/pages/trust/components/ReliabilityStats";
import MarketplaceRecord from "@/pages/trust/components/MarketplaceRecord";
import ReviewPrompt from "@/pages/activities/ReviewPrompt";
import { useMemo } from "react";
export default function ProfileSettings() {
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

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      <header className="px-4 md:px-12 py-6 md:py-10 bg-white border-b border-gray-100 flex flex-col md:flex-row items-center justify-between shadow-sm gap-4 md:gap-0">
        <IdentityHeader user={user} setUser={setUser} />
        <Link
          to="/legal"
          className="text-gray-400 hover:text-trust-green transition-colors flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest shrink-0 w-full md:w-auto md:ml-8 py-2 border-t md:border-t-0 border-gray-100"
        >
          Legal Center <ExternalLink size={14} />
        </Link>
      </header>

      <div className="p-8 md:p-12 max-w-[1200px] mx-auto space-y-8">
        <div className="flex items-center gap-4 border-b border-gray-200 pb-px">
          <button
            onClick={() => setActiveTab("trust")}
            className={`pb-3 px-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors ${
              activeTab === "trust" ? "border-trust-green text-trust-green" : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            Trust & Record
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`pb-3 px-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors ${
              activeTab === "settings" ? "border-trust-green text-trust-green" : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            Settings & Identity
          </button>
        </div>

        {activeTab === "trust" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <ReviewPrompt />
            
            {/* We only have TrustScoreCard at the top now, as Verification was moved to settings tab */}
            <TrustScoreCard scoreBase={trustData ? Math.round(trustData.reliability_score * 200) : (user?.reliability_score ? Math.round(user.reliability_score * 200) : 1000)} />
            
            <ReliabilityStats
              completedActivitiesCount={trustData?.completed_activities_count || user?.completed_activities_count || 0}
              hostRating={trustData?.host_rating || 5.0}
            />
            
            <MarketplaceRecord outcomes={displayOutcomes} />
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-12 animate-in fade-in duration-300">
            <VerifiedIdentityCard user={user} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <VerificationSourceList
                user={user}
                onConnectGoogle={handleConnectGoogle}
                onStartAadhaar={() => setIsAadhaarModalOpen(true)}
                onStartPhoneVerification={() => {
                  const input = document.getElementById("phone-verification-input");
                  if (input) {
                    input.focus();
                    input.scrollIntoView({ behavior: "smooth", block: "center" });
                  }
                }}
              />
              <TrustTierGrid user={user} phone={phone} setPhone={setPhone} />
            </div>
            <ProfileInterests />
            <div className="flex justify-center pt-8 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-100 transition-colors rounded-xl text-sm font-black uppercase tracking-widest lg:hidden"
              >
                <LogOut size={18} />
                Log Out
              </button>
            </div>
          </div>
        )}
      </div>

      <AadhaarVerificationModal
        isOpen={isAadhaarModalOpen}
        onClose={() => setIsAadhaarModalOpen(false)}
      />
    </div>
  );
}
