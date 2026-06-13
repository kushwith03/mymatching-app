import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function VerifyOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phone = searchParams.get('phone') || '';

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter the full 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, code });
      setUser(data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid access code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">Enter Code</h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60">Verification sent to {phone}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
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
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-16 border-2 border-gray-100 rounded-xl text-center text-2xl font-black focus:border-trust-green focus:ring-4 focus:ring-trust-green/5 outline-none transition-all"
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

          <div className="space-y-3 pt-4 border-t border-gray-100">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-trust-green focus:ring-trust-green transition-all cursor-pointer shrink-0"
              />
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed select-none group-hover:text-gray-700 transition-colors text-left">
                I agree to the{' '}
                <Link to="/legal/terms_of_service" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Terms of Service</Link>,{' '}
                <Link to="/legal/privacy_policy" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Privacy Policy</Link>, and{' '}
                <Link to="/legal/community_guidelines" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Community Guidelines</Link>.
              </span>
            </label>
            <div className="pl-7 text-left">
              <Link to="/legal/safety_guidelines" className="text-[10px] font-bold text-gray-400 hover:text-trust-green uppercase tracking-widest transition-colors flex items-center gap-1 w-max">
                Safety Guidelines
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !agreed}
            className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? 'Verifying...' : 'Unlock Marketplace'}
          </button>
        </form>
        
        <button 
          onClick={() => navigate('/auth/login')}
          className="w-full text-[10px] font-black text-trust-blue hover:text-trust-green transition-colors uppercase tracking-widest"
        >
          Change phone number
        </button>
      </div>
    </div>
  );
}
