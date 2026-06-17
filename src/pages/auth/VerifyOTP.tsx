import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Loader2 } from 'lucide-react';

export default function VerifyOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isSubmitting = useRef(false);
  const phone = searchParams.get('phone') || '';

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleAutoSubmit = useCallback(async (code: string) => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, code });
      setUser(data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid access code');
      isSubmitting.current = false;
    } finally {
      setLoading(false);
    }
  }, [phone, navigate, setUser]);

  // Auto-submit when OTP is complete
  useEffect(() => {
    const code = otp.join('');
    if (code.length === 6 && !loading) {
      handleAutoSubmit(code);
    }
  }, [otp, handleAutoSubmit, loading]);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    const digit = value.replace(/\D/g, '').slice(-1);
    if (!digit && value !== '') return;

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-focus next
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    
    pastedData.split('').forEach((char, idx) => {
      if (idx < 6) newOtp[idx] = char;
    });
    
    setOtp(newOtp);
    
    // Focus last filled or next empty
    const nextIndex = pastedData.length < 6 ? pastedData.length : 5;
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length === 6) {
      handleAutoSubmit(code);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">Enter Code</h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60 leading-relaxed text-center">
            Verification sent to <span className="text-foreground">+91 {phone}</span>
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
              6-Digit Access Code
            </label>
            
            <div className="flex justify-between gap-2" onPaste={handlePaste}>
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { inputRefs.current[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  value={digit}
                  disabled={loading}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-16 border-2 border-gray-100 rounded-xl text-center text-2xl font-black focus:border-trust-green focus:ring-4 focus:ring-trust-green/5 outline-none transition-all disabled:bg-gray-50 disabled:opacity-50"
                  maxLength={1}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight text-center">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Verifying...
                </>
              ) : (
                'Unlock Marketplace'
              )}
            </button>

            <button 
              type="button"
              onClick={() => navigate('/auth/login')}
              className="w-full text-[10px] font-black text-trust-blue hover:text-trust-green transition-colors uppercase tracking-[0.2em]"
            >
              Change phone number
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
