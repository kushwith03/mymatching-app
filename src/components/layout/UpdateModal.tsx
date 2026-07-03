import { useEffect, useState } from "react";
import { DownloadCloud, RefreshCw, X } from "lucide-react";

export const UpdateModal = () => {
  const [updateState, setUpdateState] = useState<"hidden" | "downloading" | "ready">("hidden");
  
  useEffect(() => {
    // @ts-ignore
    if (!window.api?.isElectron) return;
    
    // @ts-ignore
    const cleanupAvailable = window.api.onUpdateAvailable(() => {
      setUpdateState("downloading");
    });
    
    // @ts-ignore
    const cleanupDownloaded = window.api.onUpdateDownloaded(() => {
      setUpdateState("ready");
    });
    
    return () => {
      if (cleanupAvailable) cleanupAvailable();
      if (cleanupDownloaded) cleanupDownloaded();
    };
  }, []);

  if (updateState === "hidden") return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-elevation-3 overflow-hidden border border-surface-dim">
        <div className="bg-trust-green p-6 flex flex-col items-center justify-center text-white relative">
          {updateState === "downloading" ? (
            <DownloadCloud size={48} className="animate-pulse mb-3" strokeWidth={1.5} />
          ) : (
            <RefreshCw size={48} className="mb-3 text-white" strokeWidth={1.5} />
          )}
          <h2 className="text-xl font-black uppercase tracking-wide">
            {updateState === "downloading" ? "Downloading Update" : "Update Ready"}
          </h2>
          {updateState === "downloading" && (
            <button 
              onClick={() => setUpdateState("hidden")}
              className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
        
        <div className="p-6 bg-surface">
          <p className="text-sm font-medium text-text-secondary text-center mb-6">
            {updateState === "downloading" 
              ? "We're downloading the latest features in the background. You can continue using the app."
              : "The newest version of MyMatching is ready. Restart now to apply the newest features."}
          </p>
          
          {updateState === "downloading" ? (
            <div className="w-full h-2 bg-surface-dim rounded-full overflow-hidden relative">
              <div 
                className="absolute top-0 bottom-0 left-0 bg-trust-green w-1/2 rounded-full" 
                style={{
                  animation: "progress 2s ease-in-out infinite alternate"
                }} 
              />
            </div>
          ) : (
            <button
              onClick={() => {
                // @ts-ignore
                window.api?.restartApp();
              }}
              className="w-full py-3 bg-trust-green text-white font-black uppercase text-sm tracking-wider rounded-xl hover:bg-trust-green-hover transition-colors shadow-elevation-1"
            >
              Restart Now
            </button>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { left: 0%; width: 10%; }
          50% { width: 30%; }
          100% { left: 90%; width: 10%; }
        }
      `}</style>
    </div>
  );
};
