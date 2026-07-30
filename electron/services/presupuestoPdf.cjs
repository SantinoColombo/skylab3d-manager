const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function formatearFecha(fecha) {
  if (!fecha) return "-";

  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

function recortarTexto(texto, maximo) {
  const contenido = String(texto || "");

  if (contenido.length <= maximo) {
    return contenido;
  }

  return `${contenido.slice(0, maximo - 3)}...`;
}

async function generarPresupuestoPdf(presupuesto) {
  const documento = await PDFDocument.create();

  const fuenteNormal = await documento.embedFont(
    StandardFonts.Helvetica
  );

  const fuenteNegrita = await documento.embedFont(
    StandardFonts.HelveticaBold
  );

  const pagina = documento.addPage([595.28, 841.89]);

  const { width, height } = pagina.getSize();

  const azul = rgb(0.23, 0.51, 0.96);
  const oscuro = rgb(0.1, 0.1, 0.12);
  const gris = rgb(0.42, 0.42, 0.46);
  const grisClaro = rgb(0.93, 0.93, 0.95);
  const blanco = rgb(1, 1, 1);

  const margen = 48;
  let y = height - 48;

  pagina.drawRectangle({
    x: 0,
    y: height - 125,
    width,
    height: 125,
    color: oscuro,
  });

  pagina.drawText("SKYLAB3D", {
    x: margen,
    y: y - 15,
    size: 24,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText("Impresiones 3D", {
    x: margen,
    y: y - 38,
    size: 11,
    font: fuenteNormal,
    color: rgb(0.72, 0.72, 0.76),
  });

  const numeroFormateado = String(presupuesto.numero).padStart(
    5,
    "0"
  );

  pagina.drawText(`PRESUPUESTO N° ${numeroFormateado}`, {
    x: width - margen - 205,
    y: y - 15,
    size: 15,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText(
    `Fecha: ${formatearFecha(presupuesto.fecha)}`,
    {
      x: width - margen - 205,
      y: y - 39,
      size: 10,
      font: fuenteNormal,
      color: rgb(0.72, 0.72, 0.76),
    }
  );

  pagina.drawText(
    `Validez: ${presupuesto.validez_dias} días`,
    {
      x: width - margen - 205,
      y: y - 56,
      size: 10,
      font: fuenteNormal,
      color: rgb(0.72, 0.72, 0.76),
    }
  );

  y = height - 160;

  pagina.drawText("CLIENTE", {
    x: margen,
    y,
    size: 10,
    font: fuenteNegrita,
    color: azul,
  });

  y -= 22;

  pagina.drawText(presupuesto.cliente_nombre || "-", {
    x: margen,
    y,
    size: 15,
    font: fuenteNegrita,
    color: oscuro,
  });

  y -= 18;

  const datosCliente = [
    presupuesto.cliente_telefono
      ? `Teléfono: ${presupuesto.cliente_telefono}`
      : null,

    presupuesto.cliente_email
      ? `Email: ${presupuesto.cliente_email}`
      : null,

    presupuesto.cliente_instagram
      ? `Instagram: ${presupuesto.cliente_instagram}`
      : null,
  ].filter(Boolean);

  datosCliente.forEach((dato) => {
    pagina.drawText(dato, {
      x: margen,
      y,
      size: 9,
      font: fuenteNormal,
      color: gris,
    });

    y -= 15;
  });

  y -= 15;

  const columnas = {
    descripcion: margen + 10,
    cantidad: 335,
    unitario: 405,
    total: 495,
  };

  pagina.drawRectangle({
    x: margen,
    y: y - 8,
    width: width - margen * 2,
    height: 30,
    color: azul,
  });

  pagina.drawText("Descripción", {
    x: columnas.descripcion,
    y,
    size: 9,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText("Cant.", {
    x: columnas.cantidad,
    y,
    size: 9,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText("Unitario", {
    x: columnas.unitario,
    y,
    size: 9,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText("Total", {
    x: columnas.total,
    y,
    size: 9,
    font: fuenteNegrita,
    color: blanco,
  });

  y -= 32;

  presupuesto.items.forEach((item, indice) => {
    if (indice % 2 === 0) {
      pagina.drawRectangle({
        x: margen,
        y: y - 8,
        width: width - margen * 2,
        height: 27,
        color: grisClaro,
      });
    }

    pagina.drawText(recortarTexto(item.descripcion, 45), {
      x: columnas.descripcion,
      y,
      size: 9,
      font: fuenteNormal,
      color: oscuro,
    });

    pagina.drawText(String(item.cantidad), {
      x: columnas.cantidad,
      y,
      size: 9,
      font: fuenteNormal,
      color: oscuro,
    });

    pagina.drawText(formatearDinero(item.precio_unitario), {
      x: columnas.unitario,
      y,
      size: 8,
      font: fuenteNormal,
      color: oscuro,
    });

    pagina.drawText(formatearDinero(item.total), {
      x: columnas.total,
      y,
      size: 8,
      font: fuenteNegrita,
      color: oscuro,
    });

    y -= 27;
  });

  y -= 18;

  const totalesX = 350;

  pagina.drawText("Subtotal", {
    x: totalesX,
    y,
    size: 10,
    font: fuenteNormal,
    color: gris,
  });

  pagina.drawText(formatearDinero(presupuesto.subtotal), {
    x: 465,
    y,
    size: 10,
    font: fuenteNegrita,
    color: oscuro,
  });

  y -= 20;

  pagina.drawText("Descuento", {
    x: totalesX,
    y,
    size: 10,
    font: fuenteNormal,
    color: gris,
  });

  pagina.drawText(
    `- ${formatearDinero(presupuesto.descuento)}`,
    {
      x: 465,
      y,
      size: 10,
      font: fuenteNegrita,
      color: oscuro,
    }
  );

  y -= 20;

  pagina.drawText("Envío", {
    x: totalesX,
    y,
    size: 10,
    font: fuenteNormal,
    color: gris,
  });

  pagina.drawText(formatearDinero(presupuesto.envio), {
    x: 465,
    y,
    size: 10,
    font: fuenteNegrita,
    color: oscuro,
  });

  y -= 34;

  pagina.drawRectangle({
    x: 340,
    y: y - 10,
    width: 207,
    height: 40,
    color: oscuro,
  });

  pagina.drawText("TOTAL", {
    x: 355,
    y: y + 3,
    size: 12,
    font: fuenteNegrita,
    color: blanco,
  });

  pagina.drawText(formatearDinero(presupuesto.total), {
    x: 435,
    y: y + 3,
    size: 14,
    font: fuenteNegrita,
    color: blanco,
  });

  if (presupuesto.observaciones) {
    y -= 75;

    pagina.drawText("OBSERVACIONES", {
      x: margen,
      y,
      size: 10,
      font: fuenteNegrita,
      color: azul,
    });

    y -= 20;

    pagina.drawText(
      recortarTexto(presupuesto.observaciones, 180),
      {
        x: margen,
        y,
        size: 9,
        font: fuenteNormal,
        color: gris,
        maxWidth: width - margen * 2,
        lineHeight: 13,
      }
    );
  }

  pagina.drawText("Gracias por confiar en Skylab3D.", {
    x: margen,
    y: 42,
    size: 10,
    font: fuenteNegrita,
    color: azul,
  });

  pagina.drawText(
    "Este documento corresponde a un presupuesto y no constituye una factura.",
    {
      x: margen,
      y: 26,
      size: 8,
      font: fuenteNormal,
      color: gris,
    }
  );

  return documento.save();
}

module.exports = {
  generarPresupuestoPdf,
};