/// <reference types="vite/client" />

interface Window {
  api?: {
    isElectron?: boolean;
    loginWithGoogle?: (url: string) => Promise<void>;
    onOAuthCallback?: (callback: (url: string) => void) => () => void;
    setAuthCookies?: (url: string, accessToken: string, refreshToken: string) => Promise<boolean>;
    onUpdateAvailable?: (callback: () => void) => () => void;
    onUpdateProgress?: (callback: (percent: number) => void) => () => void;
    onUpdateDownloaded?: (callback: () => void) => () => void;
    checkForUpdates?: () => void;
    restartApp?: () => void;
  };
}
