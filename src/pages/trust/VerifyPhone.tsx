import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Loader2 } from 'lucide-react';

export default function VerifyPhone() {
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isSubmitting = useRef(false);

  useEffect(() => {
    if (step === 'OTP' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/request-otp', { phone });
      setStep('OTP');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmit = async (code: string) => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/link-phone', { phone, code });
      setUser(data.user);
      navigate('/trust'); // Go back to Trust Dashboard
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid access code');
      isSubmitting.current = false;
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    if (!digit && value !== '') return;

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.join('').length === 6) {
      handleAutoSubmit(newOtp.join(''));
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
    
    const nextIndex = pastedData.length < 6 ? pastedData.length : 5;
    inputRefs.current[nextIndex]?.focus();

    if (newOtp.join('').length === 6) {
      handleAutoSubmit(newOtp.join(''));
    }
  };

  const handleSubmitOTP = (e: React.FormEvent) => {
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
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">
            {step === 'PHONE' ? 'Link Phone' : 'Enter Code'}
          </h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60 leading-relaxed text-center">
            {step === 'PHONE' 
              ? 'Required to host activities' 
              : `Verification sent to +91 ${phone}`
            }
          </p>
        </div>
        
        {step === 'PHONE' ? (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
                India Mobile Number
              </label>
              <div className="relative flex items-center group">
                <div className="absolute left-4 text-lg font-black text-trust-green/40 group-focus-within:text-trust-green transition-colors border-r border-gray-100 pr-3 h-6 flex items-center select-none">
                  +91
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setPhone(val);
                  }}
                  placeholder="00000 00000"
                  className="w-full pl-16 pr-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-lg tracking-widest"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || phone.length !== 10}
              className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Sending...' : 'Get Access Code'}
            </button>
            <button 
              type="button"
              onClick={() => navigate(-1)}
              className="w-full mt-4 text-[10px] font-black text-gray-400 hover:text-gray-700 transition-colors uppercase tracking-[0.2em]"
            >
              Cancel
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitOTP} className="space-y-10">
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
                  'Verify Phone'
                )}
              </button>

              <button 
                type="button"
                onClick={() => setStep('PHONE')}
                className="w-full text-[10px] font-black text-trust-blue hover:text-trust-green transition-colors uppercase tracking-[0.2em]"
              >
                Change phone number
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
