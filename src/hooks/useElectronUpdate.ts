import { useState, useEffect } from "react";

export type UpdateState = "hidden" | "downloading" | "ready" | "dismissed";

export const useElectronUpdate = () => {
  const [updateState, setUpdateState] = useState<UpdateState>("hidden");
  const [progress, setProgress] = useState<number>(0);
  const [isRestarting, setIsRestarting] = useState(false);

  useEffect(() => {
    if (!window.api?.isElectron) return;

    const cleanupAvailable = window.api.onUpdateAvailable?.(() => {
      setUpdateState("downloading");
      setProgress(0);
    });

    const cleanupProgress = window.api.onUpdateProgress?.((percent: number) => {
      setUpdateState((prev) => (prev === "hidden" ? "downloading" : prev));
      setProgress(percent);
    });

    const cleanupDownloaded = window.api.onUpdateDownloaded?.(() => {
      setUpdateState("ready");
      setProgress(100);
    });

    // We only tell the main process to check for updates AFTER React has mounted
    // and successfully registered these listeners. This prevents the race condition!
    window.api.checkForUpdates?.();

    return () => {
      cleanupAvailable?.();
      cleanupProgress?.();
      cleanupDownloaded?.();
    };
  }, []);

  const hideModal = () => setUpdateState("dismissed");
  const restartApp = () => {
    setIsRestarting(true);
    // Add a tiny delay so the React state can render the spinner before the main thread locks up
    setTimeout(() => {
      window.api?.restartApp?.();
    }, 100);
  };

  return { updateState, progress, hideModal, restartApp, isRestarting };
};
