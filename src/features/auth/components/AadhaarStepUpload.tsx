import React from "react";
import { UploadCloud, FileText, Loader2 } from "lucide-react";

interface AadhaarStepUploadProps {
  file: File | null;
  shareCode: string;
  loading: boolean;
  error: string;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setShareCode: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
}

export const AadhaarStepUpload: React.FC<AadhaarStepUploadProps> = ({
  file,
  shareCode,
  loading,
  error,
  onFileChange,
  setShareCode,
  onSubmit,
  onBack,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-black text-foreground tracking-tight">
          Upload & Verify
        </h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed font-medium">
          Select the downloaded ZIP file and enter the 4-digit Share Code
          you created.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-gray-700 mb-2">
            Offline e-KYC ZIP File
          </label>
          <div className="relative border-2 border-dashed border-purple-200 rounded-xl p-6 text-center hover:bg-purple-50 transition-colors">
            <input
              type="file"
              accept=".zip"
              onChange={onFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required
            />
            {file ? (
              <div className="flex flex-col items-center gap-2 text-purple-700">
                <FileText size={32} />
                <span className="text-sm font-bold truncate max-w-[200px]">
                  {file.name}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-500">
                <UploadCloud size={32} className="text-purple-300" />
                <span className="text-sm font-semibold">
                  Tap to select ZIP file
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-gray-700 mb-2">
            4-Digit Share Code
          </label>
          <input
            type="password"
            maxLength={4}
            value={shareCode}
            onChange={(e) => setShareCode(e.target.value.replace(/\D/g, ""))}
            placeholder="••••"
            className="w-full text-center tracking-[1em] text-2xl font-black p-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all outline-none"
            required
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg text-center border border-red-100">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="w-1/3 bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 font-black uppercase tracking-widest py-3.5 rounded-xl transition-all disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={loading || !file || shareCode.length !== 4}
          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-black uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-md shadow-purple-600/20 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Verifying...
            </>
          ) : (
            "Verify Identity"
          )}
        </button>
      </div>
    </form>
  );
};
