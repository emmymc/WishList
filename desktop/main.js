// M Wishlist for desktop: opens the published app in its own window.
// Every change uploaded to the website arrives on its own; no need to reinstall.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

const APP_URL = process.env.WISHLIST_URL || 'https://emmymc.github.io/WishList/';
const BASE = new URL('./', APP_URL).href;
const isApp = u => u.startsWith(BASE);
const isWeb = u => /^https?:\/\//i.test(u);
const es = () => app.getLocale().toLowerCase().startsWith('es');

let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function create() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 560,
    title: 'M Wishlist', backgroundColor: '#10150D', show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true }
  });
  const wc = win.webContents, show = () => { if (win && !win.isVisible()) win.show(); };
  win.once('ready-to-show', show); wc.on('did-finish-load', show); setTimeout(show, 4000);
  // store links ("Open link") open in the normal browser
  wc.setWindowOpenHandler(({ url }) => { if (isWeb(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => {
    if (isApp(url) || url.startsWith('file:')) return;
    e.preventDefault();
    if (isWeb(url)) shell.openExternal(url);
  });
  // no internet the very first time: a retry screen (afterwards the app works from its saved copy)
  wc.on('did-fail-load', (e, code, desc, url, main) => {
    if (main && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'), { query: { u: APP_URL, es: es() ? '1' : '' } });
  });
  win.loadURL(APP_URL);
  win.on('closed', () => { win = null; });
}

function menu() {
  const mac = process.platform === 'darwin', t = (en, sp) => (es() ? sp : en);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: t('File', 'Archivo'), submenu: [mac ? { role: 'close', label: t('Close window', 'Cerrar ventana') } : { role: 'quit', label: t('Quit', 'Salir') }] },
    { role: 'editMenu', label: t('Edit', 'Edición') },
    { label: t('View', 'Ver'), submenu: [
      { role: 'reload', label: t('Reload', 'Recargar') },
      { type: 'separator' },
      { role: 'resetZoom', label: t('Actual size', 'Tamaño real') },
      { role: 'zoomIn', label: t('Zoom in', 'Acercar') },
      { role: 'zoomOut', label: t('Zoom out', 'Alejar') },
      { type: 'separator' },
      { role: 'togglefullscreen', label: t('Full screen', 'Pantalla completa') }
    ] },
    { role: 'windowMenu', label: t('Window', 'Ventana') }
  ]));
}

app.whenReady().then(() => {
  menu(); create();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
