const { ipcMain, dialog, shell } = require("electron");
const fs = require("fs");

const presupuestosDB = require(
  "../database/presupuestos.cjs"
);

const configuracionDB = require(
  "../database/configuracion.cjs"
);

const {
  generarPresupuestoPdf,
} = require("../services/presupuestoPdf.cjs");

function registrarPresupuestosIPC() {
  ipcMain.handle("presupuestos:siguienteNumero", () => {
    return presupuestosDB.obtenerSiguienteNumero();
  });

  ipcMain.handle("presupuestos:obtener", () => {
    return presupuestosDB.obtenerPresupuestos();
  });

  ipcMain.handle(
    "presupuestos:obtenerPorId",
    (_event, id) => {
      return presupuestosDB.obtenerPresupuestoPorId(id);
    }
  );

  ipcMain.handle(
    "presupuestos:crear",
    (_event, presupuesto) => {
      return presupuestosDB.crearPresupuesto(presupuesto);
    }
  );

  ipcMain.handle(
    "presupuestos:eliminar",
    (_event, id) => {
      return presupuestosDB.eliminarPresupuesto(id);
    }
  );

  ipcMain.handle(
    "presupuestos:generarPdf",
    async (_event, id) => {
      const presupuesto =
        presupuestosDB.obtenerPresupuestoPorId(id);

      if (!presupuesto) {
        throw new Error("No se encontró el presupuesto.");
      }

      // Obtenemos la configuración del emprendimiento
      const configuracion =
        configuracionDB.obtenerConfiguracion();

      const numero = String(presupuesto.numero).padStart(
        5,
        "0"
      );

      const clienteSeguro = presupuesto.cliente_nombre
        .replace(/[<>:"/\\|?*]/g, "")
        .trim();

      const resultado = await dialog.showSaveDialog({
        title: "Guardar presupuesto en PDF",
        defaultPath: `Presupuesto-${numero}-${clienteSeguro}.pdf`,
        filters: [
          {
            name: "Documento PDF",
            extensions: ["pdf"],
          },
        ],
      });

      if (resultado.canceled || !resultado.filePath) {
        return {
          guardado: false,
        };
      }

      // Ahora el PDF recibe también la configuración
      const bytesPdf =
        await generarPresupuestoPdf(
          presupuesto,
          configuracion
        );

      fs.writeFileSync(
        resultado.filePath,
        Buffer.from(bytesPdf)
      );

      await shell.openPath(resultado.filePath);

      return {
        guardado: true,
        ruta: resultado.filePath,
      };
    }
  );
}

module.exports = registrarPresupuestosIPC;