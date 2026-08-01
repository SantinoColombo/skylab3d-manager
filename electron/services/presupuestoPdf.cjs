const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");
const fs = require("fs");

const TAMANO_PAGINA = [595.28, 841.89];

const MARGEN = 42;
const ANCHO_CONTENIDO = 511;
const LIMITE_INFERIOR = 82;

const COLORES = {
  azul: rgb(0.12, 0.35, 0.72),
  azulSuave: rgb(0.92, 0.95, 1),
  azulLinea: rgb(0.78, 0.85, 0.96),
  oscuro: rgb(0.09, 0.12, 0.18),
  grisTexto: rgb(0.36, 0.4, 0.47),
  grisMedio: rgb(0.61, 0.65, 0.71),
  grisBorde: rgb(0.84, 0.87, 0.91),
  grisFondo: rgb(0.97, 0.98, 0.99),
  blanco: rgb(1, 1, 1),
  verde: rgb(0.08, 0.52, 0.35),
};


const CONFIGURACION_PREDETERMINADA = {
  nombre: "Skylab3D",
  subtitulo: "Diseño e impresión 3D",
  telefono: "",
  instagram: "",
  email: "",
  direccion: "",
  texto_pdf: "Gracias por confiar en Skylab3D.",
  logo_path: "",
};

function normalizarConfiguracion(configuracion) {
  const datos = {
    ...CONFIGURACION_PREDETERMINADA,
    ...(configuracion || {}),
  };

  const nombre =
    String(datos.nombre || "").trim() ||
    CONFIGURACION_PREDETERMINADA.nombre;

  return {
    nombre,
    subtitulo:
      String(datos.subtitulo || "").trim() ||
      CONFIGURACION_PREDETERMINADA.subtitulo,
    telefono: String(datos.telefono || "").trim(),
    instagram: String(datos.instagram || "").trim(),
    email: String(datos.email || "").trim(),
    direccion: String(datos.direccion || "").trim(),
    texto_pdf:
      String(datos.texto_pdf || "").trim() ||
      `Gracias por confiar en ${nombre}.`,
    logo_path: String(datos.logo_path || "").trim(),
  };
}

function construirContacto(configuracion) {
  return [
    configuracion.telefono
      ? `Tel: ${configuracion.telefono}`
      : "",
    configuracion.instagram
      ? `Instagram: ${configuracion.instagram}`
      : "",
    configuracion.email
      ? `Email: ${configuracion.email}`
      : "",
    configuracion.direccion
      ? `Dirección: ${configuracion.direccion}`
      : "",
  ]
    .filter(Boolean)
    .join("  ·  ");
}

async function cargarLogo(documento, configuracion) {
  const ruta = configuracion.logo_path;

  if (!ruta || !fs.existsSync(ruta)) {
    return null;
  }

  try {
    const extension = ruta
      .split(".")
      .pop()
      .toLowerCase();

    const bytes = fs.readFileSync(ruta);

    if (extension === "png") {
      return await documento.embedPng(bytes);
    }

    if (
      extension === "jpg" ||
      extension === "jpeg"
    ) {
      return await documento.embedJpg(bytes);
    }

    return null;
  } catch (error) {
    console.error(
      "No se pudo agregar el logo al PDF:",
      error
    );

    return null;
  }
}

function convertirNumero(valor) {
  const numero = Number(valor);

  return Number.isFinite(numero) ? numero : 0;
}

function formatearDinero(valor) {
  const numero = convertirNumero(valor);

  const importe = numero.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `$ ${importe}`;
}

function formatearFecha(fecha) {
  if (!fecha) return "-";

  const fechaLimpia = String(fecha).split("T")[0];
  const partes = fechaLimpia.split("-");

  if (partes.length !== 3) {
    return String(fecha);
  }

  const [anio, mes, dia] = partes;

  return `${dia}/${mes}/${anio}`;
}

function obtenerAnchoTexto(texto, fuente, tamano) {
  return fuente.widthOfTextAtSize(String(texto), tamano);
}

function dibujarTextoDerecha({
  pagina,
  texto,
  derecha,
  y,
  size,
  font,
  color,
}) {
  const contenido = String(texto);
  const ancho = obtenerAnchoTexto(contenido, font, size);

  pagina.drawText(contenido, {
    x: derecha - ancho,
    y,
    size,
    font,
    color,
  });
}

