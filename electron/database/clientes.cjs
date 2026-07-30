const db = require("./database.cjs");

function obtenerClientes() {
  return db.prepare(`
    SELECT *
    FROM clientes
    ORDER BY id DESC
  `).all();
}

function crearCliente(cliente) {
  const stmt = db.prepare(`
    INSERT INTO clientes (nombre, telefono, email, instagram)
    VALUES (?, ?, ?, ?)
  `);

  const resultado = stmt.run(
    cliente.nombre.trim(),
    cliente.telefono || "",
    cliente.email || "",
    cliente.instagram || ""
  );

  return {
    id: Number(resultado.lastInsertRowid),
    nombre: cliente.nombre.trim(),
    telefono: cliente.telefono || "",
    email: cliente.email || "",
    instagram: cliente.instagram || "",
  };
}

function editarCliente(cliente) {
  const stmt = db.prepare(`
    UPDATE clientes
    SET nombre = ?,
        telefono = ?,
        email = ?,
        instagram = ?
    WHERE id = ?
  `);

  stmt.run(
    cliente.nombre.trim(),
    cliente.telefono || "",
    cliente.email || "",
    cliente.instagram || "",
    cliente.id
  );

  return {
    id: cliente.id,
    nombre: cliente.nombre.trim(),
    telefono: cliente.telefono || "",
    email: cliente.email || "",
    instagram: cliente.instagram || "",
  };
}

function eliminarCliente(id) {
  const resultado = db
    .prepare("DELETE FROM clientes WHERE id = ?")
    .run(id);

  return resultado.changes > 0;
}

module.exports = {
  obtenerClientes,
  crearCliente,
  editarCliente,
  eliminarCliente,
};