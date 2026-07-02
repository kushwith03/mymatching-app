import { useAuthForm } from "@/features/auth/hooks/useAuthForm";
import AuthFormFields from "./components/AuthFormFields";
import AuthTermsCheckbox from "./components/AuthTermsCheckbox";

export default function Login() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    displayName,
    setDisplayName,
    username,
    setUsername,
    interests,
    toggleInterest,
    isRegister,
    setIsRegister,
    loading,
    error,
    setError,
    agreed,
    setAgreed,
    termsRef,
    AVAILABLE_INTERESTS,
    handleSubmit,
    handleGoogleLogin,
  } = useAuthForm();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div
        className={`bg-white p-10 rounded-lg shadow-2xl shadow-black/[0.03] border border-gray-100 w-full ${isRegister ? "max-w-lg" : "max-w-md"} transition-all duration-500 space-y-10`}
      >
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
            {isRegister ? "Create an Account" : "Welcome Back"}
          </p>
        </div>

        <div className="space-y-6">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 py-4 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-gray-50 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.49h4.84c-.21 1.12-.84 2.07-1.79 2.7l2.86 2.22c1.67-1.54 2.63-3.81 2.63-6.57z"
                fill="#4285F4"
              />
              <path
                d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.86-2.22c-.8.54-1.81.85-3.1.85-2.34 0-4.33-1.57-5.03-3.68L1.04 13.1C2.52 16.01 5.52 18 9 18z"
                fill="#34A853"
              />
              <path
                d="M3.97 10.77c-.18-.54-.28-1.11-.28-1.77s.1-1.23.28-1.77L1.04 4.96C.38 6.27 0 7.74 0 9.27s.38 3 1.04 4.31l2.93-2.81z"
                fill="#FBBC05"
              />
              <path
                d="M9 3.57c1.32 0 2.51.45 3.44 1.36l2.58-2.58C13.47.89 11.43 0 9 0 5.52 0 2.52 1.99 1.04 4.96L3.97 7.23C4.67 5.12 6.66 3.57 9 3.57z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <span className="relative px-4 bg-white text-[10px] font-black text-gray-300 uppercase tracking-widest">
              or email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AuthFormFields
              isRegister={isRegister}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              displayName={displayName}
              setDisplayName={setDisplayName}
              username={username}
              setUsername={setUsername}
              interests={interests}
              toggleInterest={toggleInterest}
              error={error}
              setError={setError}
              AVAILABLE_INTERESTS={AVAILABLE_INTERESTS}
            />

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-trust-red text-xs font-bold uppercase tracking-tight">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                !email ||
                !password ||
                (isRegister && (!displayName || !username))
              }
              className="w-full bg-trust-green text-white py-5 rounded-lg font-black uppercase tracking-widest shadow-xl shadow-trust-green/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading
                ? "Authenticating..."
                : isRegister
                  ? "Sign Up"
                  : "Log In"}
            </button>

            <div className="text-center pt-2">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mr-2">
                {isRegister ? "Already have an account?" : "Need an account?"}
              </span>
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-[11px] font-black text-trust-blue hover:text-trust-green underline decoration-2 underline-offset-4 uppercase tracking-widest transition-colors"
              >
                {isRegister ? "Log In Here" : "Sign Up Here"}
              </button>
            </div>
          </form>
        </div>

        <AuthTermsCheckbox
          agreed={agreed}
          setAgreed={setAgreed}
          termsRef={termsRef}
        />
      </div>
    </div>
  );
}
