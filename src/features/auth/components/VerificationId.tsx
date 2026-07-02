import { ShieldCheck, Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerificationIdProps {
  isGovVerified: boolean;
  isPhoneVerified: boolean;
  onStartAadhaar: () => void;
}

export const VerificationId = ({
  isGovVerified,
  isPhoneVerified,
  onStartAadhaar,
}: VerificationIdProps) => {
  return (
    <div
      className={cn(
        "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm transition-all",
        isGovVerified
          ? "border-l-4 border-l-trust-green"
          : !isPhoneVerified
            ? "opacity-60 grayscale-[0.5]"
            : "hover:border-trust-green/30 group",
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "p-2.5 rounded-lg transition-colors",
            isGovVerified
              ? "bg-trust-green/5"
              : !isPhoneVerified
                ? "bg-gray-100"
                : "bg-amber-50",
          )}
        >
          <ShieldCheck
            className={cn(
              isGovVerified
                ? "text-trust-green"
                : !isPhoneVerified
                  ? "text-gray-400"
                  : "text-amber-500",
            )}
            size={18}
          />
        </div>
        <div className="space-y-0.5 text-left">
          <p
            className={cn(
              "text-xs font-black uppercase tracking-tight",
              !isPhoneVerified ? "text-gray-500" : "text-gray-900",
            )}
          >
            Official ID
          </p>
          <p
            className={cn(
              "text-[10px] font-bold uppercase tracking-widest",
              isGovVerified
                ? "text-gray-400"
                : !isPhoneVerified
                  ? "text-gray-400"
                  : "text-amber-500",
            )}
          >
            {isGovVerified
              ? "Identity Confirmed"
              : !isPhoneVerified
                ? "Locked"
                : "Action Required"}
          </p>
        </div>
      </div>
      {isGovVerified ? (
        <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
          <Check size={14} /> Verified
        </div>
      ) : (
        <button
          onClick={isPhoneVerified ? onStartAadhaar : undefined}
          disabled={!isPhoneVerified}
          className={cn(
            "px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md transition-all text-center",
            !isPhoneVerified
              ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
              : "bg-amber-500 text-white hover:opacity-90",
          )}
        >
          {!isPhoneVerified ? "Verify Mobile First" : "Verify ID"}
        </button>
      )}
    </div>
  );
};
