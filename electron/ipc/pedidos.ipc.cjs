const { ipcMain } = require("electron");
const pedidosDB = require("../database/pedidos.cjs");

function registrarPedidosIPC() {
  ipcMain.handle("pedidos:obtener", () => {
    return pedidosDB.obtenerPedidos();
  });

  ipcMain.handle("pedidos:obtenerPorId", (_event, id) => {
    return pedidosDB.obtenerPedidoPorId(id);
  });

  ipcMain.handle(
    "pedidos:presupuestosDisponibles",
    () => {
      return pedidosDB.obtenerPresupuestosDisponibles();
    }
  );

  ipcMain.handle(
    "pedidos:convertirPresupuesto",
    (_event, datos) => {
      return pedidosDB.convertirPresupuesto(datos);
    }
  );

  ipcMain.handle(
    "pedidos:cambiarEstado",
    (_event, { id, estado }) => {
      return pedidosDB.cambiarEstado(id, estado);
    }
  );

  ipcMain.handle(
    "pedidos:actualizarFechaEntrega",
    (_event, { id, fechaEntrega }) => {
      return pedidosDB.actualizarFechaEntrega(
        id,
        fechaEntrega
      );
    }
  );

  ipcMain.handle("pedidos:eliminar", (_event, id) => {
    return pedidosDB.eliminarPedido(id);
  });
}

module.exports = registrarPedidosIPC;