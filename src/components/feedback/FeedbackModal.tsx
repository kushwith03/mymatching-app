import { useState } from "react";
import {
  X,
  Send,
  AlertTriangle,
  Lightbulb,
  UserCheck,
  MessageSquare,
  Info,
  ShieldAlert,
} from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import api from "@/lib/api";

const categories = [
  {
    id: "BUG",
    label: "Bug Report",
    icon: AlertTriangle,
    color: "text-red-500",
  },
  {
    id: "FEATURE_REQUEST",
    label: "Feature Request",
    icon: Lightbulb,
    color: "text-yellow-500",
  },
  {
    id: "SAFETY",
    label: "Safety Concern",
    icon: ShieldAlert,
    color: "text-orange-500",
  },
  {
    id: "ACCOUNT",
    label: "Account Issue",
    icon: UserCheck,
    color: "text-blue-500",
  },
  { id: "OTHER", label: "Other", icon: MessageSquare, color: "text-gray-500" },
];

export const FeedbackModal = () => {
  const { isFeedbackModalOpen, closeFeedbackModal } = useUIStore();
  const [category, setCategory] = useState("BUG");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isFeedbackModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.length < 10) {
      setError("Message must be at least 10 characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await api.post("/feedback", {
        category,
        message,
        context: {
          pageUrl: window.location.href,
          userAgent: navigator.userAgent,
          appVersion: "1.0.0-beta",
        },
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setMessage("");
        setCategory("BUG");
        closeFeedbackModal();
      }, 2000);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Failed to submit feedback. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-sm font-black text-foreground uppercase tracking-widest">
              Closed Beta Feedback
            </h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-0.5">
              Help us build the Trust Engine
            </p>
          </div>
          <button
            onClick={closeFeedbackModal}
            className="text-gray-400 hover:text-foreground transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 bg-trust-green/10 text-trust-green rounded-full flex items-center justify-center mx-auto">
                <Send size={20} />
              </div>
              <p className="text-xs font-black text-trust-green uppercase tracking-widest">
                Thank you for your feedback.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-trust-blue uppercase tracking-widest px-1">
                  Category
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                        category === cat.id
                          ? "border-trust-green bg-trust-green/5 shadow-sm"
                          : "border-gray-100 hover:border-gray-200 bg-white"
                      }`}
                    >
                      <cat.icon
                        size={16}
                        className={
                          category === cat.id ? "text-trust-green" : cat.color
                        }
                      />
                      <span
                        className={`text-[10px] font-black uppercase tracking-widest ${category === cat.id ? "text-trust-green" : "text-foreground"}`}
                      >
                        {cat.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-trust-blue uppercase tracking-widest px-1">
                  Message
                </label>
                <textarea
                  value={message}
                  maxLength={2000}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or suggestion in detail..."
                  className="w-full h-32 bg-gray-50/50 border border-gray-100 rounded-xl p-4 text-xs font-medium focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green outline-none transition-all resize-none"
                />
                <div className="flex items-center gap-1.5 px-1">
                  <Info size={10} className="text-gray-300" />
                  <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">
                    {message.length} / 2000 characters (min 10)
                  </p>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 rounded-lg flex items-center gap-3 text-red-600">
                  <AlertTriangle size={14} className="shrink-0" />
                  <p className="text-[10px] font-bold uppercase tracking-tight">
                    {error}
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFeedbackModal}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || message.length < 10}
                  className="flex-1 bg-trust-green text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-trust-green/10 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "Sending..." : "Submit Feedback"}
                  {!isSubmitting && <Send size={12} />}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
