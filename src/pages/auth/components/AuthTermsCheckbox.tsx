import { Link } from "react-router-dom";

interface AuthTermsCheckboxProps {
  agreed: boolean;
  setAgreed: (agreed: boolean) => void;
  termsRef: React.RefObject<HTMLDivElement | null>;
}

export default function AuthTermsCheckbox({
  agreed,
  setAgreed,
  termsRef,
}: AuthTermsCheckboxProps) {
  return (
    <div className="space-y-3 pt-4 border-t border-gray-100" ref={termsRef}>
      <label className="flex items-start gap-3 cursor-pointer group">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-trust-green focus:ring-trust-green transition-all cursor-pointer shrink-0"
        />
        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed select-none group-hover:text-gray-700 transition-colors">
          I agree to the{" "}
          <Link
            to="/legal/terms_of_service"
            className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green"
          >
            Terms of Service
          </Link>
          ,{" "}
          <Link
            to="/legal/privacy_policy"
            className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green"
          >
            Privacy Policy
          </Link>
          , and{" "}
          <Link
            to="/legal/community_guidelines"
            className="text-trust-green hover:underline decoration-trust-green/30 hover:decoration-trust-green"
          >
            Community Guidelines
          </Link>
          .
        </span>
      </label>
      <div className="pl-7">
        <Link
          to="/legal/safety_guidelines"
          className="text-[10px] font-bold text-gray-400 hover:text-trust-green uppercase tracking-widest transition-colors flex items-center gap-1 w-max"
        >
          Safety Guidelines
        </Link>
      </div>
    </div>
  );
}
