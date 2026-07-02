import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useQueryClient } from "@tanstack/react-query";
import { AadhaarStepIntro } from "./AadhaarStepIntro";
import { AadhaarStepDownload } from "./AadhaarStepDownload";
import { AadhaarStepUpload } from "./AadhaarStepUpload";
import { AadhaarStepSuccess } from "./AadhaarStepSuccess";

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
          {step === 1 && <AadhaarStepIntro onNext={() => setStep(2)} />}
          {step === 2 && (
            <AadhaarStepDownload
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <AadhaarStepUpload
              file={file}
              shareCode={shareCode}
              loading={loading}
              error={error}
              onFileChange={handleFileChange}
              setShareCode={setShareCode}
              onSubmit={handleSubmit}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && <AadhaarStepSuccess onClose={onClose} />}
        </div>
      </div>
    </div>
  );
}
