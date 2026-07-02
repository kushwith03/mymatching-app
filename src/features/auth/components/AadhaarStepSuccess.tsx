import React from "react";
import { ShieldCheck } from "lucide-react";

interface AadhaarStepSuccessProps {
  onClose: () => void;
}

export const AadhaarStepSuccess: React.FC<AadhaarStepSuccessProps> = ({ onClose }) => {
  return (
    <div className="text-center space-y-6 py-4 animate-in zoom-in duration-300">
      <div className="w-20 h-20 bg-trust-green/10 text-trust-green rounded-full flex items-center justify-center mx-auto ring-8 ring-trust-green/5">
        <ShieldCheck size={40} strokeWidth={2.5} />
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-black text-trust-green tracking-tight">
          Identity Verified
        </h3>
        <p className="text-sm text-gray-500 font-medium max-w-xs mx-auto">
          Your Aadhaar Offline e-KYC was processed successfully. You've earned
          the Trusted ID Badge.
        </p>
      </div>
      <button
        onClick={onClose}
        className="w-full bg-trust-green hover:bg-trust-green-dark text-white font-black uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-lg shadow-trust-green/20"
      >
        Done
      </button>
    </div>
  );
};
