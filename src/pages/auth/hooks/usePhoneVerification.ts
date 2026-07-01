import { useState, useRef, useEffect } from "react";
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  Auth,
} from "firebase/auth";

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    grecaptcha?: any;
  }
}

export function usePhoneVerification(auth: Auth) {
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [inlineError, setInlineError] = useState("");
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    return () => {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = undefined;
      }
    };
  }, []);

  const handleRequestOtp = async (phone: string) => {
    if (phone.length !== 10) {
      setInlineError("Please enter a valid 10-digit number");
      return;
    }

    setIsVerifying(true);
    setInlineError("");

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "inline-recaptcha-container",
          {
            size: "invisible",
          },
        );
      }

      const phoneNumberStr = `+91${phone}`;
      const result = await signInWithPhoneNumber(
        auth,
        phoneNumberStr,
        window.recaptchaVerifier,
      );
      setConfirmationResult(result);
      setStep(2);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/billing-not-enabled") {
        setInlineError(
          "SMS verification is currently unavailable. Please try again later.",
        );
      } else {
        setInlineError(err.message || "Failed to send OTP. Try again.");
      }
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = undefined;
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOtpChange = (
    index: number,
    value: string,
    verifyCallback: (code: string) => void,
  ) => {
    if (value.length >= 6) {
      const pastedCode = value.replace(/\D/g, "").slice(0, 6);
      if (pastedCode.length === 6) {
        setOtp(pastedCode.split(""));
        inputRefs.current[5]?.focus();
        verifyCallback(pastedCode);
        return;
      }
    }

    const digit = value.replace(/\D/g, "").slice(-1);
    if (!digit && value !== "") return;

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const currentCode = newOtp.join("");
    if (currentCode.length === 6) {
      verifyCallback(currentCode);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return {
    step,
    setStep,
    otp,
    setOtp,
    isVerifying,
    setIsVerifying,
    inlineError,
    setInlineError,
    confirmationResult,
    inputRefs,
    handleRequestOtp,
    handleOtpChange,
    handleKeyDown,
  };
}
