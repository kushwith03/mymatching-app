import { useState } from "react";
import { ShieldCheck, X, Loader } from "lucide-react";

interface PinCheckInModalProps {
  isOpen: boolean;
  isLoading: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (pin: string) => void;
}

export default function PinCheckInModal({
  isOpen,
  isLoading,
  error,
  onClose,
  onConfirm,
}: PinCheckInModalProps) {
  const [pin, setPin] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-0">
      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white w-full max-w-md rounded-[24px] lg:rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#064E3B]" />

        <div className="p-6 lg:p-8 space-y-6 lg:space-y-8">
          <div className="flex items-start justify-between">
            <div className="space-y-1 pr-8">
              <h2 className="text-xl lg:text-2xl font-black text-gray-900 uppercase tracking-tight">
                Manual Check-In
              </h2>
              <p className="text-[10px] lg:text-xs font-medium text-gray-500 uppercase tracking-widest">
                Host Override Verification
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors shrink-0"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                Enter 6-Digit PIN
              </label>
              <input
                type="text"
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full bg-gray-50 border border-gray-200 text-center text-2xl font-bold tracking-[0.5em] text-gray-900 p-4 rounded-xl lg:rounded-2xl outline-none focus:ring-2 focus:ring-[#064E3B] focus:border-transparent transition-all"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 font-medium text-center">
                {error}
              </p>
            )}

            <div className="flex items-start gap-3 p-4 bg-[#064E3B]/5 rounded-xl border border-[#064E3B]/10">
              <ShieldCheck
                size={16}
                className="text-[#064E3B] shrink-0 mt-0.5"
              />
              <p className="text-[10px] text-[#064E3B] font-medium leading-relaxed uppercase tracking-wider">
                Ask the host for the PIN to manually check in.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onConfirm(pin)}
              disabled={isLoading || pin.length !== 6}
              className="w-full py-4 bg-[#064E3B] text-white rounded-xl lg:rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-[#064E3B]/20 transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2"
            >
              {isLoading && <Loader size={16} className="animate-spin" />}
              {isLoading ? "Verifying..." : "Verify PIN"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
