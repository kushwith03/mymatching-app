const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  isElectron: true,
  loginWithGoogle: (url) => ipcRenderer.send("login-with-google", url),
  onOAuthCallback: (callback) => {
    ipcRenderer.on("oauth-callback", (event, url) => callback(url));
    return () => ipcRenderer.removeAllListeners("oauth-callback");
  },
  setAuthCookies: (url, accessToken, refreshToken) => 
    ipcRenderer.invoke("set-auth-cookies", url, accessToken, refreshToken),
  onUpdateAvailable: (callback) => {
    ipcRenderer.on("update-available", () => callback());
    return () => ipcRenderer.removeAllListeners("update-available");
  },
  onUpdateProgress: (callback) => {
    ipcRenderer.on("update-progress", (event, percent) => callback(percent));
    return () => ipcRenderer.removeAllListeners("update-progress");
  },
  onUpdateDownloaded: (callback) => {
    ipcRenderer.on("update-downloaded", () => callback());
    return () => ipcRenderer.removeAllListeners("update-downloaded");
  },
  checkForUpdates: () => ipcRenderer.send("check-for-updates"),
  restartApp: () => ipcRenderer.send("restart-app")
});
