const db = require("./database.cjs");

function normalizarCliente(cliente) {
  return {
    nombre: String(cliente?.nombre || "").trim(),
    telefono: String(cliente?.telefono || "").trim(),
  };
}

function validarCliente(cliente) {
  if (!cliente.nombre) {
    throw new Error("El nombre es obligatorio.");
  }

  if (!cliente.telefono) {
    throw new Error("El teléfono es obligatorio.");
  }

  const telefonoValido = /^[0-9+\-()\s]+$/.test(cliente.telefono);

  if (!telefonoValido) {
    throw new Error(
      "El teléfono solo puede contener números, espacios, guiones, paréntesis y el signo +."
    );
  }
}

function obtenerClientes() {
  return db
    .prepare(`
      SELECT
        id,
        nombre,
        telefono,
        created_at
      FROM clientes
      ORDER BY id DESC
    `)
    .all();
}

function crearCliente(cliente) {
  const datos = normalizarCliente(cliente);

  validarCliente(datos);

  const resultado = db
    .prepare(`
      INSERT INTO clientes (
        nombre,
        telefono,
        email,
        instagram
      )
      VALUES (?, ?, '', '')
    `)
    .run(datos.nombre, datos.telefono);

  return {
    id: Number(resultado.lastInsertRowid),
    nombre: datos.nombre,
    telefono: datos.telefono,
  };
}

function editarCliente(cliente) {
  const id = Number(cliente?.id);
  const datos = normalizarCliente(cliente);

  if (!id) {
    throw new Error("El cliente no es válido.");
  }

  validarCliente(datos);

  const resultado = db
    .prepare(`
      UPDATE clientes
      SET
        nombre = ?,
        telefono = ?
      WHERE id = ?
    `)
    .run(datos.nombre, datos.telefono, id);

  if (resultado.changes === 0) {
    throw new Error("No se encontró el cliente.");
  }

  return {
    id,
    nombre: datos.nombre,
    telefono: datos.telefono,
  };
}

function eliminarCliente(id) {
  const resultado = db
    .prepare(`
      DELETE FROM clientes
      WHERE id = ?
    `)
    .run(Number(id));

  return resultado.changes > 0;
}

module.exports = {
  obtenerClientes,
  crearCliente,
  editarCliente,
  eliminarCliente,
};