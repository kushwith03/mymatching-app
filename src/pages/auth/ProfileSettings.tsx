import { ShieldCheck, Mail, Phone, Info, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import { useNavigate } from 'react-router-dom';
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
  const { data: trustProfile } = useTrustProfile();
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

  return (
    <div className="w-full min-h-screen">
      <header className="px-12 py-8 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Identity Settings</h1>
          <p className="text-trust-blue font-bold text-xs uppercase tracking-widest opacity-60">Security & Account Linking</p>
        </div>
      </header>

      <div className="p-12 max-w-4xl space-y-12">
        {/* Profile Card */}
        <section className="bg-white border border-gray-100 rounded-lg p-10 shadow-sm flex items-center gap-8">
          {user?.profile_photo_url ? (
            <img src={user.profile_photo_url} className="w-24 h-24 rounded-lg object-cover shadow-lg" alt="" />
          ) : (
            <div className="w-24 h-24 rounded-lg bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-lg">
              {user?.display_name?.[0].toUpperCase() || 'U'}
            </div>
          )}
          <div className="space-y-1">
            <p className="text-3xl font-black text-foreground tracking-tight uppercase">{user?.display_name || 'Anonymous'}</p>
            <div className="flex items-center gap-2 text-trust-green">
              <ShieldCheck size={18} />
              <span className="text-xs font-black uppercase tracking-widest">
                {trustProfile?.tier.replace('_', ' ') || 'New Member'}
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Identity Sources */}
          <section className="space-y-8">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-foreground uppercase tracking-tight">Connected Providers</h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Multi-Factor Identity Integrity</p>
            </div>

            <div className="space-y-4">
              {/* Google Connection */}
              <div className="p-6 bg-white border border-gray-100 rounded-lg flex items-center justify-between shadow-sm group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-trust-green/5 transition-colors">
                    <Mail className="text-trust-blue group-hover:text-trust-green transition-colors" size={20} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-foreground uppercase tracking-tight">Google Identity</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {user?.primary_email || 'Not Connected'}
                    </p>
                  </div>
                </div>
                {!user?.primary_email ? (
                  <button 
                    onClick={handleConnectGoogle}
                    className="px-4 py-2 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all"
                  >
                    Link Account
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                    <ShieldCheck size={14} /> Active
                  </div>
                )}
              </div>

              {/* Phone Connection */}
              <div className="p-6 bg-white border border-gray-100 rounded-lg flex items-center justify-between shadow-sm group border-l-4 border-l-trust-green">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-trust-green/5 rounded-lg">
                    <Phone className="text-trust-green" size={20} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-foreground uppercase tracking-tight">Phone Verification</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {user?.phone_number || 'Action Required'}
                    </p>
                  </div>
                </div>
                {user?.phone_number ? (
                  <div className="flex items-center gap-1.5 text-trust-green font-black text-[10px] uppercase tracking-widest">
                    <ShieldCheck size={14} /> Verified
                  </div>
                ) : (
                  <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded">Missing</span>
                )}
              </div>

              {/* Identity Verification (Tier 2) */}
              <div className={cn(
                "p-6 bg-white border border-gray-100 rounded-lg flex items-center justify-between shadow-sm group",
                (user?.identity_tier ?? 0) >= 2 ? "border-l-4 border-l-purple-500" : ""
              )}>
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-3 rounded-lg",
                    (user?.identity_tier ?? 0) >= 2 ? "bg-purple-50" : "bg-gray-50 group-hover:bg-purple-50/50"
                  )}>
                    <ShieldCheck className={(user?.identity_tier ?? 0) >= 2 ? "text-purple-600" : "text-gray-400 group-hover:text-purple-400"} size={20} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-foreground uppercase tracking-tight">Verified Identity</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {(user?.identity_tier ?? 0) >= 2 ? 'Status: Verified' : 'Not Verified'}
                    </p>
                  </div>
                </div>
                {(user?.identity_tier ?? 0) >= 2 ? (
                  <div className="flex items-center gap-1.5 text-purple-600 font-black text-[10px] uppercase tracking-widest">
                    <ShieldCheck size={14} /> Tier 2
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsAadhaarModalOpen(true)}
                    className="px-4 py-2 bg-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-purple-200 hover:opacity-90 transition-all"
                  >
                    Learn More
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Verification Tier Prompt */}
          <section className="space-y-8">
             {user?.verification_details?.status === 'VERIFIED' && (
               <div className="bg-purple-50 border border-purple-100 rounded-lg p-6 space-y-6">
                 <div className="flex items-center justify-between border-b border-purple-200/50 pb-4">
                   <div className="flex items-center gap-2 text-purple-600">
                     <ShieldCheck size={24} />
                     <h3 className="text-lg font-black tracking-tight text-purple-900">Verified Identity Information</h3>
                   </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                   {user.verification_details.verified_name && (
                     <div className="space-y-1">
                       <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Verified Full Name</p>
                       <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{user.verification_details.verified_name}</p>
                     </div>
                   )}
                   
                   {user.verification_details.verified_dob && (
                     <div className="space-y-1">
                       <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Date of Birth</p>
                       <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{user.verification_details.verified_dob}</p>
                     </div>
                   )}

                   {user.verification_details.verified_age !== undefined && user.verification_details.verified_age !== null && (
                     <div className="space-y-1">
                       <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Age</p>
                       <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{user.verification_details.verified_age}</p>
                     </div>
                   )}

                   {user.verification_details.verified_gender && (
                     <div className="space-y-1">
                       <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Gender</p>
                       <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{user.verification_details.verified_gender}</p>
                     </div>
                   )}

                   <div className="space-y-1">
                     <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Verification Status</p>
                     <p className="text-sm font-black text-gray-900 uppercase tracking-tight flex items-center gap-1.5">
                       <Check size={16} className="text-trust-green" /> Verified
                     </p>
                   </div>

                   <div className="space-y-1">
                     <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Verification Method</p>
                     <p className="text-sm font-black text-gray-900 uppercase tracking-tight">Government ID</p>
                   </div>
                   
                   <div className="space-y-1">
                     <p className="text-[10px] font-bold text-purple-600/70 uppercase tracking-widest">Verification Date</p>
                     <p className="text-sm font-black text-gray-900 uppercase tracking-tight">
                       {new Date(user.verification_details.verified_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                     </p>
                   </div>
                 </div>

                 <div className="pt-4 border-t border-purple-200/50 flex items-start gap-2 text-purple-700/70">
                   <Info size={16} className="shrink-0 mt-0.5" />
                   <p className="text-xs font-bold leading-relaxed">
                     Only you can see this information. Other users only see that your identity has been verified.
                   </p>
                 </div>
               </div>
             )}

             <div className="space-y-1">
                <h2 className="text-lg font-black text-foreground uppercase tracking-tight">Identity Tiers</h2>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Level-up your marketplace trust</p>
             </div>

             <div className="space-y-6">
                {[
                  { level: 0, label: 'Tier 0: Google Verified', status: user?.primary_email ? 'COMPLETE' : 'PENDING', desc: 'Baseline accountability for standard activities.' },
                  { level: 1, label: 'Tier 1: Phone Verified', status: user?.phone_number ? 'COMPLETE' : (user?.primary_email ? 'AVAILABLE' : 'LOCKED'), desc: 'Unlocks activity hosting and community access.' },
                  { level: 2, label: 'Tier 2: Identity Verified', status: (user?.identity_tier ?? 0) >= 2 ? 'COMPLETE' : (user?.phone_number ? 'AVAILABLE' : 'LOCKED'), desc: 'Premium trust for high-stakes and travel groups.' }
                ].map((tier, idx) => (
                  <div key={idx} className={cn(
                    "p-6 rounded-lg border flex items-start gap-4 transition-all",
                    tier.status === 'COMPLETE' ? "bg-trust-green/5 border-trust-green/10" : "bg-white border-gray-100 grayscale-[0.8] opacity-60"
                  )}>
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0",
                      tier.status === 'COMPLETE' ? "bg-trust-green text-white shadow-lg shadow-trust-green/20" : "bg-gray-100 text-gray-400"
                    )}>
                      {tier.level}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-black text-foreground uppercase tracking-tight">{tier.label}</p>
                        {tier.status === 'COMPLETE' && <ShieldCheck size={14} className="text-trust-green" />}
                      </div>
                      <p className="text-[10px] font-medium text-gray-500 leading-relaxed">{tier.desc}</p>
                    </div>
                  </div>
                ))}
             </div>

             {!user?.phone_number && (
               <div className="p-8 bg-amber-50 border border-amber-100 rounded-lg space-y-6">
                 <div className="flex items-center gap-3 text-amber-600">
                    <Info size={24} />
                    <h3 className="text-sm font-black uppercase tracking-widest leading-none">Upgrade to Tier 1</h3>
                 </div>
                 <p className="text-xs text-amber-700 font-medium leading-relaxed">
                   To unlock the ability to **Host Activities** and participate in high-stakes matches, you must verify a mobile number.
                 </p>
                 <form onSubmit={handleVerifyPhone} className="space-y-4">
                    <input 
                      type="tel" 
                      placeholder="+91 00000 00000"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-amber-200 focus:outline-none focus:border-amber-400 transition-all font-bold text-sm bg-white"
                    />
                    {error && <p className="text-[10px] font-black text-trust-red uppercase">{error}</p>}
                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full bg-amber-600 text-white py-3 rounded-lg font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-200 transition-all active:scale-[0.98]"
                    >
                      {loading ? 'Processing...' : 'Verify Phone & Upgrade'}
                    </button>
                 </form>
               </div>
             )}
          </section>
        </div>

        <div className="pt-12 border-t border-gray-100">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-loose max-w-lg">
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
