import { VerificationGoogle } from "./VerificationGoogle";
import { VerificationPhone } from "./VerificationPhone";
import { VerificationId } from "./VerificationId";

interface VerificationSourceListProps {
  user: any;
  onConnectGoogle: () => void;
  onStartAadhaar: () => void;
  onStartPhoneVerification?: () => void;
}

export default function VerificationSourceList({
  user,
  onConnectGoogle,
  onStartAadhaar,
  onStartPhoneVerification,
}: VerificationSourceListProps) {
  const isGoogleVerified = !!user?.has_google_linked;
  const isPhoneVerified = !!user?.phone_number;
  const isGovVerified = user?.verification_details?.status === "VERIFIED";

  return (
    <section className="space-y-6">
      <div className="space-y-1 text-left">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">
          Identity Verification
        </h2>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Secure authentication sources
        </p>
      </div>

      <div className="space-y-3">
        <VerificationGoogle
          isGoogleVerified={isGoogleVerified}
          user={user}
          onConnectGoogle={onConnectGoogle}
        />

        <VerificationPhone
          isPhoneVerified={isPhoneVerified}
          isGoogleVerified={isGoogleVerified}
          user={user}
          onStartPhoneVerification={onStartPhoneVerification}
        />

        <VerificationId
          isGovVerified={isGovVerified}
          isPhoneVerified={isPhoneVerified}
          onStartAadhaar={onStartAadhaar}
        />
      </div>
    </section>
  );
}
