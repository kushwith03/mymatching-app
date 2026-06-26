import { Mail, Phone, ShieldCheck, Check } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}



interface VerificationSourceListProps {
  user: any;
  onConnectGoogle: () => void;
  onStartAadhaar: () => void;
  onStartPhoneVerification?: () => void;
}

export default function VerificationSourceList({ user, onConnectGoogle, onStartAadhaar, onStartPhoneVerification }: VerificationSourceListProps) {
  const isGoogleVerified = !!user?.has_google_linked;
  const isPhoneVerified = !!user?.phone_number;
  const isGovVerified = user?.verification_details?.status === 'VERIFIED';

  return (
    <section className="space-y-6">
      <div className="space-y-1 text-left">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Identity Verification</h2>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Secure authentication sources</p>
      </div>

      <div className="space-y-3">
        {/* Google Connection */}
        <div className={cn(
          "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
          isGoogleVerified ? "border-l-4 border-l-trust-green" : "hover:border-trust-green/30"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg transition-colors", isGoogleVerified ? "bg-trust-green/5" : "bg-amber-50")}>
              <Mail className={cn(isGoogleVerified ? "text-trust-green" : "text-amber-500")} size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Google Account</p>
              <p className={cn("text-[10px] font-bold uppercase tracking-widest truncate max-w-[150px]", isGoogleVerified ? "text-gray-400" : "text-amber-500")}>
                {isGoogleVerified ? user?.primary_email : 'Action Required'}
              </p>
            </div>
          </div>
          {isGoogleVerified ? (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
              <Check size={14} /> Linked
            </div>
          ) : (
            <button onClick={onConnectGoogle} className="px-3 py-1.5 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md hover:opacity-90 transition-all text-center">
              Connect
            </button>
          )}
        </div>

        {/* Phone Connection */}
        <div className={cn(
          "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
          isPhoneVerified ? "border-l-4 border-l-trust-green" : "hover:border-trust-green/30"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg transition-colors", isPhoneVerified ? "bg-trust-green/5" : "bg-amber-50")}>
              <Phone className={cn(isPhoneVerified ? "text-trust-green" : "text-amber-500")} size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Mobile Number</p>
              <p className={cn("text-[10px] font-bold uppercase tracking-widest", isPhoneVerified ? "text-gray-400" : "text-amber-500")}>
                {user?.phone_number || 'Action Required'}
              </p>
            </div>
          </div>
          {isPhoneVerified ? (
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                <Check size={14} /> Verified
              </div>
              <button onClick={onStartPhoneVerification} className="text-[10px] font-black text-gray-400 hover:text-trust-green uppercase tracking-widest underline decoration-gray-300 underline-offset-2 transition-colors">Change</button>
            </div>
          ) : (
            <button onClick={onStartPhoneVerification} className="px-3 py-1.5 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md hover:opacity-90 transition-all text-center">Verify</button>
          )}
        </div>

        {/* Identity Verification Status */}
        <div className={cn(
          "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
          isGovVerified ? "border-l-4 border-l-trust-green" : "hover:border-trust-green/30"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg transition-colors", isGovVerified ? "bg-trust-green/5" : "bg-amber-50")}>
              <ShieldCheck className={cn(isGovVerified ? "text-trust-green" : "text-amber-500")} size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Official ID</p>
              <p className={cn("text-[10px] font-bold uppercase tracking-widest", isGovVerified ? "text-gray-400" : "text-amber-500")}>
                {isGovVerified ? 'Identity Confirmed' : 'Action Required'}
              </p>
            </div>
          </div>
          {isGovVerified ? (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
              <Check size={14} /> Verified
            </div>
          ) : (
            <button onClick={onStartAadhaar} className="px-3 py-1.5 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md hover:opacity-90 transition-all text-center">
              Verify ID
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
