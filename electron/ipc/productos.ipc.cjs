const { ipcMain } = require("electron");
const productosDB = require("../database/productos.cjs");

function registrarProductosIPC() {
  ipcMain.handle("productos:obtener", () => {
    return productosDB.obtenerProductos();
  });

  ipcMain.handle("productos:obtenerActivos", () => {
    return productosDB.obtenerProductosActivos();
  });

  ipcMain.handle("productos:obtenerPorId", (_event, id) => {
    return productosDB.obtenerProductoPorId(id);
  });

  ipcMain.handle("productos:crear", (_event, producto) => {
    return productosDB.crearProducto(producto);
  });

  ipcMain.handle("productos:editar", (_event, producto) => {
    return productosDB.editarProducto(producto);
  });

  ipcMain.handle(
    "productos:cambiarEstado",
    (_event, { id, activo }) => {
      return productosDB.cambiarEstadoProducto(id, activo);
    }
  );

  ipcMain.handle("productos:eliminar", (_event, id) => {
    return productosDB.eliminarProducto(id);
  });
}

module.exports = registrarProductosIPC;