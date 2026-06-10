import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function VerifyOTP() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 w-full max-w-md">
        <h1 className="text-2xl font-bold text-trust-green mb-2">Verify OTP</h1>
        <p className="text-trust-blue mb-8">We sent a 6-digit code to {phone}.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Verification Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-center text-2xl tracking-[1em] focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
              required
            />
          </div>

          {error && <p className="text-trust-red text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-trust-green text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>
        
        <button 
          onClick={() => navigate('/auth/login')}
          className="w-full mt-4 text-sm text-trust-blue hover:text-trust-green transition-colors"
        >
          Change phone number
        </button>
      </div>
    </div>
  );
}
