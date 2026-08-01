const {
  contextBridge,
  ipcRenderer,
} = require("electron");

contextBridge.exposeInMainWorld("api", {
  clientes: {
    obtener: () => ipcRenderer.invoke("clientes:obtener"),
    crear: (cliente) => ipcRenderer.invoke("clientes:crear", cliente),
    editar: (cliente) => ipcRenderer.invoke("clientes:editar", cliente),
    eliminar: (id) => ipcRenderer.invoke("clientes:eliminar", id),
  },

  productos: {
    obtener: () => ipcRenderer.invoke("productos:obtener"),
    obtenerActivos: () => ipcRenderer.invoke("productos:obtenerActivos"),
    obtenerPorId: (id) => ipcRenderer.invoke("productos:obtenerPorId", id),
    crear: (producto) => ipcRenderer.invoke("productos:crear", producto),
    editar: (producto) => ipcRenderer.invoke("productos:editar", producto),
    cambiarEstado: (id, activo) =>
      ipcRenderer.invoke("productos:cambiarEstado", { id, activo }),
    eliminar: (id) => ipcRenderer.invoke("productos:eliminar", id),
  },

  presupuestos: {
    siguienteNumero: () =>
      ipcRenderer.invoke("presupuestos:siguienteNumero"),
    obtener: () => ipcRenderer.invoke("presupuestos:obtener"),
    obtenerPorId: (id) =>
      ipcRenderer.invoke("presupuestos:obtenerPorId", id),
    crear: (presupuesto) =>
      ipcRenderer.invoke("presupuestos:crear", presupuesto),
    eliminar: (id) =>
      ipcRenderer.invoke("presupuestos:eliminar", id),
    generarPdf: (id) =>
      ipcRenderer.invoke("presupuestos:generarPdf", id),
  },

  pedidos: {
    obtener: () => ipcRenderer.invoke("pedidos:obtener"),
    obtenerPorId: (id) =>
      ipcRenderer.invoke("pedidos:obtenerPorId", id),
    presupuestosDisponibles: () =>
      ipcRenderer.invoke("pedidos:presupuestosDisponibles"),
    convertirPresupuesto: (datos) =>
      ipcRenderer.invoke("pedidos:convertirPresupuesto", datos),
    cambiarEstado: (id, estado) =>
      ipcRenderer.invoke("pedidos:cambiarEstado", { id, estado }),
    actualizarFechaEntrega: (id, fechaEntrega) =>
      ipcRenderer.invoke("pedidos:actualizarFechaEntrega", {
        id,
        fechaEntrega,
      }),
    eliminar: (id) => ipcRenderer.invoke("pedidos:eliminar", id),
  },

  impresiones: {
    obtener: () => ipcRenderer.invoke("impresiones:obtener"),
    obtenerPorId: (id) =>
      ipcRenderer.invoke("impresiones:obtenerPorId", id),
    pedidosDisponibles: () =>
      ipcRenderer.invoke("impresiones:pedidosDisponibles"),
    crear: (impresion) =>
      ipcRenderer.invoke("impresiones:crear", impresion),
    editar: (impresion) =>
      ipcRenderer.invoke("impresiones:editar", impresion),
    eliminar: (id) =>
      ipcRenderer.invoke("impresiones:eliminar", id),
  },

  configuracion: {
    obtener: () => ipcRenderer.invoke("configuracion:obtener"),
    guardar: (datos) =>
      ipcRenderer.invoke("configuracion:guardar", datos),
    seleccionarLogo: () =>
      ipcRenderer.invoke("configuracion:seleccionarLogo"),
    quitarLogo: () =>
      ipcRenderer.invoke("configuracion:quitarLogo"),
    restablecer: () =>
      ipcRenderer.invoke("configuracion:restablecer"),
  },
});
