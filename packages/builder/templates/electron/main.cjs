const { app, BrowserWindow, protocol, session } = require('electron');
const path = require('node:path');
const { registerAppProtocol } = require('./protocol.cjs');

const APP_ID = '__OPENVN_APP_ID__';
const smoke = process.argv.includes('--openvn-smoke');
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', path.join(app.getPath('appData'), APP_ID));
}
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: false },
  },
]);
app.setAppUserModelId(APP_ID);
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let window;
  const createWindow = async () => {
    window = new BrowserWindow({
      width: 1280,
      height: 720,
      minWidth: 800,
      minHeight: 450,
      show: false,
      backgroundColor: '#000000',
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
      },
    });
    if (!smoke) {
      window.once('ready-to-show', () => window.show());
    }
    window.webContents.on('will-navigate', (event) => event.preventDefault());
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    await window.loadURL('app://game/index.html');
    if (smoke) {
      const ready = await window.webContents.executeJavaScript(`
        (async () => {
          const config = await fetch('./game/config.txt');
          for (let attempt = 0; attempt < 100; attempt++) {
            if (document.querySelector('[data-screen=title] button')) {
              return config.ok && window.OPENVN_HOST === 'electron' && !window.require;
            }
            await new Promise(resolve => setTimeout(resolve, 200));
          }
          return false;
        })()
      `);
      app.exit(ready ? 0 : 1);
    }
  };
  app.on('second-instance', () => {
    if (window && !window.isDestroyed()) {
      if (window.isMinimized()) window.restore();
      window.focus();
    }
  });
  app
    .whenReady()
    .then(async () => {
      const root = app.isPackaged
        ? path.join(process.resourcesPath, 'www')
        : path.join(__dirname, 'www');
      registerAppProtocol(root);
      session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) =>
        callback(false)
      );
      await createWindow();
    })
    .catch((error) => {
      console.error(error);
      app.exit(1);
    });
  app.on('window-all-closed', () => app.quit());
}
