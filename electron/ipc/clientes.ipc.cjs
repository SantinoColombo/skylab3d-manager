const { ipcMain } = require("electron");
const clientesDB = require("../database/clientes.cjs");

function registrarClientesIPC() {
  ipcMain.handle("clientes:obtener", () => {
    return clientesDB.obtenerClientes();
  });

  ipcMain.handle("clientes:crear", (_event, cliente) => {
    return clientesDB.crearCliente(cliente);
  });

  ipcMain.handle("clientes:editar", (_event, cliente) => {
    return clientesDB.editarCliente(cliente);
  });

  ipcMain.handle("clientes:eliminar", (_event, id) => {
    return clientesDB.eliminarCliente(id);
  });
}

module.exports = registrarClientesIPC;