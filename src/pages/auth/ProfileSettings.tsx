import { ShieldCheck, Mail, Phone, Info } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '@/lib/api';

export default function ProfileSettings() {
  const { user } = useAuthStore();
  const { data: trustProfile } = useTrustProfile();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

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
            </div>
          </section>

          {/* Verification Tier Prompt */}
          <section className="space-y-8">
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
             {user?.phone_number && (
               <div className="p-8 bg-trust-green/5 border border-trust-green/10 rounded-lg space-y-4">
                 <div className="flex items-center gap-3 text-trust-green">
                    <ShieldCheck size={24} />
                    <h3 className="text-sm font-black uppercase tracking-widest">Trust Status: Optimal</h3>
                 </div>
                 <p className="text-xs text-trust-blue font-medium leading-relaxed">
                    Your account is fully verified. You have maximum platform permissions and can host any activity type.
                 </p>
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
    </div>
  );
}
