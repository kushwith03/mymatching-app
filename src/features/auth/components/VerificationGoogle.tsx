import { Mail, Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerificationGoogleProps {
  isGoogleVerified: boolean;
  user: any;
  onConnectGoogle: () => void;
}

export const VerificationGoogle = ({
  isGoogleVerified,
  user,
  onConnectGoogle,
}: VerificationGoogleProps) => {
  return (
    <div
      className={cn(
        "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
        isGoogleVerified
          ? "border-l-4 border-l-trust-green"
          : "hover:border-trust-green/30",
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "p-2.5 rounded-lg transition-colors",
            isGoogleVerified ? "bg-trust-green/5" : "bg-amber-50",
          )}
        >
          <Mail
            className={cn(
              isGoogleVerified ? "text-trust-green" : "text-amber-500",
            )}
            size={18}
          />
        </div>
        <div className="space-y-0.5 text-left">
          <p className="text-xs font-black text-gray-900 uppercase tracking-tight">
            Google Account
          </p>
          <p
            className={cn(
              "text-[10px] font-bold uppercase tracking-widest truncate max-w-[150px]",
              isGoogleVerified ? "text-gray-400" : "text-amber-500",
            )}
          >
            {isGoogleVerified ? user?.primary_email : "Action Required"}
          </p>
        </div>
      </div>
      {isGoogleVerified ? (
        <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
          <Check size={14} /> Linked
        </div>
      ) : (
        <button
          onClick={onConnectGoogle}
          className="px-3 py-1.5 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md hover:opacity-90 transition-all text-center"
        >
          Connect
        </button>
      )}
    </div>
  );
};
