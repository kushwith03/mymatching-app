import { useState } from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (message: string) => void;
  isLoading: boolean;
}

export default function CommitmentModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: CommitmentModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [message, setMessage] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);

  if (!isOpen) {
    if (step !== 1) setTimeout(() => setStep(1), 300); // Reset step after closing
    return null;
  }

  const handleClose = () => {
    setAcknowledged(false);
    setMessage("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
      <div className="bg-surface rounded-2xl sm:rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-500 ease-out border border-surface-dim relative">
        <div className="absolute top-0 left-0 right-0 h-2 bg-[#064E3B]" />

        <div className="p-8 sm:p-12 space-y-8 relative">
          <div className="flex items-center gap-5 text-[#064E3B] border-b border-surface-dim pb-6">
            <div className="p-4 bg-[#064E3B]/10 rounded-full shrink-0">
              <ShieldCheck size={36} className="text-[#064E3B]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">
                Participation Contract
              </h2>
              <p className="text-[10px] sm:text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                {step === 1
                  ? "Step 1/2: Trust Agreement"
                  : "Step 2/2: Intent Message"}
              </p>
            </div>
          </div>

          <div className="space-y-6 min-h-[220px]">
            {step === 1 ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8">
                <p className="text-base text-text-primary font-medium leading-relaxed">
                  MyMatching relies on accountability. When you join, you are
                  making a commitment to the host and other participants.
                </p>

                <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex gap-4 text-red-900 shadow-inner">
                  <AlertCircle
                    size={24}
                    className="shrink-0 text-red-600 mt-0.5"
                  />
                  <div className="text-sm space-y-3 font-medium leading-relaxed">
                    <p className="font-bold uppercase tracking-widest text-[10px] text-red-600">
                      Strict Enforcement Policy
                    </p>
                    <ul className="list-disc pl-4 space-y-2 opacity-90">
                      <li>
                        <strong>No-Shows</strong> permanently reduce your
                        Reliability Score.
                      </li>
                      <li>
                        <strong>Late Cancellations</strong> (under 2 hours)
                        carry severe penalties.
                      </li>
                      <li>
                        Accounts with repeated violations are permanently
                        banned.
                      </li>
                    </ul>
                  </div>
                </div>

                <label className="flex items-start gap-4 p-4 rounded-xl border border-surface-dim hover:bg-canvas cursor-pointer transition-colors group">
                  <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                    <input
                      type="checkbox"
                      checked={acknowledged}
                      onChange={(e) => setAcknowledged(e.target.checked)}
                      className="peer appearance-none w-6 h-6 border-2 border-[#064E3B]/30 rounded focus:outline-none checked:bg-[#064E3B] checked:border-[#064E3B] transition-colors cursor-pointer"
                    />
                    <svg
                      className="absolute w-4 h-4 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-text-secondary group-hover:text-text-primary transition-colors leading-relaxed">
                    I understand that failing to attend without proper
                    cancellation will harm my trust standing.
                  </span>
                </label>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6">
                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-text-secondary uppercase tracking-widest">
                    Message to Organizer (Required)
                  </label>
                  <textarea
                    autoFocus
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Introduce yourself. Why do you want to join? What's your experience level?"
                    className="w-full px-5 py-4 rounded-xl border border-surface-dim bg-canvas focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all resize-none text-sm font-medium text-text-primary shadow-inner"
                  />
                  <p className="text-[10px] text-text-secondary font-medium px-1">
                    This helps the host review your request and ensures a good
                    fit for the activity.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-6 border-t border-surface-dim">
            <Button
              variant="ghost"
              onClick={step === 1 ? handleClose : () => setStep(1)}
              className="flex-1 py-6 sm:py-7 uppercase text-[10px] sm:text-xs font-black tracking-widest border border-surface-dim hover:bg-canvas text-text-secondary hover:text-text-primary"
            >
              {step === 1 ? "Decline & Exit" : "Go Back"}
            </Button>

            {step === 1 ? (
              <Button
                variant="primary"
                onClick={() => setStep(2)}
                disabled={!acknowledged}
                className="flex-1 py-6 sm:py-7 shadow-elevation-2 uppercase text-[10px] sm:text-xs font-black tracking-widest bg-[#064E3B] hover:bg-[#064E3B]/90 disabled:bg-surface-dim disabled:text-text-secondary disabled:border-surface-dim"
              >
                Accept Terms
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => onConfirm(message)}
                isLoading={isLoading}
                disabled={!message.trim()}
                className="flex-1 py-6 sm:py-7 shadow-elevation-2 uppercase text-[10px] sm:text-xs font-black tracking-widest bg-[#064E3B] hover:bg-[#064E3B]/90 disabled:bg-surface-dim disabled:text-text-secondary disabled:border-surface-dim"
              >
                Sign & Submit
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
