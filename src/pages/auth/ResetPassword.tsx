import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setLocalError('Invalid or missing password reset token.');
    }
  }, [token]);

  const mutation = useMutation({
    mutationFn: async (newPassword: string) => {
      const { data } = await api.post('/auth/reset-password', { token, newPassword });
      return data;
    },
    onSuccess: () => {
      setTimeout(() => {
        navigate('/auth/login');
      }, 3000);
    },
  });

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return 'Password must be at least 8 characters long';
    if (!/[A-Z]/.test(pass)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(pass)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(pass)) return 'Password must contain at least one number';
    if (!/[\W_]/.test(pass)) return 'Password must contain at least one special character';
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (password !== confirmPassword) {
      return setLocalError('Passwords do not match');
    }

    const validationError = validatePassword(password);
    if (validationError) {
      return setLocalError(validationError);
    }

    mutation.mutate(password);
  };

  if (mutation.isSuccess) {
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

  const displayError = localError || (mutation.isError ? ((mutation.error as any).response?.data?.error || 'Failed to reset password. The link might be expired.') : '');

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
              onChange={(e) => {
                setPassword(e.target.value);
                setLocalError('');
              }}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
              required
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
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setLocalError('');
              }}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
              required
            />
          </div>

          {displayError && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={mutation.isPending || !token}
            className="w-full bg-trust-green text-white py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-trust-green-dark transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-trust-green/20"
          >
            {mutation.isPending ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
