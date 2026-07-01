import React, { useState } from "react";
import {
  X,
  UploadCloud,
  ShieldCheck,
  FileText,
  ExternalLink,
  Loader2,
} from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useQueryClient } from "@tanstack/react-query";

interface AadhaarVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AadhaarVerificationModal({
  isOpen,
  onClose,
}: AadhaarVerificationModalProps) {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [shareCode, setShareCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || shareCode.length !== 4) {
      setError("Please provide a valid ZIP file and a 4-digit Share Code.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("zipFile", file);
    formData.append("shareCode", shareCode);

    try {
      await api.post("/auth/verify-identity/aadhaar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Fetch fresh user profile to ensure all verification details are updated in the store
      const { data: userData } = await api.get("/auth/me");
      setUser(userData.user);

      queryClient.invalidateQueries({ queryKey: ["trust-profile"] });

      setStep(4); // Success step
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Verification failed. Please check your file and share code.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2 text-purple-600">
            <ShieldCheck size={20} />
            <h2 className="text-sm font-black uppercase tracking-widest">
              Tier 2: Identity Verification
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h3 className="text-xl font-black text-foreground tracking-tight">
                  Aadhaar Offline e-KYC
                </h3>
                <p className="text-xs text-gray-500 font-medium leading-relaxed max-w-sm mx-auto">
                  Verify your identity securely using UIDAI's Paperless Offline
                  e-KYC. We do not store your Aadhaar number or demographic
                  data.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center font-black text-xs shrink-0">
                    1
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-foreground">
                      Download from UIDAI
                    </p>
                    <p className="text-xs text-gray-500">
                      Visit the official UIDAI portal and download your Offline
                      e-KYC XML (ZIP file).
                    </p>
                    <a
                      href="https://myaadhaar.uidai.gov.in/offline-ekyc"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-black text-purple-600 uppercase tracking-widest mt-2 hover:underline"
                    >
                      Open UIDAI Portal <ExternalLink size={12} />
                    </a>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center font-black text-xs shrink-0">
                    2
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-foreground">
                      Create a Share Code
                    </p>
                    <p className="text-xs text-gray-500">
                      During download, you will be asked to create a 4-digit
                      Share Code. Remember this code.
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-purple-600 text-white py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-purple-200 transition-all hover:bg-purple-700 active:scale-[0.98]"
              >
                I have my ZIP file
              </button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center space-y-2 mb-8">
                <h3 className="text-xl font-black text-foreground tracking-tight">
                  Upload e-KYC
                </h3>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                  Provide your downloaded ZIP file and the 4-digit Share Code
                  you created.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block w-full cursor-pointer">
                  <input
                    type="file"
                    accept=".zip"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div
                    className={`p-8 border-2 border-dashed rounded-xl text-center transition-colors ${file ? "border-purple-400 bg-purple-50" : "border-gray-200 hover:border-purple-400 bg-gray-50"}`}
                  >
                    <FileText
                      size={32}
                      className={`mx-auto mb-3 ${file ? "text-purple-600" : "text-gray-400"}`}
                    />
                    <p className="text-sm font-bold text-foreground">
                      {file ? file.name : "Select ZIP File"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {file
                        ? `${(file.size / 1024).toFixed(1)} KB`
                        : "Click to browse (OfflineAadhaar...zip)"}
                    </p>
                  </div>
                </label>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
                    4-Digit Share Code
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={4}
                    value={shareCode}
                    onChange={(e) =>
                      setShareCode(
                        e.target.value.replace(/\D/g, "").slice(0, 4),
                      )
                    }
                    placeholder="0000"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 transition-all font-bold text-center tracking-[0.5em] text-lg"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600 font-bold text-center">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl border border-gray-200 font-black uppercase tracking-widest text-xs text-gray-600 hover:bg-gray-50 transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading || !file || shareCode.length !== 4}
                  className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-purple-200 transition-all hover:bg-purple-700 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />{" "}
                      Verifying...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={16} /> Verify Identity
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center space-y-6 py-8">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck size={40} className="text-green-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-foreground tracking-tight">
                  Identity Verified
                </h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-sm mx-auto">
                  Your government identity has been securely verified. You have
                  unlocked Tier 2 status.
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full bg-gray-900 text-white py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-gray-800 active:scale-[0.98]"
              >
                Return to Settings
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 text-center">
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] leading-relaxed">
            Zero-Knowledge Verification • Data is discarded after validation
          </p>
        </div>
      </div>
    </div>
  );
}
