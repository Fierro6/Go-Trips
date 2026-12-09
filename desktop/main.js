// Go-Trips para computadora: abre la misma app del teléfono en una ventana propia.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const esExterno = (url) => /^https?:\/\//i.test(url);

function crearVentana() {
  const win = new BrowserWindow({
    width: 1100,
    height: 860,
    minWidth: 380,
    minHeight: 600,
    title: 'Go-Trips',
    backgroundColor: '#f9f5ea',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  // Los links (Google Maps, Amap, reservas) se abren en el navegador.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (esExterno(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (esExterno(url)) { e.preventDefault(); shell.openExternal(url); }
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
}

app.whenReady().then(() => {
  crearVentana();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) crearVentana(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
