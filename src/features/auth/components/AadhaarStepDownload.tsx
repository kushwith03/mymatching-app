import React from "react";
import { ExternalLink } from "lucide-react";

interface AadhaarStepDownloadProps {
  onNext: () => void;
  onBack: () => void;
}

export const AadhaarStepDownload: React.FC<AadhaarStepDownloadProps> = ({
  onNext,
  onBack,
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-black text-foreground tracking-tight">
          Download Offline e-KYC
        </h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed font-medium">
          Follow these exact steps on the official UIDAI portal.
        </p>
      </div>

      <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
        <ul className="text-sm text-gray-600 space-y-4 font-medium">
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xs">
              1
            </span>
            <p>
              Click the button below to visit the official UIDAI website (opens
              in new tab).
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xs">
              2
            </span>
            <p>
              Login using your Aadhaar Number and OTP sent to your registered
              mobile.
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xs">
              3
            </span>
            <p>
              Select <strong>"Offline e-KYC"</strong> from the dashboard.
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xs">
              4
            </span>
            <p>
              Create a <strong>4-digit Share Code</strong> (e.g. 1234) and click
              Download.
            </p>
          </li>
        </ul>
      </div>

      <a
        href="https://myaadhaar.uidai.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full bg-gray-900 hover:bg-black text-white font-black uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-md"
      >
        Open UIDAI Portal <ExternalLink size={16} />
      </a>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 font-black uppercase tracking-widest py-3 rounded-xl transition-all"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-black uppercase tracking-widest py-3 rounded-xl transition-all shadow-md shadow-purple-600/20"
        >
          I have the ZIP
        </button>
      </div>
    </div>
  );
};
