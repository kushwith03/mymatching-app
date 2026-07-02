import { Phone, Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerificationPhoneProps {
  isPhoneVerified: boolean;
  isGoogleVerified: boolean;
  user: any;
  onStartPhoneVerification?: () => void;
}

export const VerificationPhone = ({
  isPhoneVerified,
  isGoogleVerified,
  user,
  onStartPhoneVerification,
}: VerificationPhoneProps) => {
  return (
    <div
      className={cn(
        "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm transition-all",
        isPhoneVerified
          ? "border-l-4 border-l-trust-green"
          : !isGoogleVerified
            ? "opacity-60 grayscale-[0.5]"
            : "hover:border-trust-green/30 group",
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "p-2.5 rounded-lg transition-colors",
            isPhoneVerified
              ? "bg-trust-green/5"
              : !isGoogleVerified
                ? "bg-gray-100"
                : "bg-amber-50",
          )}
        >
          <Phone
            className={cn(
              isPhoneVerified
                ? "text-trust-green"
                : !isGoogleVerified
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
              !isGoogleVerified ? "text-gray-500" : "text-gray-900",
            )}
          >
            Mobile Number
          </p>
          <p
            className={cn(
              "text-[10px] font-bold uppercase tracking-widest",
              isPhoneVerified
                ? "text-gray-400"
                : !isGoogleVerified
                  ? "text-gray-400"
                  : "text-amber-500",
            )}
          >
            {isPhoneVerified
              ? user?.phone_number
              : !isGoogleVerified
                ? "Locked"
                : "Action Required"}
          </p>
        </div>
      </div>
      {isPhoneVerified ? (
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
            <Check size={14} /> Verified
          </div>
          <button
            onClick={onStartPhoneVerification}
            className="text-[10px] font-black text-gray-400 hover:text-trust-green uppercase tracking-widest underline decoration-gray-300 underline-offset-2 transition-colors"
          >
            Change
          </button>
        </div>
      ) : (
        <button
          onClick={isGoogleVerified ? onStartPhoneVerification : undefined}
          disabled={!isGoogleVerified}
          className={cn(
            "px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md transition-all text-center",
            !isGoogleVerified
              ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
              : "bg-amber-500 text-white hover:opacity-90",
          )}
        >
          {!isGoogleVerified ? "Connect Google First" : "Verify"}
        </button>
      )}
    </div>
  );
};
