import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { ShieldCheck, CheckCircle2, AlertCircle, Loader2, Lock, Star, ChevronLeft } from 'lucide-react';

export default function VerificationFlow() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<'intro' | 'input_phone' | 'verify_otp' | 'success'>('intro');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isSubmitting = useRef(false);

  useEffect(() => {
    const isChanging = new URLSearchParams(window.location.search).get('action') === 'change';
    // If already verified and not explicitly requesting a change, skip to success
    if (user?.phone_number && step === 'intro' && !isChanging) {
      setStep('success');
    }
  }, [user, step]);

  useEffect(() => {
    if (step === 'verify_otp' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/request-otp', { phone });
      setStep('verify_otp');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code: string) => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, code });
      setUser(data.user);
      setStep('success');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid verification code');
      isSubmitting.current = false;
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    if (!digit && value !== '') return;

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.join('').length === 6 && !isSubmitting.current) {
      handleVerifyOtp(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col">
      <header className="px-6 py-4 bg-surface border-b border-surface-dim flex items-center shadow-sm">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors text-xs font-bold uppercase tracking-widest"
        >
          <ChevronLeft size={16} />
          Back
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="bg-surface w-full max-w-xl rounded-2xl border border-surface-dim shadow-elevation-2 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="h-2 bg-primary w-full" />
          
          <div className="p-8 lg:p-12 space-y-8">
            {step === 'intro' && (
              <div className="space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-reliability-green/10 rounded-full flex items-center justify-center text-reliability-green mb-2">
                    <ShieldCheck size={32} />
                  </div>
                  <h1 className="text-2xl lg:text-3xl font-black text-text-primary uppercase tracking-tight">
                    Verify Your Identity
                  </h1>
                  <p className="text-sm font-medium text-text-secondary leading-relaxed max-w-sm">
                    MyMatching is a Trust-Verified marketplace. To ensure safety and accountability for everyone, all members must verify their phone number.
                  </p>
                </div>

                <div className="bg-canvas border border-surface-dim rounded-xl p-6 space-y-4">
                  <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">What this unlocks</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <div className="mt-0.5 text-primary"><Lock size={16} /></div>
                      <div>
                        <p className="text-sm font-bold text-text-primary">Join Activities</p>
                        <p className="text-xs text-text-secondary">Unlock the ability to request to join real-world meetups.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="mt-0.5 text-primary"><Star size={16} /></div>
                      <div>
                        <p className="text-sm font-bold text-text-primary">Build Your Trust Score</p>
                        <p className="text-xs text-text-secondary">Start earning reliability points for attending activities on time.</p>
                      </div>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => setStep('input_phone')}
                  className="w-full py-4 bg-primary text-white rounded-xl font-bold uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-primary-hover active:scale-95"
                >
                  Start Verification
                </button>
              </div>
            )}

            {step === 'input_phone' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-2">
                  <h2 className="text-xl font-black text-text-primary uppercase tracking-tight">Enter Phone Number</h2>
                  <p className="text-sm text-text-secondary">We will send a 6-digit verification code via SMS.</p>
                </div>

                <form onSubmit={handleRequestOtp} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">Mobile Number</label>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 text-text-primary font-bold">+91</span>
                      <input 
                        type="tel" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="w-full pl-14 pr-4 py-4 bg-canvas border-2 border-surface-dim rounded-xl font-bold focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold uppercase tracking-tight border border-red-100">
                      <AlertCircle size={14} />
                      {error}
                    </div>
                  )}

                  <button 
                    type="submit"
                    disabled={loading || phone.length < 10}
                    className="w-full py-4 bg-primary text-white rounded-xl font-bold uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-primary-hover disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? <><Loader2 className="animate-spin" size={16} /> Sending...</> : 'Send Code'}
                  </button>
                </form>
              </div>
            )}

            {step === 'verify_otp' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-2 text-center">
                  <h2 className="text-xl font-black text-text-primary uppercase tracking-tight">Enter Code</h2>
                  <p className="text-sm text-text-secondary">Sent to +91 {phone}</p>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between gap-2">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { inputRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        value={digit}
                        disabled={loading}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className="w-12 h-14 sm:h-16 border-2 border-surface-dim rounded-xl text-center text-xl font-black focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all disabled:opacity-50"
                        maxLength={1}
                      />
                    ))}
                  </div>

                  {error && (
                    <div className="flex items-center justify-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold uppercase tracking-tight border border-red-100">
                      <AlertCircle size={14} />
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col items-center gap-4">
                    {loading && (
                      <div className="flex items-center gap-2 text-primary text-sm font-bold uppercase tracking-widest">
                        <Loader2 className="animate-spin" size={16} /> Verifying
                      </div>
                    )}
                    <button 
                      onClick={() => setStep('input_phone')}
                      disabled={loading}
                      className="text-[10px] font-black text-text-secondary hover:text-primary transition-colors uppercase tracking-[0.2em]"
                    >
                      Change Number
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="space-y-8 text-center animate-in zoom-in-95 duration-500">
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-sm border border-emerald-100">
                  <CheckCircle2 size={40} />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-text-primary uppercase tracking-tight">Identity Verified</h2>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    You've successfully reached Identity Tier 1. The marketplace is now unlocked.
                  </p>
                </div>

                <button 
                  onClick={() => navigate('/')}
                  className="w-full py-4 bg-primary text-white rounded-xl font-bold uppercase tracking-widest shadow-elevation-1 transition-all hover:bg-primary-hover active:scale-95"
                >
                  Return to Marketplace
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
