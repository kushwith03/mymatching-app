const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("api", {
  isElectron: true
});
