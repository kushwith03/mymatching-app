import { useState, useEffect } from "react";

export type UpdateState = "hidden" | "downloading" | "ready";

export const useElectronUpdate = () => {
  const [updateState, setUpdateState] = useState<UpdateState>("hidden");
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (!window.api?.isElectron) return;

    const cleanupAvailable = window.api.onUpdateAvailable?.(() => {
      setUpdateState("downloading");
      setProgress(0);
    });

    const cleanupProgress = window.api.onUpdateProgress?.((percent: number) => {
      setProgress(percent);
    });

    const cleanupDownloaded = window.api.onUpdateDownloaded?.(() => {
      setUpdateState("ready");
      setProgress(100);
    });

    return () => {
      cleanupAvailable?.();
      cleanupProgress?.();
      cleanupDownloaded?.();
    };
  }, []);

  const hideModal = () => setUpdateState("hidden");
  const restartApp = () => window.api?.restartApp?.();

  return { updateState, progress, hideModal, restartApp };
};
