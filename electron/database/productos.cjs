const db = require("./database.cjs");

function normalizarProducto(producto) {
  return {
    nombre: String(producto.nombre || "").trim(),
    categoria: String(producto.categoria || "").trim(),
    descripcion: String(producto.descripcion || "").trim(),
    precio: Number(producto.precio) || 0,
    activo: producto.activo === false ? 0 : 1,
  };
}

function obtenerProductos() {
  return db
    .prepare(`
      SELECT
        id,
        nombre,
        categoria,
        descripcion,
        precio,
        activo,
        created_at,
        updated_at
      FROM productos
      ORDER BY nombre COLLATE NOCASE ASC
    `)
    .all();
}

function obtenerProductosActivos() {
  return db
    .prepare(`
      SELECT
        id,
        nombre,
        categoria,
        descripcion,
        precio,
        activo
      FROM productos
      WHERE activo = 1
      ORDER BY nombre COLLATE NOCASE ASC
    `)
    .all();
}

function obtenerProductoPorId(id) {
  return db
    .prepare(`
      SELECT
        id,
        nombre,
        categoria,
        descripcion,
        precio,
        activo,
        created_at,
        updated_at
      FROM productos
      WHERE id = ?
    `)
    .get(id);
}

function crearProducto(producto) {
  const datos = normalizarProducto(producto);

  if (!datos.nombre) {
    throw new Error("El nombre del producto es obligatorio.");
  }

  if (datos.precio < 0) {
    throw new Error("El precio no puede ser negativo.");
  }

  const resultado = db
    .prepare(`
      INSERT INTO productos (
        nombre,
        categoria,
        descripcion,
        precio,
        activo
      )
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(
      datos.nombre,
      datos.categoria,
      datos.descripcion,
      datos.precio,
      datos.activo
    );

  return obtenerProductoPorId(Number(resultado.lastInsertRowid));
}

function editarProducto(producto) {
  const id = Number(producto.id);
  const datos = normalizarProducto(producto);

  if (!id) {
    throw new Error("El producto no es válido.");
  }

  if (!datos.nombre) {
    throw new Error("El nombre del producto es obligatorio.");
  }

  if (datos.precio < 0) {
    throw new Error("El precio no puede ser negativo.");
  }

  const resultado = db
    .prepare(`
      UPDATE productos
      SET
        nombre = ?,
        categoria = ?,
        descripcion = ?,
        precio = ?,
        activo = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    .run(
      datos.nombre,
      datos.categoria,
      datos.descripcion,
      datos.precio,
      datos.activo,
      id
    );

  if (resultado.changes === 0) {
    throw new Error("No se encontró el producto.");
  }

  return obtenerProductoPorId(id);
}

function cambiarEstadoProducto(id, activo) {
  const resultado = db
    .prepare(`
      UPDATE productos
      SET
        activo = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    .run(activo ? 1 : 0, Number(id));

  if (resultado.changes === 0) {
    throw new Error("No se encontró el producto.");
  }

  return obtenerProductoPorId(Number(id));
}

function eliminarProducto(id) {
  const resultado = db
    .prepare(`
      DELETE FROM productos
      WHERE id = ?
    `)
    .run(Number(id));

  return resultado.changes > 0;
}

module.exports = {
  obtenerProductos,
  obtenerProductosActivos,
  obtenerProductoPorId,
  crearProducto,
  editarProducto,
  cambiarEstadoProducto,
  eliminarProducto,
};