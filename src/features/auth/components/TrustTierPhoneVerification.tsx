import React from "react";
import { Phone } from "lucide-react";

interface TrustTierPhoneVerificationProps {
  step: number;
  setStep: (step: number) => void;
  phone: string;
  setPhone: (phone: string) => void;
  otp: string[];
  setOtp: (otp: string[]) => void;
  isVerifying: boolean;
  inlineError: string;
  setInlineError: (error: string) => void;
  isFirebasePending: boolean;
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  handleRequestOtp: (phone: string) => void;
  handleOtpChange: (idx: number, value: string, handleVerify: (code: string) => void) => void;
  handleKeyDown: (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleVerifyOtp: (code: string) => void;
}

export const TrustTierPhoneVerification: React.FC<TrustTierPhoneVerificationProps> = ({
  step,
  setStep,
  phone,
  setPhone,
  otp,
  setOtp,
  isVerifying,
  inlineError,
  setInlineError,
  isFirebasePending,
  inputRefs,
  handleRequestOtp,
  handleOtpChange,
  handleKeyDown,
  handleVerifyOtp,
}) => {
  return (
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
              disabled={isVerifying || isFirebasePending}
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
  );
};
