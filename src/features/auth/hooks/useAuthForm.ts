import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { validatePassword } from "@/lib/validation";

export function useAuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setUser = useAuthStore((state: any) => state.setUser);
  const termsRef = useRef<HTMLDivElement>(null);

  const AVAILABLE_INTERESTS = [
    "Football",
    "Tennis",
    "Badminton",
    "Running",
    "Gym",
    "Yoga",
    "Reading",
    "Gaming",
    "Music",
    "Photography",
  ];

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  };

  useEffect(() => {
    const oauthError = searchParams.get("error");
    if (oauthError) {
      setError(oauthError);
    }
  }, [searchParams]);

  useEffect(() => {
    if (window.api?.onOAuthCallback) {
      const cleanup = window.api.onOAuthCallback(async (url: string) => {
        try {
          const urlObj = new URL(url);
          
          const oauthError = urlObj.searchParams.get("error");
          if (oauthError) {
            setError(oauthError);
            setLoading(false);
            return;
          }

          const exchangeToken = urlObj.searchParams.get("exchangeToken");
          const codeVerifier = localStorage.getItem("oauth_code_verifier");

          if (exchangeToken && codeVerifier) {
            setLoading(true);
            const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/v1" : "http://localhost:4000");
            
            // Securely exchange the token using the PKCE verifier
            const exchangeRes = await api.post("/auth/desktop/exchange", {
              exchangeToken,
              code_verifier: codeVerifier
            });
            
            const { accessToken, refreshToken } = exchangeRes.data;

            if (accessToken && refreshToken) {
              const cookieUrl = apiUrl.startsWith('http') ? apiUrl : 'http://localhost:4000';
              
              if (window.api?.setAuthCookies) {
                // cookieUrl is ignored by main.cjs, but we pass it for type compatibility
                await window.api.setAuthCookies(cookieUrl, accessToken, refreshToken);
              }
              
              // fetch user profile after setting cookies
              const { data } = await api.get('/auth/me');
              setUser(data.user);
              localStorage.removeItem("oauth_code_verifier");
              navigate("/");
            }
          } else if (urlObj.searchParams.get("accessToken")) {
             // Fallback/Legacy Error handling just in case
             throw new Error("Insecure token transport detected and blocked.");
          }
        } catch (err) {
          setError("Failed to complete Google authentication securely.");
        } finally {
          setLoading(false);
        }
      });
      return cleanup;
    }
  }, [navigate, setUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("You must agree to the Terms of Service to continue");
      termsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (isRegister) {
      const passError = validatePassword(password);
      if (passError) {
        setError(passError);
        return;
      }
    }
    setLoading(true);
    setError("");
    try {
      if (isRegister) {
        const { data } = await api.post("/auth/register", {
          email,
          password,
          displayName,
          username,
          interests,
        });
        setUser(data.user);
        navigate("/");
      } else {
        const { data } = await api.post("/auth/login/email", {
          email,
          password,
        });
        setUser(data.user);
        navigate("/");
      }
    } catch (err: any) {
      const errorData = err.response?.data?.error;
      const errorMessage =
        typeof errorData === "string"
          ? errorData
          : errorData?.message || "Authentication failed";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!agreed) {
      setError("You must agree to the Terms of Service to continue");
      termsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const apiUrl =
      import.meta.env.VITE_API_URL ||
      (import.meta.env.PROD ? "/v1" : "http://localhost:4000/v1");

    if (window.api?.isElectron && window.api.loginWithGoogle) {
      // Generate PKCE code verifier and challenge for secure token exchange
      const array = new Uint8Array(32);
      window.crypto.getRandomValues(array);
      const verifier = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
      localStorage.setItem("oauth_code_verifier", verifier);
      
      const encoder = new TextEncoder();
      const data = encoder.encode(verifier);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      const challenge = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');

      window.api.loginWithGoogle(`${apiUrl}/auth/google?source=desktop&code_challenge=${challenge}`);
    } else {
      window.location.href = `${apiUrl}/auth/google`;
    }
  };

  return {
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
  };
}
