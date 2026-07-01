import { Phone, Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { auth } from "@/lib/firebase";
import { usePhoneVerification } from "../hooks/usePhoneVerification";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TrustTierGridProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            level: 0,
            label: "Basic",
            title: "Google",
            status: isGoogleVerified ? "COMPLETE" : "PENDING",
          },
          {
            level: 1,
            label: "Verified",
            title: "Mobile",
            status: isPhoneVerified
              ? "COMPLETE"
              : isGoogleVerified
                ? "AVAILABLE"
                : "LOCKED",
          },
          {
            level: 2,
            label: "Trusted",
            title: "ID Badge",
            status: isFullyTier2
              ? "COMPLETE"
              : isPhoneVerified
                ? "AVAILABLE"
                : "LOCKED",
          },
        ].map((tier, idx) => {
          const isCurrent = currentTier === tier.level;
          const isComplete = tier.status === "COMPLETE";
          return (
            <div
              key={idx}
              className={cn(
                "p-5 rounded-xl border flex flex-col items-center text-center gap-3 transition-all relative overflow-hidden",
                isComplete
                  ? "bg-trust-green border-trust-green/20 text-white shadow-lg shadow-trust-green/10"
                  : isCurrent
                    ? "bg-white border-trust-green border-2 shadow-xl shadow-trust-green/5"
                    : "bg-white border-gray-100 opacity-60 grayscale-[0.5]",
              )}
            >
              {isCurrent && (
                <div className="absolute top-0 right-0 bg-trust-green text-white text-[7px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-tighter">
                  Current
                </div>
              )}
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shadow-md",
                  isComplete
                    ? "bg-white text-trust-green"
                    : "bg-gray-100 text-gray-400",
                )}
              >
                {isComplete ? <Check size={18} strokeWidth={4} /> : tier.level}
              </div>
              <div className="space-y-0.5">
                <p
                  className={cn(
                    "text-[10px] font-black uppercase tracking-widest",
                    isComplete ? "text-white/70" : "text-gray-400",
                  )}
                >
                  {tier.label}
                </p>
                <p className="text-sm font-black uppercase tracking-tight leading-none">
                  {tier.title}
                </p>
              </div>
              {isComplete ? (
                <div className="mt-2 bg-white/20 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">
                  Completed
                </div>
              ) : tier.status === "AVAILABLE" ? (
                <div className="mt-2 bg-amber-500 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter shadow-sm shadow-amber-200/50">
                  Start Now
                </div>
              ) : (
                <div className="mt-2 text-[8px] font-black uppercase tracking-tighter opacity-40 italic">
                  Locked
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Upgrade To Tier 1 Form (Inline OTP Flow) */}
      {!isPhoneVerified && (
        <div className="p-6 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-4 shadow-sm text-left">
          {step === 1 && (
            <>
              <div className="flex items-center gap-3 text-amber-600 justify-start">
                <Phone size={20} />
                <h3 className="text-xs font-black uppercase tracking-widest leading-none">
                  Link Mobile Number
                </h3>
              </div>
              <p className="text-[11px] text-amber-700/80 font-bold leading-relaxed uppercase tracking-tight">
                Required to unlock marketplace hosting and reach high-trust
                status.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRequestOtp(phone);
                }}
                className="flex gap-2"
              >
                <div className="relative flex items-center flex-1 group">
                  <div className="absolute left-3 text-[10px] font-black text-amber-600/40 group-focus-within:text-amber-600 transition-colors border-r border-amber-100 pr-2 h-4 flex items-center select-none pointer-events-none">
                    +91
                  </div>
                  <input
                    id="phone-verification-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="00000 00000"
                    required
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    className="w-full pl-11 pr-3 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:border-amber-500 transition-all font-bold text-xs bg-white tracking-widest"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isVerifying || phone.length !== 10}
                  className="px-5 bg-amber-600 text-white py-2.5 rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-amber-200/50 transition-all active:scale-[0.95] disabled:opacity-50 min-w-[80px]"
                >
                  {isVerifying ? "..." : "Verify"}
                </button>
              </form>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="flex items-center gap-3 text-amber-600 justify-start">
                <Phone size={20} />
                <h3 className="text-xs font-black uppercase tracking-widest leading-none">
                  Enter OTP
                </h3>
              </div>
              <p className="text-[11px] text-amber-700/80 font-bold leading-relaxed uppercase tracking-tight">
                Sent to +91 {phone}
              </p>
              <div className="flex justify-center gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    value={digit}
                    disabled={isVerifying}
                    onChange={(e) =>
                      handleOtpChange(idx, e.target.value, handleVerifyOtp)
                    }
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-10 h-12 border-2 border-amber-200 bg-white rounded-xl text-center text-lg font-black focus:border-amber-500 focus:ring-4 focus:ring-amber-50 outline-none transition-all disabled:opacity-50"
                    maxLength={1}
                  />
                ))}
              </div>
              <div className="flex justify-between items-center mt-2">
                <button
                  onClick={() => {
                    setStep(1);
                    setOtp(["", "", "", "", "", ""]);
                    setInlineError("");
                  }}
                  disabled={isVerifying || verifyFirebaseMutation.isPending}
                  className="text-[10px] font-black text-amber-600 hover:text-amber-700 transition-colors uppercase tracking-[0.2em] underline decoration-amber-200 underline-offset-4"
                >
                  Change Number
                </button>
              </div>
            </div>
          )}

          {inlineError && (
            <p className="text-[10px] font-black text-red-500 uppercase text-center mt-2">
              {inlineError}
            </p>
          )}

          <div id="inline-recaptcha-container"></div>
        </div>
      )}
    </section>
  );
}
