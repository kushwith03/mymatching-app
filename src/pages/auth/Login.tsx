import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setUser = useAuthStore((state: any) => state.setUser);

  const AVAILABLE_INTERESTS = ['Football', 'Tennis', 'Badminton', 'Running', 'Gym', 'Yoga', 'Reading', 'Gaming', 'Music', 'Photography'];

  const toggleInterest = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setError(oauthError);
    }
  }, [searchParams]);

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return 'Password must be at least 8 characters long';
    if (!/[A-Z]/.test(pass)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(pass)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(pass)) return 'Password must contain at least one number';
    if (!/[\W_]/.test(pass)) return 'Password must contain at least one special character';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      const passError = validatePassword(password);
      if (passError) {
        setError(passError);
        return;
      }
    }
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        const { data } = await api.post('/auth/register', { 
          email, 
          password,
          displayName,
          username,
          interests
        });
        setUser(data.user);
        navigate('/');
      } else {
        const { data } = await api.post('/auth/login/email', { email, password });
        setUser(data.user);
        navigate('/');
      }
    } catch (err: any) {
      const errorData = err.response?.data?.error;
      const errorMessage = typeof errorData === 'string' 
        ? errorData 
        : errorData?.message || 'Authentication failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/v1' : 'http://localhost:4000/v1');
    window.location.href = `${apiUrl}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className={`bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full ${isRegister ? 'max-w-lg' : 'max-w-md'} transition-all duration-500 space-y-10`}>
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">MyMatching</h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60">
            {isRegister ? 'Create an Account' : 'Welcome Back'}
          </p>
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
            <span className="relative px-4 bg-white text-[10px] font-black text-gray-300 uppercase tracking-widest">or email</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {isRegister && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Rahul"
                      className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="rahul_99"
                      className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
                      required
                      pattern="^[a-zA-Z0-9_]+$"
                      title="Only letters, numbers, and underscores allowed"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left">
                    Password
                  </label>
                  {!isRegister && (
                    <Link to="/forgot-password" className="text-[10px] font-bold text-trust-green hover:underline">
                      Forgot Password?
                    </Link>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
                  required
                  minLength={8}
                />
                {isRegister && (
                  <p className="text-[9px] text-gray-400 px-1 font-bold mt-1">
                    Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.
                  </p>
                )}
              </div>

              {isRegister && (
                <div className="space-y-3 pt-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
                    Interests (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_INTERESTS.map(interest => {
                      const isSelected = interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleInterest(interest)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                            isSelected 
                              ? 'bg-trust-green text-white shadow-md shadow-trust-green/20' 
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (isRegister && !agreed) || !email || !password || (isRegister && (!displayName || !username))}
              className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Authenticating...' : (isRegister ? 'Sign Up' : 'Log In')}
            </button>
            
            <div className="text-center pt-2">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mr-2">
                {isRegister ? 'Already have an account?' : 'Need an account?'}
              </span>
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-[11px] font-black text-trust-blue hover:text-trust-green underline decoration-2 underline-offset-4 uppercase tracking-widest transition-colors"
              >
                {isRegister ? 'Log In Here' : 'Sign Up Here'}
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-3 pt-4 border-t border-gray-100">
          {isRegister && (
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-trust-green focus:ring-trust-green transition-all cursor-pointer shrink-0"
              />
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed select-none group-hover:text-gray-700 transition-colors">
                I agree to the{' '}
                <Link to="/legal/terms_of_service" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Terms of Service</Link>,{' '}
                <Link to="/legal/privacy_policy" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Privacy Policy</Link>, and{' '}
                <Link to="/legal/community_guidelines" className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green">Community Guidelines</Link>.
              </span>
            </label>
          )}
          <div className={isRegister ? "pl-7" : "flex justify-center"}>
            <Link to="/legal/safety_guidelines" className="text-[10px] font-bold text-gray-400 hover:text-trust-green uppercase tracking-widest transition-colors flex items-center gap-1 w-max">
              Safety Guidelines
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

