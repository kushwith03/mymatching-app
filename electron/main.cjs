const { app, BrowserWindow, Menu, dialog, shell, ipcMain, session, protocol, net } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("path");
const { pathToFileURL } = require("url");

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, standard: true, supportFetchAPI: true, corsEnabled: true } }
]);

app.commandLine.appendSwitch("force-device-scale-factor", "1");
const isDev = !app.isPackaged;

let mainWindow;
let isUpdateDialogShown = false;

app.on("web-contents-created", (event, contents) => {
  contents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });
});

if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient("mymatching", process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient("mymatching");
}

function handleDeepLink(url) {
  if (url.startsWith("mymatching://auth")) {
    if (mainWindow) {
      mainWindow.webContents.send("oauth-callback", url);
    }
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (event, commandLine) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    const url = commandLine.find(arg => arg.startsWith("mymatching://"));
    if (url) {
      handleDeepLink(url);
    }
  });
}

app.on("open-url", (event, url) => {
  event.preventDefault();
  handleDeepLink(url);
});

function createWindow() {
  mainWindow = new BrowserWindow({
    icon: path.join(__dirname, "../public/logo.png"),
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#ffffff",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      enableRemoteModule: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      preload: path.join(__dirname, "preload.cjs"),
      devTools: isDev,
    },
  });

  const startUrl = isDev
    ? "http://localhost:5173"
    : `app://-/index.html`;

  mainWindow.loadURL(startUrl);

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.webContents.setZoomFactor(1);

  if (!isDev) {
    mainWindow.webContents.on("before-input-event", (event, input) => {
      if (
        input.key === "F12" ||
        input.key === "F5" ||
        (input.control && input.shift && input.key === "I") ||
        (input.control && input.key === "r")
      ) {
        event.preventDefault();
      }
    });

    mainWindow.webContents.on("devtools-opened", () => {
      mainWindow.webContents.closeDevTools();
    });
  }

  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isDev && !url.startsWith("app://")) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on("render-process-gone", (event, details) => {
    dialog.showErrorBox("App crashed", `Reason: ${details.reason}`);
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

autoUpdater.on("update-available", () => {
  if (isUpdateDialogShown) return;
  isUpdateDialogShown = true;

  dialog.showMessageBox({
    type: "info",
    title: "Update Available",
    message:
      "A new version is available. It will be downloaded in the background.",
  });
});

autoUpdater.on("update-downloaded", () => {
  dialog
    .showMessageBox({
      type: "info",
      title: "Update Ready",
      message: "Update downloaded. Restart the app to apply it.",
      buttons: ["Restart Now", "Later"],
    })
    .then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall(true, true);
      }
    });
});

autoUpdater.on("error", (err) => {
  console.error("Update error:", err);
});

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    let urlPath = request.url.replace(/^app:\/\/-?\/?/, '');
    urlPath = urlPath.split('?')[0].split('#')[0];
    
    let filePath = path.join(__dirname, '../dist', urlPath);
    
    if (urlPath === '' || !urlPath.includes('.')) {
      filePath = path.join(__dirname, '../dist/index.html');
    }
    
    return net.fetch(pathToFileURL(filePath).toString());
  });

  Menu.setApplicationMenu(null);
  createWindow();

  ipcMain.handle("set-auth-cookies", async (event, url, accessToken, refreshToken) => {
    try {
      // Securely derive cookie URL in the main process, ignoring renderer input
      const cookieUrl = isDev ? "http://localhost:4000" : "https://mymatching-engine.onrender.com";
      
      const expirationDate = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 days
      
      await session.defaultSession.cookies.set({
        url: cookieUrl,
        name: "access_token",
        value: accessToken,
        httpOnly: true,
        secure: !isDev,
        sameSite: isDev ? "lax" : "no_restriction",
        expirationDate: expirationDate
      });
      await session.defaultSession.cookies.set({
        url: cookieUrl,
        name: "refresh_token",
        value: refreshToken,
        httpOnly: true,
        secure: !isDev,
        sameSite: isDev ? "lax" : "no_restriction",
        expirationDate: expirationDate
      });
      return true;
    } catch (error) {
      console.error("Failed to set cookies:", error);
      return false;
    }
  });

  ipcMain.on("login-with-google", (event, url) => {
    try {
      const parsedUrl = new URL(url);
      const allowedOrigins = [
        "http://localhost:4000",
        "https://mymatching-engine.onrender.com",
        "https://accounts.google.com"
      ];
      
      if (allowedOrigins.includes(parsedUrl.origin)) {
        shell.openExternal(url);
      } else {
        console.error("Blocked untrusted URL for login:", url);
      }
    } catch (error) {
      console.error("Invalid URL passed to login-with-google");
    }
  });

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.checkForUpdates();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
