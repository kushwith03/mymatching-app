import { ShieldCheck, Mail, Phone, Info, Check, Lock, ExternalLink } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import api from '@/lib/api';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import AadhaarVerificationModal from './components/AadhaarVerificationModal';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ProfileSettings() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);

  const handleConnectGoogle = () => {
    const apiUrl = import.meta.env.VITE_API_URL || '/v1';
    window.location.href = `${apiUrl}/auth/google`;
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/request-otp', { phone });
      navigate(`/auth/verify?phone=${encodeURIComponent(phone)}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  // Logic for Trust Tier progression
  const isGovVerified = user?.verification_details?.status === 'VERIFIED';
  const isPhoneVerified = !!user?.phone_number;
  const isGoogleVerified = !!user?.primary_email;
  
  // A user is fully Tier 2 ONLY if Gov Verified AND Phone Verified
  const isFullyTier2 = isGovVerified && isPhoneVerified;
  const showProgressionWarning = isGovVerified && !isPhoneVerified;

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      
      {/* 1. Profile Header */}
      <header className="px-12 py-10 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-8">
          {user?.profile_photo_url ? (
            <img src={user.profile_photo_url} className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white ring-1 ring-gray-100" alt="" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-md border-2 border-white ring-1 ring-gray-100">
              {user?.display_name?.[0].toUpperCase() || 'U'}
            </div>
          )}
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase leading-none text-left">{user?.display_name || 'Anonymous'}</h1>
              {isFullyTier2 && (
                <div className="bg-purple-600 text-white px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-lg shadow-purple-200 flex items-center gap-1">
                  <ShieldCheck size={12} /> Tier 2
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-left">
              {user?.verification_details?.verified_name && (
                <p className="text-sm font-bold text-gray-600">{user.verification_details.verified_name}</p>
              )}
              {user?.verification_details?.verified_age && (
                <p className="text-sm font-bold text-gray-400">• {user.verification_details.verified_age} Years</p>
              )}
              {isGovVerified && (
                <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest bg-trust-green/5 px-2 py-0.5 rounded border border-trust-green/10">
                  <Check size={12} /> Government ID Verified
                </div>
              )}
            </div>
          </div>
        </div>
        <Link to="/legal" className="text-gray-400 hover:text-trust-green transition-colors flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
          Legal Center <ExternalLink size={14} />
        </Link>
      </header>

      <div className="p-8 md:p-12 max-w-[1200px] mx-auto space-y-12">
        
        {/* 2. Full Width Section: Verified Identity Information */}
        {isGovVerified && (
          <section className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm space-y-8 relative overflow-hidden text-left">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-purple-500 opacity-20"></div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-purple-600">
                <ShieldCheck size={28} />
                <h3 className="text-xl font-black tracking-tight text-gray-900 uppercase">Verified Identity Information</h3>
              </div>
            </div>

            {showProgressionWarning && (
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-800">
                <Info size={18} className="shrink-0 mt-0.5" />
                <p className="text-[11px] font-bold uppercase tracking-wider leading-relaxed text-left">
                  Government ID verified. Complete phone verification to unlock the full trust tier progression.
                </p>
              </div>
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-12 gap-y-8">
              <DetailItem label="Verified Full Name" value={user?.verification_details?.verified_name} />
              <DetailItem label="Date of Birth" value={user?.verification_details?.verified_dob} />
              <DetailItem label="Age" value={user?.verification_details?.verified_age} />
              <DetailItem label="Gender" value={user?.verification_details?.verified_gender === 'M' ? 'Male' : user?.verification_details?.verified_gender === 'F' ? 'Female' : user?.verification_details?.verified_gender} />
              <DetailItem label="Aadhaar Reference" value={user?.verification_details?.verified_masked_id} />
              <DetailItem label="Verification Method" value="Government ID" />
              <DetailItem label="Verified On" value={user?.verification_details?.verified_at ? new Date(user.verification_details.verified_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : null} />
              <DetailItem label="Status" value="Verified" isSuccess />
            </div>
          </section>
        )}

        {/* 3. Two-Column Row (Balanced) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start text-left">
          
          {/* Left Column: Connected Providers */}
          <div className="space-y-10">
            <section className="space-y-6 text-left">
              <div className="space-y-1">
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Connected Providers</h2>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Multi-Factor Identity Integrity</p>
              </div>

              <div className="space-y-3">
                {/* Google Connection */}
                <div className="p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group hover:border-trust-green/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-gray-50 rounded-lg group-hover:bg-trust-green/5 transition-colors">
                      <Mail className="text-trust-blue group-hover:text-trust-green transition-colors" size={18} />
                    </div>
                    <div className="space-y-0.5 text-left">
                      <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Google Identity</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[150px]">
                        {user?.primary_email || 'Not Connected'}
                      </p>
                    </div>
                  </div>
                  {isGoogleVerified ? (
                    <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                      <ShieldCheck size={14} /> Active
                    </div>
                  ) : (
                    <button onClick={handleConnectGoogle} className="px-3 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-trust-green/10 hover:opacity-90 transition-all">
                      Link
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
                      <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Phone Verification</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {user?.phone_number || 'Action Required'}
                      </p>
                    </div>
                  </div>
                  {isPhoneVerified ? (
                    <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                      <ShieldCheck size={14} /> Verified
                    </div>
                  ) : (
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded">Missing</span>
                  )}
                </div>

                {/* Identity Verification Status (Tier 2) */}
                <div className={cn(
                  "p-5 bg-white border border-gray-100 rounded-xl flex items-center justify-between shadow-sm group transition-all",
                  isGovVerified ? "border-l-4 border-l-purple-500" : "hover:border-purple-500/30"
                )}>
                  <div className="flex items-center gap-4">
                    <div className={cn("p-2.5 rounded-lg transition-colors", isGovVerified ? "bg-purple-50" : "bg-gray-50")}>
                      <ShieldCheck className={cn(isGovVerified ? "text-purple-600" : "text-gray-400")} size={18} />
                    </div>
                    <div className="space-y-0.5 text-left">
                      <p className="text-xs font-black text-gray-900 uppercase tracking-tight">Verified Identity</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {isGovVerified ? 'Status: Verified' : 'Not Verified'}
                      </p>
                    </div>
                  </div>
                  {isGovVerified ? (
                    <div className="flex items-center gap-1.5 text-purple-600 font-black text-[10px] uppercase tracking-widest">
                      <ShieldCheck size={14} /> Verified
                    </div>
                  ) : (
                    <button onClick={() => setIsAadhaarModalOpen(true)} className="px-3 py-1.5 bg-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-purple-100 hover:opacity-90 transition-all">
                      Start
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Identity Tiers */}
          <div className="space-y-10">
            <section className="space-y-8 text-left">
               <div className="space-y-1">
                  <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Identity Tiers</h2>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Trust Progression</p>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { level: 0, label: 'Tier 0', title: 'Google', status: isGoogleVerified ? 'COMPLETE' : 'PENDING' },
                    { level: 1, label: 'Tier 1', title: 'Phone', status: isPhoneVerified ? 'COMPLETE' : (isGoogleVerified ? 'AVAILABLE' : 'LOCKED') },
                    { level: 2, label: 'Tier 2', title: 'Identity', status: isFullyTier2 ? 'COMPLETE' : (isPhoneVerified ? 'AVAILABLE' : 'LOCKED') }
                  ].map((tier, idx) => (
                    <div key={idx} className={cn(
                      "p-5 rounded-xl border flex flex-col items-center text-center gap-3 transition-all shadow-sm",
                      tier.status === 'COMPLETE' ? "bg-trust-green border-trust-green/20 text-white" : "bg-white border-gray-100 opacity-60 grayscale-[0.5]"
                    )}>
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shadow-md",
                        tier.status === 'COMPLETE' ? "bg-white text-trust-green" : "bg-gray-100 text-gray-400"
                      )}>
                        {tier.level}
                      </div>
                      <div className="space-y-0.5">
                        <p className={cn("text-[10px] font-black uppercase tracking-widest", tier.status === 'COMPLETE' ? "text-white/70" : "text-gray-400")}>{tier.label}</p>
                        <p className="text-sm font-black uppercase tracking-tight leading-none">{tier.title}</p>
                      </div>
                      {tier.status === 'COMPLETE' ? (
                        <div className="mt-2 bg-white/20 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">Completed</div>
                      ) : tier.status === 'AVAILABLE' ? (
                        <div className="mt-2 bg-amber-500 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter shadow-sm shadow-amber-200/50">Start Now</div>
                      ) : (
                        <div className="mt-2 text-[8px] font-black uppercase tracking-tighter opacity-40 italic">Locked</div>
                      )}
                    </div>
                  ))}
               </div>
            </section>
          </div>
        </div>

        {/* 4. Upgrade Actions & Privacy Note (Bottom Balanced Area) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start text-left">
          
          {/* Upgrade Section */}
          <div>
            {!isPhoneVerified && (
              <div className="p-8 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-6 shadow-sm">
                <div className="flex items-center gap-3 text-amber-600">
                   <Phone size={24} />
                   <h3 className="text-sm font-black uppercase tracking-widest leading-none">Upgrade to Tier 1</h3>
                </div>
                <p className="text-xs text-amber-700/80 font-bold leading-relaxed text-left">
                  Unlock **Hosting Capabilities** and full community access by linking your mobile number.
                </p>
                <form onSubmit={handleVerifyPhone} className="flex flex-col sm:flex-row gap-3">
                   <input 
                     type="tel" 
                     placeholder="+91 00000 00000"
                     required
                     value={phone}
                     onChange={(e) => setPhone(e.target.value)}
                     className="flex-1 px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:border-amber-500 transition-all font-bold text-sm bg-white"
                   />
                   <button 
                     type="submit"
                     disabled={loading}
                     className="px-6 bg-amber-600 text-white py-3 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-200/50 transition-all active:scale-[0.95] disabled:opacity-50"
                   >
                     {loading ? '...' : 'Verify'}
                   </button>
                </form>
                {error && <p className="text-[10px] font-black text-trust-red uppercase text-center">{error}</p>}
              </div>
            )}
          </div>

          {/* Privacy Security Section (Matched width with Tiers above it) */}
          <section className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-blue-700">
              <Lock size={18} className="shrink-0" />
              <h3 className="text-sm font-black uppercase tracking-widest leading-none">Private Information</h3>
            </div>
            <p className="text-xs text-blue-800/70 font-bold leading-relaxed text-left">
              This information is only visible to you. It is never shown on public profiles or shared with other participants. 
              Users only see that your identity has been verified.
            </p>
          </section>
        </div>

        {/* 5. Footer Disclaimer */}
        <div className="pt-12 border-t border-gray-100">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-loose max-w-lg text-left">
            MyMatching Privacy Protocol: Connected identities are only used for verification and never exposed to other marketplace participants.
          </p>
        </div>
      </div>
      
      <AadhaarVerificationModal 
        isOpen={isAadhaarModalOpen} 
        onClose={() => setIsAadhaarModalOpen(false)} 
      />
    </div>
  );
}

function DetailItem({ label, value, isSuccess }: { label: string, value?: string | number | null, isSuccess?: boolean }) {
  if (!value) return null;
  return (
    <div className="space-y-1.5 text-left">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <p className={cn(
        "text-sm font-black tracking-tight flex items-center gap-1.5",
        isSuccess ? "text-trust-green uppercase" : "text-gray-900"
      )}>
        {isSuccess && <Check size={16} />} {value}
      </p>
    </div>
  );
}
