import { ExternalLink, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import AadhaarVerificationModal from "./components/AadhaarVerificationModal";
import IdentityHeader from "./components/IdentityHeader";
import VerifiedIdentityCard from "./components/VerifiedIdentityCard";
import VerificationSourceList from "./components/VerificationSourceList";
import TrustTierGrid from "./components/TrustTierGrid";
import ProfileInterests from "./components/ProfileInterests";
import TrustScoreCard from "@/features/trust/components/TrustScoreCard";
import ReliabilityStats from "@/features/trust/components/ReliabilityStats";
import MarketplaceRecord from "@/features/trust/components/MarketplaceRecord";
import ReviewPrompt from "@/features/activities/ReviewPrompt";
import { useProfileSettings } from "@/features/auth/hooks/useProfileSettings";

export default function ProfileSettings() {
  const {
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
  } = useProfileSettings();

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      <header className="px-4 md:px-12 py-6 md:py-10 bg-white border-b border-gray-100 flex flex-col md:flex-row items-center justify-between shadow-sm gap-4 md:gap-0">
        <IdentityHeader user={user} setUser={setUser} />
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 w-full md:w-auto shrink-0 border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
          {user?.username && (
            <Link
              to={`/profile/${user.username}`}
              className="text-gray-400 hover:text-trust-green transition-colors flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest"
            >
              Public Profile <ExternalLink size={14} />
            </Link>
          )}
          <Link
            to="/legal"
            className="text-gray-400 hover:text-trust-green transition-colors flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest"
          >
            Legal Center <ExternalLink size={14} />
          </Link>
        </div>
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
