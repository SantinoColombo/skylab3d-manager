const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  clientes: {
    obtener: () =>
      ipcRenderer.invoke("clientes:obtener"),

    crear: (cliente) =>
      ipcRenderer.invoke("clientes:crear", cliente),

    editar: (cliente) =>
      ipcRenderer.invoke("clientes:editar", cliente),

    eliminar: (id) =>
      ipcRenderer.invoke("clientes:eliminar", id),
  },

  productos: {
    obtener: () =>
      ipcRenderer.invoke("productos:obtener"),

    obtenerActivos: () =>
      ipcRenderer.invoke("productos:obtenerActivos"),

    obtenerPorId: (id) =>
      ipcRenderer.invoke("productos:obtenerPorId", id),

    crear: (producto) =>
      ipcRenderer.invoke("productos:crear", producto),

    editar: (producto) =>
      ipcRenderer.invoke("productos:editar", producto),

    cambiarEstado: (id, activo) =>
      ipcRenderer.invoke("productos:cambiarEstado", {
        id,
        activo,
      }),

    eliminar: (id) =>
      ipcRenderer.invoke("productos:eliminar", id),
  },

  presupuestos: {
    siguienteNumero: () =>
      ipcRenderer.invoke("presupuestos:siguienteNumero"),

    obtener: () =>
      ipcRenderer.invoke("presupuestos:obtener"),

    obtenerPorId: (id) =>
      ipcRenderer.invoke("presupuestos:obtenerPorId", id),

    crear: (presupuesto) =>
      ipcRenderer.invoke(
        "presupuestos:crear",
        presupuesto
      ),

    eliminar: (id) =>
      ipcRenderer.invoke("presupuestos:eliminar", id),

    generarPdf: (id) =>
      ipcRenderer.invoke("presupuestos:generarPdf", id),
  },
});