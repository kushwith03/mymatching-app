import { useState } from "react";
import { Link } from "react-router-dom";
import { useForgotPassword } from "@/features/auth/hooks/usePasswordReset";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const mutation = useForgotPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full max-w-md transition-all duration-500 space-y-8">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt="MyMatching Logo"
              className="w-8 h-8 drop-shadow-sm"
            />
            <h1 className="text-3xl font-black text-trust-green uppercase tracking-tighter">
              MyMatching
            </h1>
          </div>
          <p className="text-xs font-bold text-trust-blue uppercase tracking-widest opacity-60">
            Reset Password
          </p>
        </div>

        {mutation.isSuccess ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-trust-green text-sm font-bold">
              If an account exists for that email, we have sent a password reset
              link. Please check your inbox.
            </div>
            <Link
              to="/auth/login"
              className="block text-xs font-bold text-gray-500 hover:text-trust-green transition-colors"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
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

            {mutation.isError && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
                {(
                  mutation.error as import("axios").AxiosError<{
                    error: string;
                  }>
                ).response?.data?.error ||
                  "An error occurred. Please try again."}
              </div>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full bg-trust-green text-white py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-trust-green-dark transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-trust-green/20"
            >
              {mutation.isPending ? "Sending..." : "Send Reset Link"}
            </button>

            <div className="text-center">
              <Link
                to="/auth/login"
                className="text-xs font-bold text-gray-400 hover:text-trust-green transition-colors"
              >
                Back to Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
