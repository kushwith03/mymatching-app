import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  AlertCircle,
  ShieldAlert,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ReportUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportedUserId: string;
  reportedUserName: string;
}

type ReportCategory = "HARASSMENT" | "SPAM" | "SAFETY" | "NO_SHOW" | "OTHER";

export default function ReportUserModal({
  isOpen,
  onClose,
  reportedUserId,
  reportedUserName,
}: ReportUserModalProps) {
  const [category, setCategory] = useState<ReportCategory>("OTHER");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const reportMutation = useMutation({
    mutationFn: async (data: {
      reported_user_id: string;
      category: ReportCategory;
      reason: string;
    }) => {
      await api.post("/user/report", data);
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.length < 5) return;
    reportMutation.mutate({
      reported_user_id: reportedUserId,
      category,
      reason,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <header className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-red-600">
            <ShieldAlert size={20} />
            <h2 className="text-lg font-bold uppercase tracking-tight">
              Report User
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-50 rounded-full text-gray-400 transition-colors"
          >
            <X size={20} />
          </button>
        </header>

        {submitted ? (
          <div className="p-12 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-900 uppercase">
                Report Received
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed px-4">
                Thank you for helping keep MyMatching safe. Our safety team will
                review your report within 24 hours.
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-full py-4 bg-[#064E3B] text-white rounded-2xl font-bold text-xs uppercase tracking-widest"
            >
              Back to Community
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Reporting
              </p>
              <p className="text-lg font-bold text-gray-900 uppercase tracking-tight">
                {reportedUserName}
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    "HARASSMENT",
                    "SPAM",
                    "SAFETY",
                    "NO_SHOW",
                    "OTHER",
                  ] as ReportCategory[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "px-4 py-2.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all",
                      category === cat
                        ? "bg-red-50 border-red-200 text-red-700 shadow-sm"
                        : "bg-white border-gray-100 text-gray-500 hover:bg-gray-50",
                    )}
                  >
                    {cat.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Detailed Reason
              </label>
              <textarea
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please describe the incident or behavior..."
                className="w-full h-32 p-4 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-600/10 focus:border-red-600 transition-all text-sm font-medium resize-none"
              />
              <p className="text-[9px] text-gray-400 font-bold uppercase">
                Min 5 characters. Be as specific as possible.
              </p>
            </div>

            {reportMutation.isError && (
              <div className="p-4 bg-red-50 rounded-2xl flex items-center gap-3 text-red-600">
                <AlertCircle size={18} />
                <p className="text-xs font-bold uppercase">
                  Failed to submit report. Please try again.
                </p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={reportMutation.isPending || reason.length < 5}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-red-600/20 transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:grayscale"
              >
                {reportMutation.isPending ? (
                  <Loader2 className="animate-spin mx-auto" size={18} />
                ) : (
                  "Submit Report"
                )}
              </button>
              <p className="text-[9px] text-gray-400 text-center mt-4 font-medium leading-relaxed uppercase tracking-tighter">
                Abuse of the reporting system may result in your own account
                being restricted.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
