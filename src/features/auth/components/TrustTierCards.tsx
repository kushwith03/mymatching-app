import React from "react";
import { Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TrustTierCardsProps {
  currentTier: number;
  isGoogleVerified: boolean;
  isPhoneVerified: boolean;
  isFullyTier2: boolean;
}

export const TrustTierCards: React.FC<TrustTierCardsProps> = ({
  currentTier,
  isGoogleVerified,
  isPhoneVerified,
  isFullyTier2,
}) => {
  return (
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
  );
};
