import { AlertCircle } from "lucide-react";

interface MapErrorOverlayProps {
  isVisible: boolean;
  onRetry?: () => void;
}

export default function MapErrorOverlay({
  isVisible,
  onRetry,
}: MapErrorOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/60 backdrop-blur-[2px] pointer-events-none">
      <div className="bg-white p-12 rounded-3xl shadow-2xl border border-[#E5E7EB] text-center space-y-6 max-w-sm pointer-events-auto animate-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-400">
          <AlertCircle size={40} />
        </div>
        <div className="space-y-2">
          <h4 className="text-xl font-bold text-gray-900 uppercase tracking-tight">
            Connection Failed
          </h4>
          <p className="text-[10px] text-gray-500 font-bold leading-relaxed uppercase tracking-widest">
            Please contact the developer.
          </p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-block bg-red-50 text-red-600 px-10 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-all shadow-xl shadow-red-500/10"
          >
            Retry Connection
          </button>
        )}
      </div>
    </div>
  );
}