function dibujarTextoCentrado({
  pagina,
  texto,
  centroX,
  y,
  size,
  font,
  color,
}) {
  const contenido = String(texto);
  const ancho = obtenerAnchoTexto(contenido, font, size);

  pagina.drawText(contenido, {
    x: centroX - ancho / 2,
    y,
    size,
    font,
    color,
  });
}

function dividirTexto(texto, fuente, tamano, anchoMaximo) {
  const contenido = String(texto || "").trim();

  if (!contenido) {
    return [];
  }

  const palabras = contenido.split(/\s+/);
  const lineas = [];
  let lineaActual = "";

  palabras.forEach((palabra) => {
    const candidata = lineaActual
      ? `${lineaActual} ${palabra}`
      : palabra;

    if (
      obtenerAnchoTexto(
        candidata,
        fuente,
        tamano
      ) <= anchoMaximo
    ) {
      lineaActual = candidata;
      return;
    }

    if (lineaActual) {
      lineas.push(lineaActual);
    }

    if (
      obtenerAnchoTexto(
        palabra,
        fuente,
        tamano
      ) <= anchoMaximo
    ) {
      lineaActual = palabra;
      return;
    }

    let fragmento = "";

    for (const caracter of palabra) {
      const prueba = `${fragmento}${caracter}`;

      if (
        obtenerAnchoTexto(
          prueba,
          fuente,
          tamano
        ) <= anchoMaximo
      ) {
        fragmento = prueba;
      } else {
        if (fragmento) {
          lineas.push(fragmento);
        }

        fragmento = caracter;
      }
    }

    lineaActual = fragmento;
  });

  if (lineaActual) {
    lineas.push(lineaActual);
  }

  return lineas;
}

function dibujarTextoEnLineas({
  pagina,
  texto,
  x,
  y,
  anchoMaximo,
  size,
  font,
  color,
  lineHeight,
  maximoLineas = null,
}) {
  let lineas = dividirTexto(
    texto,
    font,
    size,
    anchoMaximo
  );

  if (
    maximoLineas &&
    lineas.length > maximoLineas
  ) {
    lineas = lineas.slice(0, maximoLineas);

    let ultimaLinea =
      lineas[lineas.length - 1] || "";

    while (
      ultimaLinea.length > 0 &&
      obtenerAnchoTexto(
        `${ultimaLinea}...`,
        font,
        size
      ) > anchoMaximo
    ) {
      ultimaLinea = ultimaLinea.slice(0, -1);
    }

    lineas[lineas.length - 1] =
      `${ultimaLinea}...`;
  }

  lineas.forEach((linea, indice) => {
    pagina.drawText(linea, {
      x,
      y: y - indice * lineHeight,
      size,
      font,
      color,
    });
  });

  return lineas;
}

