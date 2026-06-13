import { ShieldCheck, Mail, Phone, Info, Check, Lock, ExternalLink, Edit2, Loader2, AlertCircle, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import AadhaarVerificationModal from './components/AadhaarVerificationModal';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ProfileSettings() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);

  // Identity Editing State
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [editName, setEditName] = useState(user?.display_name || '');
  const [editUsername, setEditUsername] = useState(user?.username || '');
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  // Cooldown Logic
  const getCooldownDays = () => {
    if (!user?.username_changed_at) return 0;
    const lastChanged = new Date(user.username_changed_at);
    const now = new Date();
    const diffDays = (now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(14 - diffDays));
  };
  const cooldownDays = getCooldownDays();

  useEffect(() => {
    if (isEditingUsername && editUsername !== user?.username) {
      const timer = setTimeout(async () => {
        if (editUsername.length < 3) {
          setUsernameAvailable(null);
          return;
        }
        setIsCheckingUsername(true);
        try {
          const { data } = await api.get(`/users/check-username?username=${editUsername}`);
          setUsernameAvailable(data.available);
        } catch (e) {
          setUsernameAvailable(null);
        } finally {
          setIsCheckingUsername(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [editUsername, isEditingUsername, user?.username]);

  const handleUpdateIdentity = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch('/users/me', {
        display_name: editName,
        username: editUsername !== user?.username ? editUsername : undefined
      });
      setUser(data.user);
      setIsEditingName(false);
      setIsEditingUsername(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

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
  
  // Determine current active tier for UI indicator
  const currentTier = user?.identity_tier ?? 0;

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      
      {/* 1. Profile Header */}
      <header className="px-12 py-10 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-8 w-full">
          {user?.profile_photo_url ? (
            <img src={user.profile_photo_url} className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white ring-1 ring-gray-100" alt="" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-md border-2 border-white ring-1 ring-gray-100">
              {user?.display_name?.[0].toUpperCase() || 'U'}
            </div>
          )}
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-6">
              {isEditingName ? (
                <div className="flex flex-col gap-2 flex-1 max-w-md animate-in slide-in-from-left-2 duration-200">
                   <p className="text-[10px] font-black text-trust-green uppercase tracking-widest leading-none">Display Name — How people see your name</p>
                   <input 
                     autoFocus
                     value={editName}
                     onKeyDown={(e) => e.key === 'Enter' && editName.length >= 3 && handleUpdateIdentity()}
                     onChange={(e) => setEditName(e.target.value)}
                     className="text-3xl font-black text-gray-900 tracking-tight uppercase border-b-2 border-trust-green focus:outline-none w-full bg-transparent pb-1"
                     placeholder="Your Name"
                   />
                   <div className="flex gap-3 mt-1">
                       <button 
                         onClick={handleUpdateIdentity}
                         disabled={loading || editName.length < 3}
                         className="px-4 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all disabled:opacity-30"
                       >
                         {loading ? 'Saving...' : 'Save Name'}
                       </button>
                       <button 
                         onClick={() => { setIsEditingName(false); setEditName(user?.display_name || ''); }}
                         className="px-4 py-1.5 bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all"
                       >
                         Cancel
                       </button>
                    </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 group">
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase leading-none text-left">{user?.display_name || 'Anonymous'}</h1>
                  <button onClick={() => setIsEditingName(true)} className="p-1.5 text-gray-300 hover:text-trust-green transition-colors opacity-0 group-hover:opacity-100">
                    <Edit2 size={16} />
                  </button>
                  <div className="bg-trust-green text-white px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-lg shadow-trust-green/20 flex items-center gap-1">
                    {currentTier === 2 ? 'Government ID Verified' : currentTier === 1 ? 'Phone Verified' : 'Basic Account'}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
               {isEditingUsername ? (
                 <div className="space-y-4 max-w-md animate-in slide-in-from-left-2 duration-200">
                    <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Username — Your unique account identity</p>
                      
                      {cooldownDays > 0 ? (
                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg space-y-1">
                          <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
                            <Clock size={12} /> Cooldown Active
                          </p>
                          <p className="text-[11px] font-bold text-amber-700 leading-tight uppercase tracking-tight">
                            You recently changed your username. You can change it again in {cooldownDays} days.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="relative">
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">@</span>
                            <input 
                              value={editUsername}
                              onChange={(e) => {
                                const val = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30);
                                setEditUsername(val);
                              }}
                              onKeyDown={(e) => e.key === 'Enter' && usernameAvailable === true && editUsername !== user?.username && handleUpdateIdentity()}
                              className="pl-4 py-1 text-sm font-black text-gray-600 uppercase tracking-widest border-b border-gray-200 focus:border-trust-green focus:outline-none w-full bg-transparent"
                              placeholder="new_username"
                            />

                            <div className="absolute right-0 top-1/2 -translate-y-1/2">
                              {isCheckingUsername ? <Loader2 size={14} className="animate-spin text-gray-300" /> : 
                               usernameAvailable === true ? <Check size={14} className="text-trust-green" /> :
                               usernameAvailable === false ? <AlertCircle size={14} className="text-trust-red" /> : null}
                            </div>
                          </div>
                          <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest leading-relaxed">
                            ⚠️ Usernames can only be changed once every 14 days.
                          </p>
                        </div>
                      )}
                    </div>

                    {usernameAvailable === false && <p className="text-[8px] font-black text-trust-red uppercase tracking-widest">Username already taken</p>}
                    
                    <div className="flex gap-3">
                       {cooldownDays === 0 && (
                         <button 
                           onClick={handleUpdateIdentity}
                           disabled={loading || usernameAvailable === false || editUsername === user?.username}
                           className="px-4 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all disabled:opacity-30"
                         >
                           {loading ? 'Saving...' : 'Update Handle'}
                         </button>
                       )}
                       <button 
                         onClick={() => { setIsEditingUsername(false); setEditUsername(user?.username || ''); }}
                         className="px-4 py-1.5 bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all"
                       >
                         {cooldownDays > 0 ? 'Close' : 'Cancel'}
                       </button>
                    </div>
                 </div>
               ) : (
                 <div className="flex items-center gap-3 group">
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">
                      @{user?.username || 'set_username'}
                    </p>
                    <button onClick={() => setIsEditingUsername(true)} className="p-1 text-gray-300 hover:text-trust-green transition-colors opacity-0 group-hover:opacity-100">
                      <Edit2 size={12} />
                    </button>
                 </div>
               )}
            </div>
            
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-left pt-2">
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
        {!isEditingName && !isEditingUsername && (
          <Link to="/legal" className="text-gray-400 hover:text-trust-green transition-colors flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest shrink-0">
            Legal Center <ExternalLink size={14} />
          </Link>
        )}
      </header>

      <div className="p-8 md:p-12 max-w-[1200px] mx-auto space-y-12">
        
        {/* 2. Full Width Section: Verified Identity Information */}
        {isGovVerified && (
          <div className="space-y-4 text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-2 text-gray-400 px-4">
              <Lock size={12} className="text-trust-green" />
              <p className="text-[9px] font-black uppercase tracking-[0.2em]">🔒 Private Information — Only visible to you</p>
            </div>
            <section className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm space-y-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-trust-green opacity-20"></div>
              
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-trust-green">
                    <ShieldCheck size={28} />
                    <h3 className="text-xl font-black tracking-tight text-gray-900 uppercase">Government Verified Identity</h3>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg space-y-1">
                      <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter text-left">Verified via</p>
                      <div className="flex items-center gap-3">
                        <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase tracking-tight", isGoogleVerified ? "text-trust-green" : "text-gray-300")}>
                          <Check size={10} /> Google
                        </div>
                        <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase tracking-tight", isPhoneVerified ? "text-trust-green" : "text-gray-300")}>
                          <Check size={10} /> Mobile
                        </div>
                        <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase tracking-tight", isGovVerified ? "text-trust-green" : "text-gray-300")}>
                          <Check size={10} /> ID Document
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {showProgressionWarning && (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-800">
                  <Info size={18} className="shrink-0 mt-0.5" />
                  <p className="text-[11px] font-bold uppercase tracking-wider leading-relaxed text-left">
                    Your ID is verified, but your mobile number is missing. Complete mobile verification to reach the highest trust level.
                  </p>
                </div>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-12 gap-y-8">
                <DetailItem label="Legal Name" value={user?.verification_details?.verified_name} />
                <DetailItem label="Date of Birth" value={user?.verification_details?.verified_dob} />
                <DetailItem label="Age" value={user?.verification_details?.verified_age} />
                <DetailItem label="Gender" value={user?.verification_details?.verified_gender === 'M' ? 'Male' : user?.verification_details?.verified_gender === 'F' ? 'Female' : user?.verification_details?.verified_gender} />
                <DetailItem label="Reference ID" value={user?.verification_details?.verified_masked_id} />
                <DetailItem label="Verification" value="Official Document" />
                <DetailItem label="Date Verified" value={user?.verification_details?.verified_at ? new Date(user.verification_details.verified_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : null} />
                <DetailItem label="Account Status" value="Fully Verified" isSuccess />
              </div>
            </section>
          </div>
        )}

        {/* 3. Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start text-left">
          
          {/* Left Column: Verification Sources */}
          <section className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Identity Verification</h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left">Secure authentication sources</p>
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
                  <button onClick={handleConnectGoogle} className="px-3 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-trust-green/10 hover:opacity-90 transition-all">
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
                  <button onClick={() => setIsAadhaarModalOpen(true)} className="px-3 py-1.5 bg-trust-green text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md shadow-trust-green/10 hover:opacity-90 transition-all">
                    Verify ID
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Right Column: Trust Levels */}
          <section className="space-y-8">
             <div className="space-y-1">
                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight text-left">Account Trust Level</h2>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left">Unlock more marketplace features</p>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { level: 0, label: 'Basic', title: 'Google', status: isGoogleVerified ? 'COMPLETE' : 'PENDING' },
                  { level: 1, label: 'Verified', title: 'Mobile', status: isPhoneVerified ? 'COMPLETE' : (isGoogleVerified ? 'AVAILABLE' : 'LOCKED') },
                  { level: 2, label: 'Trusted', title: 'ID Badge', status: isFullyTier2 ? 'COMPLETE' : (isPhoneVerified ? 'AVAILABLE' : 'LOCKED') }
                ].map((tier, idx) => {
                  const isCurrent = currentTier === tier.level;
                  const isComplete = tier.status === 'COMPLETE';
                  return (
                    <div key={idx} className={cn(
                      "p-5 rounded-xl border flex flex-col items-center text-center gap-3 transition-all relative overflow-hidden",
                      isComplete 
                        ? "bg-trust-green border-trust-green/20 text-white shadow-lg shadow-trust-green/10" 
                        : isCurrent
                          ? "bg-white border-trust-green border-2 shadow-xl shadow-trust-green/5"
                          : "bg-white border-gray-100 opacity-60 grayscale-[0.5]"
                    )}>
                      {isCurrent && (
                        <div className="absolute top-0 right-0 bg-trust-green text-white text-[7px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-tighter">
                          Current
                        </div>
                      )}
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shadow-md",
                        isComplete ? "bg-white text-trust-green" : "bg-gray-100 text-gray-400"
                      )}>
                        {isComplete ? <Check size={18} strokeWidth={4} /> : tier.level}
                      </div>
                      <div className="space-y-0.5">
                        <p className={cn("text-[10px] font-black uppercase tracking-widest", isComplete ? "text-white/70" : "text-gray-400")}>{tier.label}</p>
                        <p className="text-sm font-black uppercase tracking-tight leading-none">{tier.title}</p>
                      </div>
                      {isComplete ? (
                        <div className="mt-2 bg-white/20 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">Completed</div>
                      ) : tier.status === 'AVAILABLE' ? (
                        <div className="mt-2 bg-amber-500 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter shadow-sm shadow-amber-200/50">Start Now</div>
                      ) : (
                        <div className="mt-2 text-[8px] font-black uppercase tracking-tighter opacity-40 italic">Locked</div>
                      )}
                    </div>
                  );
                })}
             </div>

             {/* Upgrade To Tier 1 Form */}
             {!isPhoneVerified && (
               <div className="p-6 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-4 shadow-sm">
                 <div className="flex items-center gap-3 text-amber-600 justify-start text-left">
                    <Phone size={20} />
                    <h3 className="text-xs font-black uppercase tracking-widest leading-none">Upgrade to Tier 1</h3>
                 </div>
                 <p className="text-[11px] text-amber-700/80 font-bold leading-relaxed text-left">
                   Unlock **Hosting Capabilities** by linking your mobile number.
                 </p>
                 <form onSubmit={handleVerifyPhone} className="flex gap-2">
                    <div className="relative flex items-center flex-1 group">
                      <div className="absolute left-3 text-[10px] font-black text-amber-600/40 group-focus-within:text-amber-600 transition-colors border-r border-amber-100 pr-2 h-4 flex items-center select-none">
                        +91
                      </div>
                      <input 
                        type="tel" 
                        inputMode="numeric"
                        placeholder="00000 00000"
                        required
                        value={phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(val);
                        }}
                        className="w-full pl-11 pr-3 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:border-amber-500 transition-all font-bold text-xs bg-white text-left tracking-widest"
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={loading || phone.length !== 10}
                      className="px-5 bg-amber-600 text-white py-2.5 rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-amber-200/50 transition-all active:scale-[0.95] disabled:opacity-50"
                    >
                      {loading ? '...' : 'Verify'}
                    </button>
                 </form>
                 {error && <p className="text-[10px] font-black text-trust-red uppercase text-center">{error}</p>}
               </div>
             )}
          </section>
        </div>

        {/* 4. Full Width Security Section */}
        <section className="bg-blue-50/50 border border-blue-100 rounded-2xl p-8 space-y-4 shadow-sm text-left">
          <div className="flex items-center gap-3 text-blue-700">
            <Lock size={20} className="shrink-0" />
            <h3 className="text-sm font-black uppercase tracking-widest leading-none">Private & Secure Information</h3>
          </div>
          <p className="text-xs text-blue-800/70 font-bold leading-relaxed max-w-3xl text-left">
            This information is only visible to you. It is never shown on public profiles or shared with other participants. 
            Marketplace members can only see your completed trust badges and calculated reliability scores. 
            All government-issued identifiers are discarded immediately after processing.
          </p>
        </section>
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
