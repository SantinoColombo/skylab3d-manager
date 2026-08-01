const { ipcMain } = require("electron");

const impresionesDB = require(
  "../database/impresiones.cjs"
);

function registrarImpresionesIPC() {
  ipcMain.handle(
    "impresiones:obtener",
    () => {
      return impresionesDB.obtenerImpresiones();
    }
  );

  ipcMain.handle(
    "impresiones:obtenerPorId",
    (_event, id) => {
      return impresionesDB.obtenerImpresionPorId(
        id
      );
    }
  );

  ipcMain.handle(
    "impresiones:pedidosDisponibles",
    () => {
      return impresionesDB.obtenerPedidosDisponibles();
    }
  );

  ipcMain.handle(
    "impresiones:crear",
    (_event, impresion) => {
      return impresionesDB.crearImpresion(
        impresion
      );
    }
  );

  ipcMain.handle(
    "impresiones:editar",
    (_event, impresion) => {
      return impresionesDB.editarImpresion(
        impresion
      );
    }
  );

  ipcMain.handle(
    "impresiones:eliminar",
    (_event, id) => {
      return impresionesDB.eliminarImpresion(
        id
      );
    }
  );
}

module.exports =
  registrarImpresionesIPC;