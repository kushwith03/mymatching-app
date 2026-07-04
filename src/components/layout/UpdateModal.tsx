import { DownloadCloud, RefreshCw, X } from "lucide-react";
import { useElectronUpdate } from "../../hooks/useElectronUpdate";

export const UpdateModal = () => {
  const { updateState, progress, hideModal, restartApp, isRestarting } = useElectronUpdate();

  if (updateState === "hidden" || updateState === "dismissed") return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-elevation-3 overflow-hidden border border-surface-dim">
        <div className="bg-trust-green p-6 flex flex-col items-center justify-center text-white relative">
          {updateState === "downloading" ? (
            <DownloadCloud size={48} className="animate-pulse mb-3" strokeWidth={1.5} />
          ) : (
            <RefreshCw size={48} className="animate-spin mb-3 text-white" strokeWidth={1.5} />
          )}
          <h2 className="text-xl font-black uppercase tracking-wide">
            {updateState === "downloading" ? "Downloading Update" : "Update Ready"}
          </h2>
          <button 
            onClick={() => hideModal()} // hideModal will set state to "dismissed" in the hook
            className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 bg-surface">
          <p className="text-sm font-medium text-text-secondary text-center mb-6">
            {updateState === "downloading" 
              ? "We're downloading the latest features in the background. You can continue using the app."
              : "The newest version of MyMatching is ready. Restart now to apply the newest features."}
          </p>
          
          {updateState === "downloading" ? (
            <div className="flex flex-col gap-4">
              <div className="w-full h-2 bg-surface-dim rounded-full overflow-hidden relative">
                <div 
                  className="absolute top-0 bottom-0 left-0 bg-trust-green rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <button
                onClick={() => hideModal()} // this calls the hook's hideModal which will set it to dismissed
                className="w-full py-2.5 bg-surface-dim/50 text-text-secondary font-bold uppercase text-xs tracking-wider rounded-xl hover:bg-surface-dim transition-colors"
              >
                Got it, hide to background
              </button>
            </div>
          ) : (
            <button
              onClick={restartApp}
              disabled={isRestarting}
              className={`w-full py-3 text-white font-black uppercase text-sm tracking-wider rounded-xl transition-colors shadow-elevation-1 flex items-center justify-center gap-2 ${
                isRestarting ? "bg-trust-green/70 cursor-not-allowed" : "bg-trust-green hover:bg-trust-green-hover"
              }`}
            >
              {isRestarting ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Restarting...
                </>
              ) : (
                "Restart Now"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
