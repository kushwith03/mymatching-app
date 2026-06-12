import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setError(oauthError);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/request-otp', { phone });
      navigate(`/auth/verify?phone=${encodeURIComponent(phone)}`);
    } catch (err: any) {
      const errorData = err.response?.data?.error;
      const errorMessage = typeof errorData === 'string' 
        ? errorData 
        : errorData?.message || 'Failed to request OTP';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || '/v1';
    window.location.href = `${apiUrl}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">MyMatching</h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60">Identity Verification</p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-5 space-y-5 border border-gray-100">
          <p className="text-[10px] font-black text-foreground uppercase tracking-widest text-center">Before You Continue</p>
          
          <div className="space-y-4">
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">Required Documents</p>
              <ul className="space-y-2">
                <li>
                  <a href="/legal/terms_of_service" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-trust-green hover:text-trust-green/80 underline decoration-trust-green/30 hover:decoration-trust-green transition-all flex items-center gap-1 w-max focus:outline-none focus:ring-2 focus:ring-trust-green/50 rounded-sm">
                    Terms of Service
                    <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                  </a>
                </li>
                <li>
                  <a href="/legal/privacy_policy" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-trust-green hover:text-trust-green/80 underline decoration-trust-green/30 hover:decoration-trust-green transition-all flex items-center gap-1 w-max focus:outline-none focus:ring-2 focus:ring-trust-green/50 rounded-sm">
                    Privacy Policy
                    <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                  </a>
                </li>
                <li>
                  <a href="/legal/community_guidelines" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-trust-green hover:text-trust-green/80 underline decoration-trust-green/30 hover:decoration-trust-green transition-all flex items-center gap-1 w-max focus:outline-none focus:ring-2 focus:ring-trust-green/50 rounded-sm">
                    Community Guidelines
                    <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">Recommended</p>
              <ul className="space-y-2">
                <li>
                  <a href="/legal/safety_guidelines" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-trust-green hover:text-trust-green/80 underline decoration-trust-green/30 hover:decoration-trust-green transition-all flex items-center gap-1 w-max focus:outline-none focus:ring-2 focus:ring-trust-green/50 rounded-sm">
                    Safety Guidelines
                    <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-200">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-trust-green focus:ring-trust-green transition-all cursor-pointer shrink-0"
              />
              <span className="text-[10px] text-foreground font-bold uppercase tracking-widest leading-relaxed select-none group-hover:text-trust-green transition-colors">
                I agree to the Terms of Service, Privacy Policy, and Community Guidelines.
              </span>
            </label>
          </div>
        </div>
        
        <div className="space-y-6">
          <button
            onClick={handleGoogleLogin}
            disabled={!agreed}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-gray-50 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.49h4.84c-.21 1.12-.84 2.07-1.79 2.7l2.86 2.22c1.67-1.54 2.63-3.81 2.63-6.57z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.86-2.22c-.8.54-1.81.85-3.1.85-2.34 0-4.33-1.57-5.03-3.68L1.04 13.1C2.52 16.01 5.52 18 9 18z" fill="#34A853"/>
              <path d="M3.97 10.77c-.18-.54-.28-1.11-.28-1.77s.1-1.23.28-1.77L1.04 4.96C.38 6.27 0 7.74 0 9.27s.38 3 1.04 4.31l2.93-2.81z" fill="#FBBC05"/>
              <path d="M9 3.57c1.32 0 2.51.45 3.44 1.36l2.58-2.58C13.47.89 11.43 0 9 0 5.52 0 2.52 1.99 1.04 4.96L3.97 7.23C4.67 5.12 6.66 3.57 9 3.57z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <span className="relative px-4 bg-white text-[10px] font-black text-gray-300 uppercase tracking-widest">or phone number</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 00000 00000"
                className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-lg"
                required
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !agreed}
              className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Authenticating...' : 'Get Access Code'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
