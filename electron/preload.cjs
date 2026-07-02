const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  isElectron: true,
  loginWithGoogle: (url) => ipcRenderer.send("login-with-google", url),
  onOAuthCallback: (callback) => {
    ipcRenderer.on("oauth-callback", (event, url) => callback(url));
    return () => ipcRenderer.removeAllListeners("oauth-callback");
  },
  setAuthCookies: (url, accessToken, refreshToken) => 
    ipcRenderer.invoke("set-auth-cookies", url, accessToken, refreshToken)
});
