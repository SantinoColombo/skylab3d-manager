const {
  ipcMain,
  dialog,
  BrowserWindow,
} = require("electron");

const configuracionDB = require(
  "../database/configuracion.cjs"
);

function registrarConfiguracionIPC() {
  ipcMain.handle("configuracion:obtener", () => {
    return configuracionDB.obtenerConfiguracion();
  });

  ipcMain.handle("configuracion:guardar", (_event, datos) => {
    return configuracionDB.guardarConfiguracion(datos);
  });

  ipcMain.handle(
    "configuracion:seleccionarLogo",
    async (event) => {
      const ventana = BrowserWindow.fromWebContents(
        event.sender
      );

      const resultado = await dialog.showOpenDialog(
        ventana,
        {
          title: "Seleccionar logo",
          properties: ["openFile"],
          filters: [
            {
              name: "Imágenes",
              extensions: ["png", "jpg", "jpeg", "webp"],
            },
          ],
        }
      );

      if (
        resultado.canceled ||
        resultado.filePaths.length === 0
      ) {
        return { cancelado: true };
      }

      return {
        cancelado: false,
        configuracion: configuracionDB.copiarLogo(
          resultado.filePaths[0]
        ),
      };
    }
  );

  ipcMain.handle("configuracion:quitarLogo", () => {
    return configuracionDB.quitarLogo();
  });

  ipcMain.handle("configuracion:restablecer", () => {
    return configuracionDB.restablecerConfiguracion();
  });
}

module.exports = registrarConfiguracionIPC;
