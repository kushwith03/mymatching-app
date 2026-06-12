import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function VerifyOTP() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  
  const phone = searchParams.get('phone') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
              6-Digit Access Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="w-full px-5 py-4 rounded-lg border border-gray-200 text-center text-4xl font-black tracking-[0.5em] focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all"
              required
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight text-center">
              {error}
            </div>
          )}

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
