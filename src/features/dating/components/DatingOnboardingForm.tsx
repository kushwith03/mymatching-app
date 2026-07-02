import React from "react";
import { UserPlus } from "lucide-react";
import { useDatingOnboarding } from "../hooks/useDatingOnboarding";
import { DatingOnboardingHero } from "./DatingOnboardingHero";
import { DatingOnboardingBasicInfo } from "./DatingOnboardingBasicInfo";
import { DatingOnboardingVerification } from "./DatingOnboardingVerification";

export const DatingOnboardingForm: React.FC = () => {
  const {
    bio,
    setBio,
    gender,
    setGender,
    interestedIn,
    toggleInterestedIn,
    creating,
    error,
    ageConfirmed,
    setAgeConfirmed,
    guidelinesAccepted,
    setGuidelinesAccepted,
    verifyingSelfie,
    handleVerifySelfie,
    phoneVerified,
    selfieVerified,
    ageVerified,
    canCreateProfile,
    handleCreateProfile,
    user,
  } = useDatingOnboarding(() => {
    // Automatically uses new profile due to query update in parent
  });

  return (
    <div className="w-full h-full p-0 animate-fade-in flex flex-col">
      <div className="bg-surface flex-1 overflow-hidden flex flex-col md:flex-row min-h-[calc(100vh)]">
        {/* Left Column: Pitch & Trust Engine Explanation */}
        <DatingOnboardingHero />

        {/* Right Column: Onboarding Form */}
        <div className="md:w-7/12 bg-surface p-6 lg:p-12 overflow-y-auto custom-scrollbar flex flex-col justify-center">
          <div className="max-w-xl mx-auto w-full">
            <div className="mb-8">
              <h2 className="text-3xl font-black text-text-primary tracking-tight">
                Dating & Connections
              </h2>
              <p className="text-sm text-text-secondary mt-2">
                Complete these steps to unlock discovery.
              </p>
            </div>
            <form onSubmit={handleCreateProfile} className="p-8 space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl font-medium">
                  {error}
                </div>
              )}

              <DatingOnboardingBasicInfo
                gender={gender}
                setGender={setGender}
                interestedIn={interestedIn}
                toggleInterestedIn={toggleInterestedIn}
                bio={bio}
                setBio={setBio}
              />

              {/* Verification Progress Component */}
              <DatingOnboardingVerification
                phoneVerified={phoneVerified}
                selfieVerified={selfieVerified}
                ageVerified={ageVerified}
                guidelinesAccepted={guidelinesAccepted}
                verifyingSelfie={verifyingSelfie}
                canCreateProfile={canCreateProfile}
                ageConfirmed={ageConfirmed}
                user={user}
                setAgeConfirmed={setAgeConfirmed}
                setGuidelinesAccepted={setGuidelinesAccepted}
                handleVerifySelfie={handleVerifySelfie}
              />

              <button
                type="submit"
                disabled={creating || !canCreateProfile}
                className="w-full py-4 rounded-2xl bg-[#064E3B] text-white font-black text-sm hover:bg-emerald-900 shadow-xl shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UserPlus size={18} />{" "}
                {creating ? "Enabling Romantic Connections..." : "Enable Romantic Connections"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