function dibujarEncabezado({
  pagina,
  presupuesto,
  configuracion,
  logo,
  fuenteNormal,
  fuenteNegrita,
}) {
  const { width, height } = pagina.getSize();

  pagina.drawRectangle({
    x: 0,
    y: height - 8,
    width,
    height: 8,
    color: COLORES.azul,
  });

  let textoX = MARGEN;

  if (logo) {
    const maxAncho = 50;
    const maxAlto = 50;

    const escala = Math.min(
      maxAncho / logo.width,
      maxAlto / logo.height
    );

    const anchoLogo = logo.width * escala;
    const altoLogo = logo.height * escala;

    pagina.drawImage(logo, {
      x: MARGEN,
      y: height - 87,
      width: anchoLogo,
      height: altoLogo,
    });

    textoX = MARGEN + 64;
  }

  const nombre = configuracion.nombre;
  let tamanoNombre = 22;

  while (
    tamanoNombre > 14 &&
    obtenerAnchoTexto(
      nombre,
      fuenteNegrita,
      tamanoNombre
    ) > 275
  ) {
    tamanoNombre -= 1;
  }

  pagina.drawText(nombre, {
    x: textoX,
    y: height - 54,
    size: tamanoNombre,
    font: fuenteNegrita,
    color: COLORES.oscuro,
  });

  pagina.drawText(configuracion.subtitulo, {
    x: textoX,
    y: height - 73,
    size: 9.5,
    font: fuenteNormal,
    color: COLORES.grisTexto,
  });

  const contacto = construirContacto(
    configuracion
  );

  if (contacto) {
    dibujarTextoEnLineas({
      pagina,
      texto: contacto,
      x: textoX,
      y: height - 91,
      anchoMaximo: 300,
      size: 7.5,
      font: fuenteNormal,
      color: COLORES.grisMedio,
      lineHeight: 9,
      maximoLineas: 2,
    });
  }

  const cajaX = width - MARGEN - 190;
  const cajaY = height - 100;
  const cajaAncho = 190;
  const cajaAlto = 68;

  pagina.drawRectangle({
    x: cajaX,
    y: cajaY,
    width: cajaAncho,
    height: cajaAlto,
    color: COLORES.blanco,
    borderColor: COLORES.grisBorde,
    borderWidth: 0.8,
  });

  pagina.drawRectangle({
    x: cajaX,
    y: cajaY + cajaAlto - 22,
    width: cajaAncho,
    height: 22,
    color: COLORES.azulSuave,
  });

  pagina.drawText("PRESUPUESTO", {
    x: cajaX + 12,
    y: cajaY + cajaAlto - 15,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.azul,
  });

  dibujarTextoDerecha({
    pagina,
    texto: `N° ${String(
      presupuesto.numero || 0
    ).padStart(5, "0")}`,
    derecha: cajaX + cajaAncho - 12,
    y: cajaY + cajaAlto - 15,
    size: 9,
    font: fuenteNegrita,
    color: COLORES.oscuro,
  });

  pagina.drawText("Fecha", {
    x: cajaX + 12,
    y: cajaY + 25,
    size: 8,
    font: fuenteNormal,
    color: COLORES.grisTexto,
  });

  dibujarTextoDerecha({
    pagina,
    texto: formatearFecha(
      presupuesto.fecha
    ),
    derecha: cajaX + cajaAncho - 12,
    y: cajaY + 25,
    size: 8.5,
    font: fuenteNegrita,
    color: COLORES.oscuro,
  });

  pagina.drawText("Validez", {
    x: cajaX + 12,
    y: cajaY + 10,
    size: 8,
    font: fuenteNormal,
    color: COLORES.grisTexto,
  });

  dibujarTextoDerecha({
    pagina,
    texto: `${presupuesto.validez_dias || 0} días`,
    derecha: cajaX + cajaAncho - 12,
    y: cajaY + 10,
    size: 8.5,
    font: fuenteNegrita,
    color: COLORES.oscuro,
  });

  pagina.drawLine({
    start: {
      x: MARGEN,
      y: height - 120,
    },
    end: {
      x: width - MARGEN,
      y: height - 120,
    },
    thickness: 0.8,
    color: COLORES.grisBorde,
  });
}

function dibujarPiePagina({
  pagina,
  numeroPagina,
  totalPaginas,
  configuracion,
  fuenteNormal,
  fuenteNegrita,
}) {
  const { width } = pagina.getSize();

  pagina.drawLine({
    start: {
      x: MARGEN,
      y: 50,
    },
    end: {
      x: width - MARGEN,
      y: 50,
    },
    thickness: 0.7,
    color: COLORES.grisBorde,
  });

  const textoFinal =
    configuracion.texto_pdf ||
    `Gracias por confiar en ${configuracion.nombre}.`;

  dibujarTextoEnLineas({
    pagina,
    texto: textoFinal,
    x: MARGEN,
    y: 31,
    anchoMaximo: 350,
    size: 8.5,
    font: fuenteNegrita,
    color: COLORES.azul,
    lineHeight: 10,
    maximoLineas: 2,
  });

  dibujarTextoDerecha({
    pagina,
    texto: `Página ${numeroPagina} de ${totalPaginas}`,
    derecha: width - MARGEN,
    y: 31,
    size: 8,
    font: fuenteNormal,
    color: COLORES.grisTexto,
  });

  pagina.drawText(
    "Este documento corresponde a un presupuesto y no constituye una factura.",
    {
      x: MARGEN,
      y: 16,
      size: 7,
      font: fuenteNormal,
      color: COLORES.grisMedio,
    }
  );
}

