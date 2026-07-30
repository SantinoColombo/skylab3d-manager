import { useEffect, useMemo, useState } from "react";
import "./Presupuestos.css";

const itemVacio = {
  descripcion: "",
  cantidad: 1,
  precioUnitario: "",
};

function obtenerFechaActual() {
  return new Date().toISOString().split("T")[0];
}

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function Presupuestos() {
  const [presupuestos, setPresupuestos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [siguienteNumero, setSiguienteNumero] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const [formulario, setFormulario] = useState({
    clienteId: "",
    fecha: obtenerFechaActual(),
    validezDias: 7,
    descuento: "",
    envio: "",
    observaciones: "",
    items: [{ ...itemVacio }],
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [listaPresupuestos, listaClientes, numero] = await Promise.all([
        window.api.presupuestos.obtener(),
        window.api.clientes.obtener(),
        window.api.presupuestos.siguienteNumero(),
      ]);

      setPresupuestos(listaPresupuestos);
      setClientes(listaClientes);
      setSiguienteNumero(numero);
    } catch (error) {
      console.error("Error al cargar presupuestos:", error);
      alert("No se pudieron cargar los presupuestos.");
    }
  }

  const subtotal = useMemo(() => {
    return formulario.items.reduce((acumulado, item) => {
      const cantidad = Number(item.cantidad) || 0;
      const precio = Number(item.precioUnitario) || 0;

      return acumulado + cantidad * precio;
    }, 0);
  }, [formulario.items]);

  const descuento = Number(formulario.descuento) || 0;
  const envio = Number(formulario.envio) || 0;
  const total = Math.max(0, subtotal - descuento + envio);

  const presupuestosFiltrados = presupuestos.filter((presupuesto) => {
    const texto = busqueda.toLowerCase().trim();

    return (
      String(presupuesto.numero).includes(texto) ||
      presupuesto.cliente_nombre.toLowerCase().includes(texto) ||
      presupuesto.estado.toLowerCase().includes(texto)
    );
  });

  function abrirModal() {
    if (clientes.length === 0) {
      alert("Primero tenés que cargar al menos un cliente.");
      return;
    }

    setFormulario({
      clienteId: "",
      fecha: obtenerFechaActual(),
      validezDias: 7,
      descuento: "",
      envio: "",
      observaciones: "",
      items: [{ ...itemVacio }],
    });

    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;
    setModalAbierto(false);
  }

  function actualizarFormulario(campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  function actualizarItem(indice, campo, valor) {
    setFormulario((anterior) => {
      const nuevosItems = [...anterior.items];

      nuevosItems[indice] = {
        ...nuevosItems[indice],
        [campo]: valor,
      };

      return {
        ...anterior,
        items: nuevosItems,
      };
    });
  }

  function agregarItem() {
    setFormulario((anterior) => ({
      ...anterior,
      items: [...anterior.items, { ...itemVacio }],
    }));
  }

  function eliminarItem(indice) {
    if (formulario.items.length === 1) return;

    setFormulario((anterior) => ({
      ...anterior,
      items: anterior.items.filter(
        (_item, itemIndice) => itemIndice !== indice
      ),
    }));
  }

  async function guardarPresupuesto(evento) {
    evento.preventDefault();

    if (!formulario.clienteId) {
      alert("Seleccioná un cliente.");
      return;
    }

    const itemsValidos = formulario.items.filter(
      (item) =>
        item.descripcion.trim() &&
        Number(item.cantidad) > 0 &&
        Number(item.precioUnitario) >= 0
    );

    if (itemsValidos.length === 0) {
      alert("Agregá al menos un elemento válido.");
      return;
    }

    if (itemsValidos.length !== formulario.items.length) {
      alert("Completá correctamente todos los elementos.");
      return;
    }

    setGuardando(true);

    try {
      const itemsPreparados = itemsValidos.map((item) => ({
        descripcion: item.descripcion.trim(),
        cantidad: Number(item.cantidad),
        precioUnitario: Number(item.precioUnitario),
        total:
          Number(item.cantidad) *
          Number(item.precioUnitario),
      }));

      await window.api.presupuestos.crear({
        clienteId: Number(formulario.clienteId),
        fecha: formulario.fecha,
        validezDias: Number(formulario.validezDias),
        observaciones: formulario.observaciones.trim(),
        subtotal,
        descuento,
        envio,
        total,
        items: itemsPreparados,
      });

      setModalAbierto(false);
      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar presupuesto:", error);
      alert("No se pudo guardar el presupuesto.");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarPresupuesto(id) {
    const confirmado = window.confirm(
      "¿Seguro que querés eliminar este presupuesto?"
    );

    if (!confirmado) return;

    try {
      await window.api.presupuestos.eliminar(id);
      await cargarDatos();
    } catch (error) {
      console.error("Error al eliminar presupuesto:", error);
      alert("No se pudo eliminar el presupuesto.");
    }
    async function generarPdf(id) {
  try {
    const resultado = await window.api.presupuestos.generarPdf(id);

    if (resultado.guardado) {
      alert("El presupuesto PDF se guardó correctamente.");
    }
  } catch (error) {
    console.error("Error al generar PDF:", error);
    alert("No se pudo generar el PDF.");
  }
}
  }

  return (
    <div className="presupuestosPage">
      <div className="presupuestosHeader">
        <div>
          <h1>Presupuestos</h1>
          <p>Creá y administrá los presupuestos de Skylab3D.</p>
        </div>

        <button
          type="button"
          className="primaryButton"
          onClick={abrirModal}
        >
          Nuevo presupuesto
        </button>
      </div>

      <div className="presupuestosToolbar">
        <input
          type="text"
          placeholder="Buscar por número, cliente o estado..."
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
      </div>

      <div className="presupuestosTable">
        <div className="presupuestosTableHeader">
          <span>Número</span>
          <span>Cliente</span>
          <span>Fecha</span>
          <span>Estado</span>
          <span>Total</span>
          <span>Acciones</span>
        </div>

        {presupuestosFiltrados.length === 0 ? (
          <div className="emptyState">
            Todavía no hay presupuestos guardados.
          </div>
        ) : (
          presupuestosFiltrados.map((presupuesto) => (
            <div
              className="presupuestosTableRow"
              key={presupuesto.id}
            >
              <span>
                #{String(presupuesto.numero).padStart(5, "0")}
              </span>

              <span>{presupuesto.cliente_nombre}</span>
              <span>{presupuesto.fecha}</span>

              <span>
                <span className="estadoBadge">
                  {presupuesto.estado}
                </span>
              </span>

              <strong>{formatearDinero(presupuesto.total)}</strong>

              <div className="presupuestoActions">
  <button
    type="button"
    className="pdfButton"
    onClick={() => generarPdf(presupuesto.id)}
  >
    Generar PDF
  </button>

  <button
    type="button"
    className="dangerButton"
    onClick={() => eliminarPresupuesto(presupuesto.id)}
  >
    Eliminar
  </button>
</div>
            </div>
          ))
        )}
      </div>

      {modalAbierto && (
        <div className="modalOverlay presupuestoModalOverlay">
          <div className="presupuestoModal">
            <div className="presupuestoModalHeader">
              <div>
                <h2>Nuevo presupuesto</h2>
                <p>
                  Presupuesto #
                  {String(siguienteNumero).padStart(5, "0")}
                </p>
              </div>

              <button
                type="button"
                className="closeButton"
                onClick={cerrarModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarPresupuesto}>
              <div className="presupuestoFormGrid">
                <div className="formGroup">
                  <label>Cliente *</label>

                  <select
                    value={formulario.clienteId}
                    onChange={(evento) =>
                      actualizarFormulario(
                        "clienteId",
                        evento.target.value
                      )
                    }
                  >
                    <option value="">Seleccionar cliente</option>

                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="formGroup">
                  <label>Fecha</label>

                  <input
                    type="date"
                    value={formulario.fecha}
                    onChange={(evento) =>
                      actualizarFormulario(
                        "fecha",
                        evento.target.value
                      )
                    }
                  />
                </div>

                <div className="formGroup">
                  <label>Validez en días</label>

                  <input
                    type="number"
                    min="1"
                    value={formulario.validezDias}
                    onChange={(evento) =>
                      actualizarFormulario(
                        "validezDias",
                        evento.target.value
                      )
                    }
                  />
                </div>
              </div>

              <div className="itemsSection">
                <div className="itemsSectionHeader">
                  <h3>Elementos</h3>

                  <button
                    type="button"
                    className="secondaryButton"
                    onClick={agregarItem}
                  >
                    Agregar elemento
                  </button>
                </div>

                <div className="itemsHeader">
                  <span>Descripción</span>
                  <span>Cantidad</span>
                  <span>Precio unitario</span>
                  <span>Total</span>
                  <span></span>
                </div>

                {formulario.items.map((item, indice) => {
                  const totalItem =
                    (Number(item.cantidad) || 0) *
                    (Number(item.precioUnitario) || 0);

                  return (
                    <div className="itemRow" key={indice}>
                      <input
                        type="text"
                        placeholder="Ej: Llavero personalizado"
                        value={item.descripcion}
                        onChange={(evento) =>
                          actualizarItem(
                            indice,
                            "descripcion",
                            evento.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.cantidad}
                        onChange={(evento) =>
                          actualizarItem(
                            indice,
                            "cantidad",
                            evento.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0"
                        value={item.precioUnitario}
                        onChange={(evento) =>
                          actualizarItem(
                            indice,
                            "precioUnitario",
                            evento.target.value
                          )
                        }
                      />

                      <strong>{formatearDinero(totalItem)}</strong>

                      <button
                        type="button"
                        className="removeItemButton"
                        disabled={formulario.items.length === 1}
                        onClick={() => eliminarItem(indice)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="presupuestoBottom">
                <div className="observacionesGroup">
                  <label>Observaciones</label>

                  <textarea
                    rows="6"
                    placeholder="Condiciones, tiempos de entrega, aclaraciones..."
                    value={formulario.observaciones}
                    onChange={(evento) =>
                      actualizarFormulario(
                        "observaciones",
                        evento.target.value
                      )
                    }
                  />
                </div>

                <div className="totalesCard">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatearDinero(subtotal)}</strong>
                  </div>

                  <div>
                    <label>Descuento</label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formulario.descuento}
                      onChange={(evento) =>
                        actualizarFormulario(
                          "descuento",
                          evento.target.value
                        )
                      }
                    />
                  </div>

                  <div>
                    <label>Envío</label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formulario.envio}
                      onChange={(evento) =>
                        actualizarFormulario(
                          "envio",
                          evento.target.value
                        )
                      }
                    />
                  </div>

                  <div className="totalFinal">
                    <span>Total</span>
                    <strong>{formatearDinero(total)}</strong>
                  </div>
                </div>
              </div>

              <div className="modalActions">
                <button
                  type="button"
                  className="secondaryButton"
                  disabled={guardando}
                  onClick={cerrarModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primaryButton"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : "Guardar presupuesto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Presupuestos;