const db = require("./database.cjs");
const { app } = require("electron");
const path = require("path");
const fs = require("fs");

const CONFIGURACION_PREDETERMINADA = {
  nombre: "Skylab3D",
  subtitulo: "Diseño e impresión 3D",
  telefono: "",
  instagram: "",
  email: "",
  direccion: "",
  texto_pdf: "Gracias por confiar en Skylab3D.",
  logo_path: "",
  configuracion_inicial_completada: 0,
};

function convertirLogoADataUrl(logoPath) {
  if (!logoPath || !fs.existsSync(logoPath)) {
    return "";
  }

  try {
    const extension = path
      .extname(logoPath)
      .toLowerCase();

    const tipos = {
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
    };

    const mime = tipos[extension];

    if (!mime) {
      return "";
    }

    const contenido = fs.readFileSync(logoPath);

    return `data:${mime};base64,${contenido.toString(
      "base64"
    )}`;
  } catch (error) {
    console.error("No se pudo leer el logo:", error);
    return "";
  }
}

function normalizarConfiguracion(configuracion) {
  const datos = {
    ...CONFIGURACION_PREDETERMINADA,
    ...(configuracion || {}),
  };

  return {
    ...datos,
    configuracion_inicial_completada: Number(
      datos.configuracion_inicial_completada
    ),
    logo_data_url: convertirLogoADataUrl(
      datos.logo_path
    ),
  };
}

function obtenerConfiguracion() {
  const configuracion = db
    .prepare(`
      SELECT *
      FROM configuracion
      WHERE id = 1
    `)
    .get();

  return normalizarConfiguracion(configuracion);
}

function guardarConfiguracion(datos) {
  const configuracionActual =
    obtenerConfiguracion();

  const nombre =
    String(datos?.nombre || "").trim() ||
    CONFIGURACION_PREDETERMINADA.nombre;

  const configuracion = {
    nombre,

    subtitulo:
      String(datos?.subtitulo || "").trim() ||
      CONFIGURACION_PREDETERMINADA.subtitulo,

    telefono: String(
      datos?.telefono || ""
    ).trim(),

    instagram: String(
      datos?.instagram || ""
    ).trim(),

    email: String(
      datos?.email || ""
    ).trim(),

    direccion: String(
      datos?.direccion || ""
    ).trim(),

    texto_pdf:
      String(datos?.texto_pdf || "").trim() ||
      `Gracias por confiar en ${nombre}.`,

    logo_path:
      datos?.logo_path !== undefined
        ? String(datos.logo_path || "")
        : configuracionActual.logo_path,

    configuracion_inicial_completada: 1,
  };

  db.prepare(`
    UPDATE configuracion
    SET
      nombre = ?,
      subtitulo = ?,
      telefono = ?,
      instagram = ?,
      email = ?,
      direccion = ?,
      texto_pdf = ?,
      logo_path = ?,
      configuracion_inicial_completada = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    configuracion.nombre,
    configuracion.subtitulo,
    configuracion.telefono,
    configuracion.instagram,
    configuracion.email,
    configuracion.direccion,
    configuracion.texto_pdf,
    configuracion.logo_path,
    configuracion.configuracion_inicial_completada
  );

  return obtenerConfiguracion();
}

function copiarLogo(rutaOrigen) {
  if (!rutaOrigen || !fs.existsSync(rutaOrigen)) {
    throw new Error(
      "No se encontró el archivo seleccionado."
    );
  }

  const extension = path
    .extname(rutaOrigen)
    .toLowerCase();

  if (
    ![
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
    ].includes(extension)
  ) {
    throw new Error(
      "El logo debe ser una imagen PNG, JPG, JPEG o WEBP."
    );
  }

  const carpetaBranding = path.join(
    app.getPath("userData"),
    "branding"
  );

  fs.mkdirSync(carpetaBranding, {
    recursive: true,
  });

  const rutaDestino = path.join(
    carpetaBranding,
    `logo${extension}`
  );

  for (const archivo of fs.readdirSync(
    carpetaBranding
  )) {
    if (archivo.startsWith("logo.")) {
      try {
        fs.unlinkSync(
          path.join(
            carpetaBranding,
            archivo
          )
        );
      } catch {
        // No interrumpimos la selección del logo.
      }
    }
  }

  fs.copyFileSync(
    rutaOrigen,
    rutaDestino
  );

  db.prepare(`
    UPDATE configuracion
    SET
      logo_path = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(rutaDestino);

  return obtenerConfiguracion();
}

function quitarLogo() {
  const configuracion =
    obtenerConfiguracion();

  if (
    configuracion.logo_path &&
    fs.existsSync(configuracion.logo_path)
  ) {
    try {
      fs.unlinkSync(
        configuracion.logo_path
      );
    } catch (error) {
      console.error(
        "No se pudo eliminar el logo:",
        error
      );
    }
  }

  db.prepare(`
    UPDATE configuracion
    SET
      logo_path = '',
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run();

  return obtenerConfiguracion();
}

function restablecerConfiguracion() {
  db.prepare(`
    UPDATE configuracion
    SET
      nombre = ?,
      subtitulo = ?,
      telefono = ?,
      instagram = ?,
      email = ?,
      direccion = ?,
      texto_pdf = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    CONFIGURACION_PREDETERMINADA.nombre,
    CONFIGURACION_PREDETERMINADA.subtitulo,
    CONFIGURACION_PREDETERMINADA.telefono,
    CONFIGURACION_PREDETERMINADA.instagram,
    CONFIGURACION_PREDETERMINADA.email,
    CONFIGURACION_PREDETERMINADA.direccion,
    CONFIGURACION_PREDETERMINADA.texto_pdf
  );

  return obtenerConfiguracion();
}

module.exports = {
  obtenerConfiguracion,
  guardarConfiguracion,
  copiarLogo,
  quitarLogo,
  restablecerConfiguracion,
};