function dibujarTarjetaCliente({
  pagina,
  presupuesto,
  y,
  fuenteNormal,
  fuenteNegrita,
}) {
  const alto = 76;

  pagina.drawRectangle({
    x: MARGEN,
    y: y - alto,
    width: ANCHO_CONTENIDO,
    height: alto,
    color: COLORES.blanco,
    borderColor: COLORES.grisBorde,
    borderWidth: 0.8,
  });

  pagina.drawRectangle({
    x: MARGEN,
    y: y - alto,
    width: 4,
    height: alto,
    color: COLORES.azul,
  });

  pagina.drawText("CLIENTE", {
    x: MARGEN + 17,
    y: y - 21,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.azul,
  });

  pagina.drawText(
    String(
      presupuesto.cliente_nombre ||
        "Cliente no especificado"
    ),
    {
      x: MARGEN + 17,
      y: y - 43,
      size: 14,
      font: fuenteNegrita,
      color: COLORES.oscuro,
    }
  );

  pagina.drawText(
    presupuesto.cliente_telefono
      ? `Teléfono: ${presupuesto.cliente_telefono}`
      : "Teléfono: -",
    {
      x: MARGEN + 17,
      y: y - 62,
      size: 9,
      font: fuenteNormal,
      color: COLORES.grisTexto,
    }
  );

  return y - alto - 22;
}

function dibujarTituloSeccion({
  pagina,
  texto,
  y,
  fuenteNegrita,
}) {
  pagina.drawText(texto, {
    x: MARGEN,
    y,
    size: 8.5,
    font: fuenteNegrita,
    color: COLORES.grisTexto,
  });

  pagina.drawLine({
    start: {
      x: MARGEN,
      y: y - 8,
    },
    end: {
      x: MARGEN + ANCHO_CONTENIDO,
      y: y - 8,
    },
    thickness: 0.7,
    color: COLORES.grisBorde,
  });

  return y - 20;
}

