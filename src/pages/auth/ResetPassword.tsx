import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing password reset token.');
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setSuccess(true);
      setTimeout(() => {
        navigate('/auth/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password. The link might be expired.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md text-center space-y-6">
          <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-trust-green text-sm font-bold">
            Password has been reset successfully!
          </div>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
            Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md transition-all duration-500 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">MyMatching</h1>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60">
            Create New Password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
              New Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
              required
              minLength={8}
            />
            <p className="text-[9px] text-gray-400 px-1 font-bold">
              Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest text-left px-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
              required
              minLength={8}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full bg-trust-green text-white py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-trust-green-dark transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-trust-green/20"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
