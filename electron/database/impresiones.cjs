const db = require("./database.cjs");

const RESULTADOS_VALIDOS = [
  "Exitosa",
  "Fallida",
  "Cancelada",
];

function normalizarImpresion(impresion) {
  return {
    pedidoId: impresion.pedidoId
      ? Number(impresion.pedidoId)
      : null,

    fecha: String(
      impresion.fecha || ""
    ).trim(),

    pieza: String(
      impresion.pieza || ""
    ).trim(),

    impresora: String(
      impresion.impresora || ""
    ).trim(),

    material: String(
      impresion.material || ""
    ).trim(),

    color: String(
      impresion.color || ""
    ).trim(),

    cantidad:
      Number(impresion.cantidad) || 1,

    gramos:
      Number(impresion.gramos) || 0,

    duracionMinutos:
      Number(impresion.duracionMinutos) || 0,

    resultado: String(
      impresion.resultado || "Exitosa"
    ).trim(),

    observaciones: String(
      impresion.observaciones || ""
    ).trim(),
  };
}

function validarImpresion(datos) {
  if (!datos.fecha) {
    throw new Error(
      "La fecha es obligatoria."
    );
  }

  if (!datos.pieza) {
    throw new Error(
      "El nombre de la pieza es obligatorio."
    );
  }

  if (
    !Number.isInteger(datos.cantidad) ||
    datos.cantidad < 1
  ) {
    throw new Error(
      "La cantidad debe ser mayor a cero."
    );
  }

  if (datos.gramos < 0) {
    throw new Error(
      "Los gramos no pueden ser negativos."
    );
  }

  if (datos.duracionMinutos < 0) {
    throw new Error(
      "La duración no puede ser negativa."
    );
  }

  if (
    !RESULTADOS_VALIDOS.includes(
      datos.resultado
    )
  ) {
    throw new Error(
      "El resultado seleccionado no es válido."
    );
  }
}

function obtenerImpresiones() {
  return db
    .prepare(`
      SELECT
        impresiones.id,
        impresiones.pedido_id,
        impresiones.fecha,
        impresiones.pieza,
        impresiones.impresora,
        impresiones.material,
        impresiones.color,
        impresiones.cantidad,
        impresiones.gramos,
        impresiones.duracion_minutos,
        impresiones.resultado,
        impresiones.observaciones,
        impresiones.created_at,
        impresiones.updated_at,
        pedidos.numero AS pedido_numero,
        clientes.nombre AS cliente_nombre
      FROM impresiones
      LEFT JOIN pedidos
        ON pedidos.id = impresiones.pedido_id
      LEFT JOIN clientes
        ON clientes.id = pedidos.cliente_id
      ORDER BY
        impresiones.fecha DESC,
        impresiones.id DESC
    `)
    .all();
}

function obtenerImpresionPorId(id) {
  return db
    .prepare(`
      SELECT
        impresiones.id,
        impresiones.pedido_id,
        impresiones.fecha,
        impresiones.pieza,
        impresiones.impresora,
        impresiones.material,
        impresiones.color,
        impresiones.cantidad,
        impresiones.gramos,
        impresiones.duracion_minutos,
        impresiones.resultado,
        impresiones.observaciones,
        impresiones.created_at,
        impresiones.updated_at,
        pedidos.numero AS pedido_numero,
        clientes.nombre AS cliente_nombre
      FROM impresiones
      LEFT JOIN pedidos
        ON pedidos.id = impresiones.pedido_id
      LEFT JOIN clientes
        ON clientes.id = pedidos.cliente_id
      WHERE impresiones.id = ?
    `)
    .get(Number(id));
}

function obtenerPedidosDisponibles() {
  return db
    .prepare(`
      SELECT
        pedidos.id,
        pedidos.numero,
        pedidos.estado,
        clientes.nombre AS cliente_nombre
      FROM pedidos
      INNER JOIN clientes
        ON clientes.id = pedidos.cliente_id
      WHERE pedidos.estado != 'Cancelado'
      ORDER BY pedidos.id DESC
    `)
    .all();
}

function crearImpresion(impresion) {
  const datos =
    normalizarImpresion(impresion);

  validarImpresion(datos);

  const resultado = db
    .prepare(`
      INSERT INTO impresiones (
        pedido_id,
        fecha,
        pieza,
        impresora,
        material,
        color,
        cantidad,
        gramos,
        duracion_minutos,
        resultado,
        observaciones
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      datos.pedidoId,
      datos.fecha,
      datos.pieza,
      datos.impresora,
      datos.material,
      datos.color,
      datos.cantidad,
      datos.gramos,
      datos.duracionMinutos,
      datos.resultado,
      datos.observaciones
    );

  return obtenerImpresionPorId(
    Number(resultado.lastInsertRowid)
  );
}

function editarImpresion(impresion) {
  const id = Number(impresion.id);

  if (!id) {
    throw new Error(
      "La impresión no es válida."
    );
  }

  const datos =
    normalizarImpresion(impresion);

  validarImpresion(datos);

  const resultado = db
    .prepare(`
      UPDATE impresiones
      SET
        pedido_id = ?,
        fecha = ?,
        pieza = ?,
        impresora = ?,
        material = ?,
        color = ?,
        cantidad = ?,
        gramos = ?,
        duracion_minutos = ?,
        resultado = ?,
        observaciones = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    .run(
      datos.pedidoId,
      datos.fecha,
      datos.pieza,
      datos.impresora,
      datos.material,
      datos.color,
      datos.cantidad,
      datos.gramos,
      datos.duracionMinutos,
      datos.resultado,
      datos.observaciones,
      id
    );

  if (resultado.changes === 0) {
    throw new Error(
      "No se encontró la impresión."
    );
  }

  return obtenerImpresionPorId(id);
}

function eliminarImpresion(id) {
  const resultado = db
    .prepare(`
      DELETE FROM impresiones
      WHERE id = ?
    `)
    .run(Number(id));

  return resultado.changes > 0;
}

module.exports = {
  obtenerImpresiones,
  obtenerImpresionPorId,
  obtenerPedidosDisponibles,
  crearImpresion,
  editarImpresion,
  eliminarImpresion,
};