function dibujarEncabezadoTabla({
  pagina,
  y,
  fuenteNegrita,
}) {
  const alto = 30;

  const columnas = {
    descripcionX: MARGEN + 12,
    descripcionAncho: 245,
    cantidadCentro: 350,
    unitarioDerecha: 458,
    totalDerecha: 541,
  };

  pagina.drawRectangle({
    x: MARGEN,
    y: y - alto,
    width: ANCHO_CONTENIDO,
    height: alto,
    color: COLORES.oscuro,
  });

  pagina.drawText("DESCRIPCIÓN", {
    x: columnas.descripcionX,
    y: y - 19,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  dibujarTextoCentrado({
    pagina,
    texto: "CANT.",
    centroX: columnas.cantidadCentro,
    y: y - 19,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  dibujarTextoDerecha({
    pagina,
    texto: "UNITARIO",
    derecha: columnas.unitarioDerecha,
    y: y - 19,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  dibujarTextoDerecha({
    pagina,
    texto: "TOTAL",
    derecha: columnas.totalDerecha,
    y: y - 19,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  return {
    y: y - alto,
    columnas,
  };
}

function calcularAlturaFila(
  item,
  fuenteNormal,
  anchoDescripcion
) {
  const lineas = dividirTexto(
    item.descripcion || "-",
    fuenteNormal,
    8.5,
    anchoDescripcion
  );

  const cantidadLineas = Math.max(
    lineas.length,
    1
  );

  return Math.max(
    34,
    17 + cantidadLineas * 11
  );
}

function dibujarFilaProducto({
  pagina,
  item,
  indice,
  y,
  columnas,
  fuenteNormal,
  fuenteNegrita,
}) {
  const altoFila = calcularAlturaFila(
    item,
    fuenteNormal,
    columnas.descripcionAncho
  );

  if (indice % 2 === 0) {
    pagina.drawRectangle({
      x: MARGEN,
      y: y - altoFila,
      width: ANCHO_CONTENIDO,
      height: altoFila,
      color: COLORES.grisFondo,
    });
  }

  pagina.drawLine({
    start: {
      x: MARGEN,
      y: y - altoFila,
    },
    end: {
      x: MARGEN + ANCHO_CONTENIDO,
      y: y - altoFila,
    },
    thickness: 0.45,
    color: COLORES.grisBorde,
  });

  dibujarTextoEnLineas({
    pagina,
    texto: item.descripcion || "-",
    x: columnas.descripcionX,
    y: y - 16,
    anchoMaximo: columnas.descripcionAncho,
    size: 8.5,
    font: fuenteNormal,
    color: COLORES.oscuro,
    lineHeight: 11,
  });

  dibujarTextoCentrado({
    pagina,
    texto: String(
      convertirNumero(item.cantidad)
    ),
    centroX: columnas.cantidadCentro,
    y: y - 20,
    size: 8.5,
    font: fuenteNormal,
    color: COLORES.oscuro,
  });

  dibujarTextoDerecha({
    pagina,
    texto: formatearDinero(
      item.precio_unitario
    ),
    derecha: columnas.unitarioDerecha,
    y: y - 20,
    size: 8.2,
    font: fuenteNormal,
    color: COLORES.grisTexto,
  });

  dibujarTextoDerecha({
    pagina,
    texto: formatearDinero(item.total),
    derecha: columnas.totalDerecha,
    y: y - 20,
    size: 8.5,
    font: fuenteNegrita,
    color: COLORES.oscuro,
  });

  return y - altoFila;
}

function obtenerAlturaTotales(presupuesto) {
  const descuento = convertirNumero(
    presupuesto.descuento
  );

  const envio = convertirNumero(
    presupuesto.envio
  );

  let filas = 1;

  if (descuento > 0) {
    filas += 1;
  }

  if (envio > 0) {
    filas += 1;
  }

  return 44 + filas * 23 + 50;
}

function dibujarTotales({
  pagina,
  presupuesto,
  y,
  fuenteNormal,
  fuenteNegrita,
}) {
  const subtotal = convertirNumero(
    presupuesto.subtotal
  );

  const descuento = convertirNumero(
    presupuesto.descuento
  );

  const envio = convertirNumero(
    presupuesto.envio
  );

  const total = convertirNumero(
    presupuesto.total
  );

  const x = 322;
  const ancho = 231;
  const alto = obtenerAlturaTotales(
    presupuesto
  );

  pagina.drawRectangle({
    x,
    y: y - alto,
    width: ancho,
    height: alto,
    color: COLORES.blanco,
    borderColor: COLORES.grisBorde,
    borderWidth: 0.8,
  });

  pagina.drawText("RESUMEN", {
    x: x + 16,
    y: y - 21,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.azul,
  });

  let filaY = y - 47;

  const dibujarFila = ({
    etiqueta,
    valor,
    colorValor = COLORES.oscuro,
    prefijo = "",
  }) => {
    pagina.drawText(etiqueta, {
      x: x + 16,
      y: filaY,
      size: 9,
      font: fuenteNormal,
      color: COLORES.grisTexto,
    });

    dibujarTextoDerecha({
      pagina,
      texto: `${prefijo}${formatearDinero(valor)}`,
      derecha: x + ancho - 16,
      y: filaY,
      size: 9,
      font: fuenteNegrita,
      color: colorValor,
    });

    filaY -= 23;
  };

  dibujarFila({
    etiqueta: "Subtotal",
    valor: subtotal,
  });

  if (descuento > 0) {
    dibujarFila({
      etiqueta: "Descuento",
      valor: descuento,
      colorValor: COLORES.verde,
      prefijo: "- ",
    });
  }

  if (envio > 0) {
    dibujarFila({
      etiqueta: "Envío",
      valor: envio,
    });
  }

  const totalY = y - alto;

  pagina.drawRectangle({
    x,
    y: totalY,
    width: ancho,
    height: 50,
    color: COLORES.azul,
  });

  pagina.drawText("TOTAL", {
    x: x + 16,
    y: totalY + 19,
    size: 10,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  dibujarTextoDerecha({
    pagina,
    texto: formatearDinero(total),
    derecha: x + ancho - 16,
    y: totalY + 17,
    size: 13,
    font: fuenteNegrita,
    color: COLORES.blanco,
  });

  return y - alto;
}

function obtenerAlturaObservaciones(
  observaciones,
  fuenteNormal
) {
  const lineas = dividirTexto(
    observaciones,
    fuenteNormal,
    8.5,
    ANCHO_CONTENIDO - 32
  );

  return 42 + Math.max(lineas.length, 1) * 12;
}

function dibujarObservaciones({
  pagina,
  observaciones,
  y,
  fuenteNormal,
  fuenteNegrita,
}) {
  const contenido = String(
    observaciones || ""
  ).trim();

  if (!contenido) {
    return y;
  }

  const alto = obtenerAlturaObservaciones(
    contenido,
    fuenteNormal
  );

  pagina.drawRectangle({
    x: MARGEN,
    y: y - alto,
    width: ANCHO_CONTENIDO,
    height: alto,
    color: COLORES.azulSuave,
    borderColor: COLORES.azulLinea,
    borderWidth: 0.8,
  });

  pagina.drawText("OBSERVACIONES", {
    x: MARGEN + 16,
    y: y - 21,
    size: 8,
    font: fuenteNegrita,
    color: COLORES.azul,
  });

  dibujarTextoEnLineas({
    pagina,
    texto: contenido,
    x: MARGEN + 16,
    y: y - 42,
    anchoMaximo: ANCHO_CONTENIDO - 32,
    size: 8.5,
    font: fuenteNormal,
    color: COLORES.grisTexto,
    lineHeight: 12,
  });

  return y - alto;
}

async function generarPresupuestoPdf(
  presupuesto,
  configuracionRecibida = {}
) {
  const documento = await PDFDocument.create();

  const configuracion = normalizarConfiguracion(
    configuracionRecibida
  );

  const logo = await cargarLogo(
    documento,
    configuracion
  );

  const fuenteNormal = await documento.embedFont(
    StandardFonts.Helvetica
  );

  const fuenteNegrita = await documento.embedFont(
    StandardFonts.HelveticaBold
  );

  const paginas = [];

  function crearPagina({
    mostrarCliente = false,
  } = {}) {
    const pagina = documento.addPage(
      TAMANO_PAGINA
    );

    paginas.push(pagina);

    dibujarEncabezado({
      pagina,
      presupuesto,
      configuracion,
      logo,
      fuenteNormal,
      fuenteNegrita,
    });

    let y = 694;

    if (mostrarCliente) {
      y = dibujarTarjetaCliente({
        pagina,
        presupuesto,
        y,
        fuenteNormal,
        fuenteNegrita,
      });
    }

    return {
      pagina,
      y,
    };
  }

  let paginaCreada = crearPagina({
    mostrarCliente: true,
  });

  let pagina = paginaCreada.pagina;
  let y = paginaCreada.y;

  y = dibujarTituloSeccion({
    pagina,
    texto: "DETALLE DEL PRESUPUESTO",
    y,
    fuenteNegrita,
  });

  let encabezadoTabla =
    dibujarEncabezadoTabla({
      pagina,
      y,
      fuenteNegrita,
    });

  y = encabezadoTabla.y;
  let columnas = encabezadoTabla.columnas;

  const items = Array.isArray(
    presupuesto.items
  )
    ? presupuesto.items
    : [];

  items.forEach((item, indice) => {
    const altoFila = calcularAlturaFila(
      item,
      fuenteNormal,
      columnas.descripcionAncho
    );

    if (y - altoFila < LIMITE_INFERIOR) {
      paginaCreada = crearPagina();

      pagina = paginaCreada.pagina;
      y = paginaCreada.y;

      y = dibujarTituloSeccion({
        pagina,
        texto: "DETALLE DEL PRESUPUESTO",
        y,
        fuenteNegrita,
      });

      encabezadoTabla =
        dibujarEncabezadoTabla({
          pagina,
          y,
          fuenteNegrita,
        });

      y = encabezadoTabla.y;
      columnas = encabezadoTabla.columnas;
    }

    y = dibujarFilaProducto({
      pagina,
      item,
      indice,
      y,
      columnas,
      fuenteNormal,
      fuenteNegrita,
    });
  });

  y -= 24;

  const tieneObservaciones = Boolean(
    String(
      presupuesto.observaciones || ""
    ).trim()
  );

  const altoTotales =
    obtenerAlturaTotales(presupuesto);

  const altoObservaciones =
    tieneObservaciones
      ? obtenerAlturaObservaciones(
          presupuesto.observaciones,
          fuenteNormal
        )
      : 0;

  const espacioNecesario =
    altoTotales +
    (tieneObservaciones
      ? altoObservaciones + 22
      : 0);

  if (
    y - espacioNecesario <
    LIMITE_INFERIOR
  ) {
    paginaCreada = crearPagina();

    pagina = paginaCreada.pagina;
    y = paginaCreada.y;
  }

  y = dibujarTotales({
    pagina,
    presupuesto,
    y,
    fuenteNormal,
    fuenteNegrita,
  });

  if (tieneObservaciones) {
    y -= 22;

    dibujarObservaciones({
      pagina,
      observaciones:
        presupuesto.observaciones,
      y,
      fuenteNormal,
      fuenteNegrita,
    });
  }

  const totalPaginas = paginas.length;

  paginas.forEach(
    (paginaActual, indice) => {
      dibujarPiePagina({
        pagina: paginaActual,
        numeroPagina: indice + 1,
        totalPaginas,
        configuracion,
        fuenteNormal,
        fuenteNegrita,
      });
    }
  );

  return documento.save();
}

module.exports = {
  generarPresupuestoPdf,
};