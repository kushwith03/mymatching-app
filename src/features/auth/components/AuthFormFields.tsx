import { Link } from "react-router-dom";

interface AuthFormFieldsProps {
  isRegister: boolean;
  email: string;
  setEmail: (e: string) => void;
  password: string;
  setPassword: (p: string) => void;
  displayName: string;
  setDisplayName: (d: string) => void;
  username: string;
  setUsername: (u: string) => void;
  interests: string[];
  toggleInterest: (i: string) => void;
  error: string;
  setError: (e: string) => void;
  AVAILABLE_INTERESTS: string[];
}

export default function AuthFormFields({
  isRegister,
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
  error,
  setError,
  AVAILABLE_INTERESTS,
}: AuthFormFieldsProps) {
  return (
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
            <Link
              to="/forgot-password"
              className="text-[10px] font-bold text-trust-green hover:underline"
            >
              Forgot Password?
            </Link>
          )}
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError("");
          }}
          placeholder="••••••••"
          className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold text-sm tracking-wide"
          required
        />
        {isRegister && (
          <p className="text-xs text-gray-400 px-1 font-bold mt-1">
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
            {AVAILABLE_INTERESTS.map((interest) => {
              const isSelected = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-[#064E3B] text-white shadow-md"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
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
  );
}
