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
}

export default function VerificationSourceList({ user, onConnectGoogle, onStartAadhaar }: VerificationSourceListProps) {
  const isGoogleVerified = !!user?.primary_email;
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
        <div className="p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group hover:border-trust-green/30 transition-all">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-50 rounded-lg group-hover:bg-trust-green/5 transition-colors">
              <Mail className="text-trust-blue group-hover:text-trust-green transition-colors" size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Google Account</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[150px]">
                {user?.primary_email || 'Not Connected'}
              </p>
            </div>
          </div>
          {isGoogleVerified ? (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
              <Check size={14} /> Linked
            </div>
          ) : (
            <button onClick={onConnectGoogle} className="px-3 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-trust-green/10 hover:opacity-90 transition-all">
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
            <div className={cn("p-2.5 rounded-lg transition-colors", isPhoneVerified ? "bg-trust-green/5" : "bg-gray-50")}>
              <Phone className={cn(isPhoneVerified ? "text-trust-green" : "text-gray-400")} size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Mobile Number</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {user?.phone_number || 'Action Required'}
              </p>
            </div>
          </div>
          {isPhoneVerified ? (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
              <Check size={14} /> Verified
            </div>
          ) : (
            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded">Pending</span>
          )}
        </div>

        {/* Identity Verification Status */}
        <div className={cn(
          "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
          isGovVerified ? "border-l-4 border-l-trust-green" : "hover:border-trust-green/30"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg transition-colors", isGovVerified ? "bg-trust-green/5" : "bg-gray-50")}>
              <ShieldCheck className={cn(isGovVerified ? "text-trust-green" : "text-gray-400")} size={18} />
            </div>
            <div className="space-y-0.5 text-left">
              <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Official ID</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {isGovVerified ? 'Identity Confirmed' : 'Identity Not Verified'}
              </p>
            </div>
          </div>
          {isGovVerified ? (
            <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
              <Check size={14} /> Verified
            </div>
          ) : (
            <button onClick={onStartAadhaar} className="px-3 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-trust-green/10 hover:opacity-90 transition-all">
              Verify ID
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
