const { app, BrowserWindow } = require("electron");
const path = require("path");

const registrarClientesIPC = require(
  "./ipc/clientes.ipc.cjs"
);

const registrarProductosIPC = require(
  "./ipc/productos.ipc.cjs"
);

const registrarPresupuestosIPC = require(
  "./ipc/presupuestos.ipc.cjs"
);

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1000,
    minHeight: 650,
    backgroundColor: "#121212",
    title: "Skylab3D Manager",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL("http://localhost:5173");
}

app.whenReady().then(() => {
  registrarClientesIPC();
  registrarProductosIPC();
  registrarPresupuestosIPC();

  createWindow();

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