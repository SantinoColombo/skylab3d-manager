const db = require("./database.cjs");

function obtenerSiguienteNumero() {
  const resultado = db
    .prepare(`
      SELECT COALESCE(MAX(numero), 0) + 1 AS siguiente
      FROM presupuestos
    `)
    .get();

  return resultado.siguiente;
}

function obtenerPresupuestos() {
  return db
    .prepare(`
      SELECT
        presupuestos.*,
        clientes.nombre AS cliente_nombre
      FROM presupuestos
      INNER JOIN clientes
        ON clientes.id = presupuestos.cliente_id
      ORDER BY presupuestos.id DESC
    `)
    .all();
}

function obtenerPresupuestoPorId(id) {
  const presupuesto = db
    .prepare(`
      SELECT
        presupuestos.*,
        clientes.nombre AS cliente_nombre,
        clientes.telefono AS cliente_telefono,
        clientes.email AS cliente_email,
        clientes.instagram AS cliente_instagram
      FROM presupuestos
      INNER JOIN clientes
        ON clientes.id = presupuestos.cliente_id
      WHERE presupuestos.id = ?
    `)
    .get(id);

  if (!presupuesto) {
    return null;
  }

  const items = db
    .prepare(`
      SELECT *
      FROM presupuesto_items
      WHERE presupuesto_id = ?
      ORDER BY id ASC
    `)
    .all(id);

  return {
    ...presupuesto,
    items,
  };
}

const crearPresupuestoTransaction = db.transaction((presupuesto) => {
  const numero = obtenerSiguienteNumero();

  const resultado = db
    .prepare(`
      INSERT INTO presupuestos (
        numero,
        cliente_id,
        fecha,
        validez_dias,
        estado,
        observaciones,
        subtotal,
        descuento,
        envio,
        total
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      numero,
      presupuesto.clienteId,
      presupuesto.fecha,
      presupuesto.validezDias,
      "Pendiente",
      presupuesto.observaciones || "",
      presupuesto.subtotal,
      presupuesto.descuento,
      presupuesto.envio,
      presupuesto.total
    );

  const presupuestoId = Number(resultado.lastInsertRowid);

  const insertarItem = db.prepare(`
    INSERT INTO presupuesto_items (
      presupuesto_id,
      descripcion,
      cantidad,
      precio_unitario,
      total
    )
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const item of presupuesto.items) {
    insertarItem.run(
      presupuestoId,
      item.descripcion.trim(),
      item.cantidad,
      item.precioUnitario,
      item.total
    );
  }

  return obtenerPresupuestoPorId(presupuestoId);
});

function crearPresupuesto(presupuesto) {
  return crearPresupuestoTransaction(presupuesto);
}

function eliminarPresupuesto(id) {
  const resultado = db
    .prepare("DELETE FROM presupuestos WHERE id = ?")
    .run(id);

  return resultado.changes > 0;
}

module.exports = {
  obtenerSiguienteNumero,
  obtenerPresupuestos,
  obtenerPresupuestoPorId,
  crearPresupuesto,
  eliminarPresupuesto,
};