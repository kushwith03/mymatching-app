import React from "react";


interface AadhaarStepIntroProps {
  onNext: () => void;
}

export const AadhaarStepIntro: React.FC<AadhaarStepIntroProps> = ({ onNext }) => {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-black text-foreground tracking-tight">
          Aadhaar Offline e-KYC
        </h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed font-medium">
          We use UIDAI's secure offline verification to verify your identity
          without storing your Aadhaar number.
        </p>
      </div>

      <div className="bg-purple-50/50 rounded-xl p-5 border border-purple-100 space-y-4">
        <h4 className="text-sm font-black text-purple-900 uppercase tracking-widest">
          How it works
        </h4>
        <ol className="text-sm text-purple-800 space-y-3 font-semibold list-decimal list-inside marker:text-purple-400">
          <li>Download your Paperless Offline e-KYC ZIP from UIDAI.</li>
          <li>Set a 4-digit Share Code to protect your file.</li>
          <li>Upload the ZIP file and enter the Share Code below.</li>
        </ol>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98]"
        >
          I understand, let's start
        </button>
      </div>
    </div>
  );
};
