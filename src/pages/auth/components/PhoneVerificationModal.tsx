import React, { useState, useRef, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Loader2, Phone } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { auth } from '@/lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';

declare global {
  interface Window {
    recaptchaVerifier: any;
    grecaptcha: any;
  }
}

interface PhoneVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPhone?: string;
}

export default function PhoneVerificationModal({ isOpen, onClose, initialPhone = '' }: PhoneVerificationModalProps) {
  const [step, setStep] = useState(1); // 1 = Phone Input, 2 = OTP Input, 3 = Success
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isSubmitting = useRef(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setPhone(initialPhone);
      setOtp(['', '', '', '', '', '']);
      setError('');
      setLoading(false);
      isSubmitting.current = false;
      setConfirmationResult(null);
    }
  }, [isOpen, initialPhone]);

  // Handle reCAPTCHA lifecycle properly
  useEffect(() => {
    let recaptchaVerifier: RecaptchaVerifier | null = null;
    
    if (isOpen && step === 1) {
      // Clear any existing window instance to prevent "reCAPTCHA client element has been removed" error
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (e) {}
        window.recaptchaVerifier = null;
      }
      
      // Delay initialization slightly to ensure DOM is fully painted
      const timer = setTimeout(() => {
        try {
          recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            size: 'invisible',
          });
          window.recaptchaVerifier = recaptchaVerifier;
        } catch (err) {
          console.error("Failed to initialize RecaptchaVerifier:", err);
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
    
    // Cleanup on unmount or when modal closes
    return () => {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (e) {}
        window.recaptchaVerifier = null;
      }
    };
  }, [isOpen, step]);

  useEffect(() => {
    if (step === 2 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  if (!isOpen) return null;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const phoneNumberStr = `+91${phone}`;
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumberStr, appVerifier);
      setConfirmationResult(result);
      setStep(2);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to send verification code. Please try again.');
      
      // Reset reCAPTCHA on error so user can try again
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.render().then((widgetId: any) => {
          if (window.grecaptcha) {
            window.grecaptcha.reset(widgetId);
          }
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code: string) => {
    if (isSubmitting.current || !confirmationResult) return;
    isSubmitting.current = true;
    setLoading(true);
    setError('');
    
    try {
      const result = await confirmationResult.confirm(code);
      const idToken = await result.user.getIdToken();
      
      const { data } = await api.post('/auth/firebase-login', { idToken });
      setUser(data.user);
      queryClient.invalidateQueries({ queryKey: ['trust-profile'] });
      
      setStep(3);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Invalid verification code');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-amber-50/50">
          <div className="flex items-center gap-2 text-amber-600">
            <Phone size={18} />
            <h2 className="text-sm font-black uppercase tracking-widest">Tier 1: Mobile Verification</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2 mb-6">
                <h3 className="text-xl font-black text-foreground tracking-tight">Enter Phone Number</h3>
                <p className="text-xs text-gray-500 font-medium leading-relaxed max-w-sm mx-auto">
                  We will send a 6-digit verification code via SMS to verify your mobile identity.
                </p>
              </div>

              <form onSubmit={handleRequestOtp} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Mobile Number</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-foreground font-bold">+91</span>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="00000 00000"
                      className="w-full pl-14 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl font-bold focus:border-amber-400 focus:ring-4 focus:ring-amber-50 outline-none transition-all"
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
                  className="w-full py-4 bg-amber-500 text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-amber-200 transition-all hover:bg-amber-600 disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  {loading ? <><Loader2 className="animate-spin" size={16} /> Sending...</> : 'Send Code'}
                </button>
              </form>
              
              {/* Invisible Recaptcha */}
              <div id="recaptcha-container"></div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="text-center space-y-2 mb-6">
                <h3 className="text-xl font-black text-foreground tracking-tight">Enter Code</h3>
                <p className="text-xs text-gray-500 font-medium">Sent to +91 {phone}</p>
              </div>

              <div className="space-y-6">
                <div className="flex justify-center gap-2">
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
                      className="w-10 h-14 border-2 border-gray-100 bg-gray-50 rounded-xl text-center text-lg font-black focus:border-amber-400 focus:ring-4 focus:ring-amber-50 outline-none transition-all disabled:opacity-50"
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
                    <div className="flex items-center gap-2 text-amber-500 text-[10px] font-black uppercase tracking-widest">
                      <Loader2 className="animate-spin" size={14} /> Verifying
                    </div>
                  )}
                  <button 
                    onClick={() => {
                      setStep(1);
                      setOtp(['', '', '', '', '', '']);
                      setError('');
                    }}
                    disabled={loading}
                    className="text-[10px] font-black text-gray-400 hover:text-amber-500 transition-colors uppercase tracking-[0.2em] underline decoration-gray-200 underline-offset-4"
                  >
                    Change Number
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-6 py-4 animate-in zoom-in-95 duration-300">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} className="text-green-500" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-foreground tracking-tight">Identity Verified</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-[250px] mx-auto">
                  You've successfully reached Identity Tier 1. The marketplace is now unlocked.
                </p>
              </div>

              <button 
                onClick={onClose}
                className="w-full mt-4 bg-gray-900 text-white py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-gray-800 active:scale-[0.98]"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
