import React from "react";
import { ShieldCheck, Phone, CheckCircle2, Camera, CheckSquare, Square, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DatingOnboardingVerificationProps {
  phoneVerified: boolean;
  selfieVerified: boolean;
  ageVerified: boolean;
  guidelinesAccepted: boolean;
  verifyingSelfie: boolean;
  canCreateProfile: boolean;
  ageConfirmed: boolean;
  user: any;
  setAgeConfirmed: (val: boolean) => void;
  setGuidelinesAccepted: (val: boolean) => void;
  handleVerifySelfie: () => void;
}

export const DatingOnboardingVerification: React.FC<DatingOnboardingVerificationProps> = ({
  phoneVerified,
  selfieVerified,
  ageVerified,
  guidelinesAccepted,
  verifyingSelfie,
  canCreateProfile,
  ageConfirmed,
  user,
  setAgeConfirmed,
  setGuidelinesAccepted,
  handleVerifySelfie,
}) => {
  const navigate = useNavigate();

  return (
    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-[#064E3B]" />
          <span className="text-xs font-black uppercase text-slate-800 tracking-wider">
            Trust Lifecycle Verification Progress
          </span>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-[#064E3B]">
          {[phoneVerified, selfieVerified, ageVerified, guidelinesAccepted].filter(Boolean).length} / 4 Steps
        </span>
      </div>

      <div className="space-y-3">
        {/* 1. Phone Verification */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
            <Phone size={16} className={phoneVerified ? "text-emerald-600" : "text-text-secondary"} />
            <span>Phone Verification</span>
          </div>
          {phoneVerified ? (
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              <CheckCircle2 className="text-emerald-500 w-6 h-6" />
            </span>
          ) : (
            <button
              onClick={() => navigate('/profile?focus=phone')}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
            >
              Verify
            </button>
          )}
        </div>

        {/* 2. Live Selfie Verification */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
            <Camera size={16} className={selfieVerified ? "text-emerald-600" : "text-text-secondary"} />
            <span>Live Selfie Verification (Liveness Detection)</span>
          </div>
          {selfieVerified ? (
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              Verified ✔
            </span>
          ) : (
            <button
              type="button"
              onClick={handleVerifySelfie}
              disabled={verifyingSelfie}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20 transition-colors disabled:opacity-50"
            >
              {verifyingSelfie ? "Checking..." : "Verify Selfie"}
            </button>
          )}
        </div>

        {/* 3. Age Confirmation */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
            <CheckCircle2 size={16} className={ageVerified ? "text-emerald-600" : "text-text-secondary"} />
            <span>Age Confirmation (18+)</span>
          </div>
          {user?.verifications_status?.age_verified ? (
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              Verified ✔
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setAgeConfirmed(!ageConfirmed)}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold"
            >
              {ageConfirmed ? <CheckSquare size={16} className="text-[#064E3B]" /> : <Square size={16} />}
              <span>I confirm I am 18+</span>
            </button>
          )}
        </div>

        {/* 4. Community Guidelines */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
            <ShieldCheck size={16} className={guidelinesAccepted ? "text-emerald-600" : "text-text-secondary"} />
            <span>Accept Dating Community Guidelines</span>
            <button
              type="button"
              onClick={() => window.open('/legal', '_blank')}
              className="text-[#064E3B] underline hover:text-emerald-700 ml-1"
            >
              (View Draft)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setGuidelinesAccepted(!guidelinesAccepted)}
            className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold"
          >
            {guidelinesAccepted ? <CheckSquare size={16} className="text-[#064E3B]" /> : <Square size={16} />}
            <span>I Accept</span>
          </button>
        </div>
      </div>

      {!canCreateProfile && (
        <div className="flex items-center gap-2 text-xs text-amber-600 font-medium pt-2 border-t border-slate-200">
          <AlertCircle size={16} className="shrink-0" />
          <span>Please complete all 4 verification progress steps above to activate your profile.</span>
        </div>
      )}
    </div>
  );
};
