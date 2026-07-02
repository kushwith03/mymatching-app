
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { auth } from "@/lib/firebase";
import { usePhoneVerification } from "../hooks/usePhoneVerification";
import { TrustTierCards } from "./TrustTierCards";
import { TrustTierPhoneVerification } from "./TrustTierPhoneVerification";

interface TrustTierGridProps {
  user: any;
  phone: string;
  setPhone: (phone: string) => void;
}

export default function TrustTierGrid({
  user,
  phone,
  setPhone,
}: TrustTierGridProps) {
  const isGoogleVerified = !!user?.primary_email;
  const isPhoneVerified = !!user?.phone_number;
  const isGovVerified = user?.verification_details?.status === "VERIFIED";
  const isFullyTier2 = isGovVerified && isPhoneVerified;
  const currentTier = user?.identity_tier ?? 0;

  const {
    step,
    setStep,
    otp,
    setOtp,
    isVerifying,
    setIsVerifying,
    inlineError,
    setInlineError,
    confirmationResult,
    inputRefs,
    handleRequestOtp,
    handleOtpChange,
    handleKeyDown,
  } = usePhoneVerification(auth);

  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  const verifyFirebaseMutation = useMutation({
    mutationFn: async (idToken: string) => {
      const { data } = await api.post("/auth/firebase-login", { idToken });
      return data.user;
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ["trust-profile"] });
    },
  });

  const handleVerifyOtp = async (code: string) => {
    if (isVerifying || verifyFirebaseMutation.isPending) return;

    if (!confirmationResult) {
      setInlineError(
        'Verification session expired. Please click "Change Number" and try again.',
      );
      return;
    }

    setIsVerifying(true);
    setInlineError("");

    try {
      const result = await confirmationResult.confirm(code);
      const idToken = await result.user.getIdToken();
      await verifyFirebaseMutation.mutateAsync(idToken);
    } catch (err: any) {
      console.error("OTP Verification Error:", err);
      const errorMsg =
        err.response?.data?.error || err.message || "Invalid verification code";
      setInlineError(errorMsg);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="space-y-1 text-left">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">
          Account Trust Level
        </h2>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Unlock more marketplace features
        </p>
      </div>

      <TrustTierCards
        currentTier={currentTier}
        isGoogleVerified={isGoogleVerified}
        isPhoneVerified={isPhoneVerified}
        isFullyTier2={isFullyTier2}
      />

      {/* Upgrade To Tier 1 Form (Inline OTP Flow) */}
      {!isPhoneVerified && (
        <TrustTierPhoneVerification
          step={step}
          setStep={setStep}
          phone={phone}
          setPhone={setPhone}
          otp={otp}
          setOtp={setOtp}
          isVerifying={isVerifying}
          inlineError={inlineError}
          setInlineError={setInlineError}
          isFirebasePending={verifyFirebaseMutation.isPending}
          inputRefs={inputRefs}
          handleRequestOtp={handleRequestOtp}
          handleOtpChange={handleOtpChange}
          handleKeyDown={handleKeyDown}
          handleVerifyOtp={handleVerifyOtp}
        />
      )}
    </section>
  );
}
