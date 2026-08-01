const Database = require("better-sqlite3");
const { app } = require("electron");
const path = require("path");
const fs = require("fs");

const dbFolder = path.join(
  app.getPath("userData"),
  "database"
);

if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

const dbPath = path.join(
  dbFolder,
  "skylab3d.db"
);

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

db.prepare(`
  CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    telefono TEXT,
    email TEXT,
    instagram TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    categoria TEXT,
    descripcion TEXT,
    precio REAL NOT NULL DEFAULT 0,
    activo INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS presupuestos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero INTEGER NOT NULL UNIQUE,
    cliente_id INTEGER NOT NULL,
    fecha TEXT NOT NULL,
    validez_dias INTEGER NOT NULL DEFAULT 7,
    estado TEXT NOT NULL DEFAULT 'Pendiente',
    observaciones TEXT,
    subtotal REAL NOT NULL DEFAULT 0,
    descuento REAL NOT NULL DEFAULT 0,
    envio REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id)
      REFERENCES clientes(id)
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS presupuesto_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    presupuesto_id INTEGER NOT NULL,
    descripcion TEXT NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (presupuesto_id)
      REFERENCES presupuestos(id)
      ON DELETE CASCADE
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero INTEGER NOT NULL UNIQUE,
    presupuesto_id INTEGER UNIQUE,
    cliente_id INTEGER NOT NULL,
    fecha TEXT NOT NULL,
    fecha_entrega TEXT,
    estado TEXT NOT NULL DEFAULT 'Pendiente',
    observaciones TEXT,
    subtotal REAL NOT NULL DEFAULT 0,
    descuento REAL NOT NULL DEFAULT 0,
    envio REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (presupuesto_id)
      REFERENCES presupuestos(id)
      ON DELETE SET NULL,
    FOREIGN KEY (cliente_id)
      REFERENCES clientes(id)
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS pedido_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id INTEGER NOT NULL,
    descripcion TEXT NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (pedido_id)
      REFERENCES pedidos(id)
      ON DELETE CASCADE
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS impresiones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id INTEGER,
    fecha TEXT NOT NULL,
    pieza TEXT NOT NULL,
    impresora TEXT,
    material TEXT,
    color TEXT,
    cantidad INTEGER NOT NULL DEFAULT 1,
    gramos REAL NOT NULL DEFAULT 0,
    duracion_minutos INTEGER NOT NULL DEFAULT 0,
    resultado TEXT NOT NULL DEFAULT 'Exitosa',
    observaciones TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pedido_id)
      REFERENCES pedidos(id)
      ON DELETE SET NULL
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS configuracion (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    nombre TEXT NOT NULL DEFAULT 'Skylab3D',
    subtitulo TEXT NOT NULL DEFAULT 'Diseño e impresión 3D',
    telefono TEXT NOT NULL DEFAULT '',
    instagram TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    direccion TEXT NOT NULL DEFAULT '',
    texto_pdf TEXT NOT NULL DEFAULT 'Gracias por confiar en Skylab3D.',
    logo_path TEXT NOT NULL DEFAULT '',
    configuracion_inicial_completada INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

const columnasConfiguracion = db
  .prepare(`
    PRAGMA table_info(configuracion)
  `)
  .all();

const tieneColumnaConfiguracionInicial =
  columnasConfiguracion.some(
    (columna) =>
      columna.name ===
      "configuracion_inicial_completada"
  );

if (!tieneColumnaConfiguracionInicial) {
  db.prepare(`
    ALTER TABLE configuracion
    ADD COLUMN configuracion_inicial_completada
      INTEGER NOT NULL DEFAULT 0
  `).run();
}

db.prepare(`
  INSERT OR IGNORE INTO configuracion (
    id,
    nombre,
    subtitulo,
    telefono,
    instagram,
    email,
    direccion,
    texto_pdf,
    logo_path,
    configuracion_inicial_completada
  )
  VALUES (
    1,
    'Skylab3D',
    'Diseño e impresión 3D',
    '',
    '',
    '',
    '',
    'Gracias por confiar en Skylab3D.',
    '',
    0
  )
`).run();

module.exports = db;
