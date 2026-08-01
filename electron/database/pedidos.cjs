const db = require("./database.cjs");

const ESTADOS_VALIDOS = [
  "Pendiente",
  "En producción",
  "Listo",
  "Entregado",
  "Cancelado",
];

function obtenerSiguienteNumero() {
  const resultado = db
    .prepare(`
      SELECT COALESCE(MAX(numero), 0) + 1 AS siguiente
      FROM pedidos
    `)
    .get();

  return Number(resultado.siguiente);
}

function obtenerPedidos() {
  return db
    .prepare(`
      SELECT
        pedidos.id,
        pedidos.numero,
        pedidos.presupuesto_id,
        pedidos.cliente_id,
        pedidos.fecha,
        pedidos.fecha_entrega,
        pedidos.estado,
        pedidos.observaciones,
        pedidos.subtotal,
        pedidos.descuento,
        pedidos.envio,
        pedidos.total,
        pedidos.created_at,
        pedidos.updated_at,
        clientes.nombre AS cliente_nombre,
        presupuestos.numero AS presupuesto_numero
      FROM pedidos
      INNER JOIN clientes
        ON clientes.id = pedidos.cliente_id
      LEFT JOIN presupuestos
        ON presupuestos.id = pedidos.presupuesto_id
      ORDER BY pedidos.id DESC
    `)
    .all();
}

function obtenerPedidoPorId(id) {
  const pedido = db
    .prepare(`
      SELECT
        pedidos.*,
        clientes.nombre AS cliente_nombre,
        clientes.telefono AS cliente_telefono,
        clientes.email AS cliente_email,
        clientes.instagram AS cliente_instagram,
        presupuestos.numero AS presupuesto_numero
      FROM pedidos
      INNER JOIN clientes
        ON clientes.id = pedidos.cliente_id
      LEFT JOIN presupuestos
        ON presupuestos.id = pedidos.presupuesto_id
      WHERE pedidos.id = ?
    `)
    .get(Number(id));

  if (!pedido) {
    return null;
  }

  const items = db
    .prepare(`
      SELECT
        id,
        pedido_id,
        descripcion,
        cantidad,
        precio_unitario,
        total
      FROM pedido_items
      WHERE pedido_id = ?
      ORDER BY id ASC
    `)
    .all(Number(id));

  return {
    ...pedido,
    items,
  };
}

function obtenerPresupuestosDisponibles() {
  return db
    .prepare(`
      SELECT
        presupuestos.id,
        presupuestos.numero,
        presupuestos.fecha,
        presupuestos.total,
        presupuestos.cliente_id,
        clientes.nombre AS cliente_nombre
      FROM presupuestos
      INNER JOIN clientes
        ON clientes.id = presupuestos.cliente_id
      LEFT JOIN pedidos
        ON pedidos.presupuesto_id = presupuestos.id
      WHERE pedidos.id IS NULL
      ORDER BY presupuestos.id DESC
    `)
    .all();
}

const convertirPresupuestoTransaction = db.transaction(
  ({ presupuestoId, fechaEntrega }) => {
    const presupuesto = db
      .prepare(`
        SELECT *
        FROM presupuestos
        WHERE id = ?
      `)
      .get(Number(presupuestoId));

    if (!presupuesto) {
      throw new Error("No se encontró el presupuesto.");
    }

    const pedidoExistente = db
      .prepare(`
        SELECT id
        FROM pedidos
        WHERE presupuesto_id = ?
      `)
      .get(Number(presupuestoId));

    if (pedidoExistente) {
      throw new Error(
        "Este presupuesto ya fue convertido en pedido."
      );
    }

    const items = db
      .prepare(`
        SELECT *
        FROM presupuesto_items
        WHERE presupuesto_id = ?
        ORDER BY id ASC
      `)
      .all(Number(presupuestoId));

    if (items.length === 0) {
      throw new Error(
        "El presupuesto no contiene elementos."
      );
    }

    const numero = obtenerSiguienteNumero();

    const resultado = db
      .prepare(`
        INSERT INTO pedidos (
          numero,
          presupuesto_id,
          cliente_id,
          fecha,
          fecha_entrega,
          estado,
          observaciones,
          subtotal,
          descuento,
          envio,
          total
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        numero,
        presupuesto.id,
        presupuesto.cliente_id,
        new Date().toISOString().split("T")[0],
        fechaEntrega || null,
        "Pendiente",
        presupuesto.observaciones || "",
        presupuesto.subtotal,
        presupuesto.descuento,
        presupuesto.envio,
        presupuesto.total
      );

    const pedidoId = Number(resultado.lastInsertRowid);

    const insertarItem = db.prepare(`
      INSERT INTO pedido_items (
        pedido_id,
        descripcion,
        cantidad,
        precio_unitario,
        total
      )
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const item of items) {
      insertarItem.run(
        pedidoId,
        item.descripcion,
        item.cantidad,
        item.precio_unitario,
        item.total
      );
    }

    db.prepare(`
      UPDATE presupuestos
      SET estado = 'Aprobado'
      WHERE id = ?
    `).run(presupuesto.id);

    return obtenerPedidoPorId(pedidoId);
  }
);

function convertirPresupuesto(datos) {
  if (!datos?.presupuestoId) {
    throw new Error("Seleccioná un presupuesto.");
  }

  return convertirPresupuestoTransaction(datos);
}

function cambiarEstado(id, estado) {
  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw new Error("El estado seleccionado no es válido.");
  }

  const resultado = db
    .prepare(`
      UPDATE pedidos
      SET
        estado = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    .run(estado, Number(id));

  if (resultado.changes === 0) {
    throw new Error("No se encontró el pedido.");
  }

  return obtenerPedidoPorId(Number(id));
}

function actualizarFechaEntrega(id, fechaEntrega) {
  const resultado = db
    .prepare(`
      UPDATE pedidos
      SET
        fecha_entrega = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    .run(fechaEntrega || null, Number(id));

  if (resultado.changes === 0) {
    throw new Error("No se encontró el pedido.");
  }

  return obtenerPedidoPorId(Number(id));
}

const eliminarPedidoTransaction = db.transaction((id) => {
  const pedido = db
    .prepare(`
      SELECT presupuesto_id
      FROM pedidos
      WHERE id = ?
    `)
    .get(Number(id));

  if (!pedido) {
    return false;
  }

  db.prepare(`
    DELETE FROM pedidos
    WHERE id = ?
  `).run(Number(id));

  if (pedido.presupuesto_id) {
    db.prepare(`
      UPDATE presupuestos
      SET estado = 'Pendiente'
      WHERE id = ?
    `).run(pedido.presupuesto_id);
  }

  return true;
});

function eliminarPedido(id) {
  return eliminarPedidoTransaction(id);
}

module.exports = {
  obtenerSiguienteNumero,
  obtenerPedidos,
  obtenerPedidoPorId,
  obtenerPresupuestosDisponibles,
  convertirPresupuesto,
  cambiarEstado,
  actualizarFechaEntrega,
  eliminarPedido,
};