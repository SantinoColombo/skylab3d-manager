import { useEffect, useMemo, useState } from "react";
import "./Presupuestos.css";

const itemVacio = {
  productoId: "",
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

function crearFormularioVacio() {
  return {
    clienteId: "",
    fecha: obtenerFechaActual(),
    validezDias: 7,
    descuento: "",
    envio: "",
    observaciones: "",
    items: [{ ...itemVacio }],
  };
}

function Presupuestos() {
  const [presupuestos, setPresupuestos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [siguienteNumero, setSiguienteNumero] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [eliminandoId, setEliminandoId] = useState(null);

  const [formulario, setFormulario] = useState(
    crearFormularioVacio()
  );

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setCargando(true);

    try {
      const [
        listaPresupuestos,
        listaClientes,
        listaProductos,
        numero,
      ] = await Promise.all([
        window.api.presupuestos.obtener(),
        window.api.clientes.obtener(),
        window.api.productos.obtenerActivos(),
        window.api.presupuestos.siguienteNumero(),
      ]);

      setPresupuestos(listaPresupuestos);
      setClientes(listaClientes);
      setProductos(listaProductos);
      setSiguienteNumero(numero);
    } catch (error) {
      console.error("Error al cargar presupuestos:", error);
      alert("No se pudieron cargar los presupuestos.");
    } finally {
      setCargando(false);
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

  const presupuestosFiltrados = presupuestos.filter(
    (presupuesto) => {
      const texto = busqueda.toLowerCase().trim();

      return (
        String(presupuesto.numero).includes(texto) ||
        presupuesto.cliente_nombre
          .toLowerCase()
          .includes(texto) ||
        presupuesto.estado.toLowerCase().includes(texto)
      );
    }
  );

  function abrirModal() {
    if (clientes.length === 0) {
      alert("Primero tenés que cargar al menos un cliente.");
      return;
    }

    setFormulario(crearFormularioVacio());
    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);
    setFormulario(crearFormularioVacio());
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

  function seleccionarProducto(indice, productoId) {
    if (!productoId) {
      actualizarItem(indice, "productoId", "");
      return;
    }

    const productoSeleccionado = productos.find(
      (producto) => String(producto.id) === String(productoId)
    );

    if (!productoSeleccionado) return;

    const descripcionCompleta =
      productoSeleccionado.descripcion?.trim()
        ? `${productoSeleccionado.nombre} - ${productoSeleccionado.descripcion}`
        : productoSeleccionado.nombre;

    setFormulario((anterior) => {
      const nuevosItems = [...anterior.items];

      nuevosItems[indice] = {
        ...nuevosItems[indice],
        productoId: String(productoSeleccionado.id),
        descripcion: descripcionCompleta,
        precioUnitario: String(productoSeleccionado.precio),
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

    if (!formulario.fecha) {
      alert("Seleccioná una fecha.");
      return;
    }

    if (Number(formulario.validezDias) < 1) {
      alert("La validez debe ser de al menos un día.");
      return;
    }

    const itemsValidos = formulario.items.filter(
      (item) =>
        item.descripcion.trim() &&
        Number(item.cantidad) > 0 &&
        item.precioUnitario !== "" &&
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
      setFormulario(crearFormularioVacio());

      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar presupuesto:", error);
      alert("No se pudo guardar el presupuesto.");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarPresupuesto(presupuesto) {
    const confirmado = await window.confirmar({
      titulo: "Eliminar presupuesto",
      mensaje: `¿Seguro que querés eliminar el presupuesto #${String(
        presupuesto.numero
      ).padStart(5, "0")} de ${presupuesto.cliente_nombre}? Esta acción no se puede deshacer.`,
      textoConfirmar: "Eliminar",
      textoCancelar: "Cancelar",
      peligro: true,
    });

    if (!confirmado) return;

    setEliminandoId(presupuesto.id);

    try {
      await window.api.presupuestos.eliminar(
        presupuesto.id
      );

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al eliminar presupuesto:",
        error
      );

      alert(
        error?.message ||
          "No se pudo eliminar el presupuesto."
      );
    } finally {
      setEliminandoId(null);
    }
  }

  async function generarPdf(id) {
    try {
      const resultado =
        await window.api.presupuestos.generarPdf(id);

      if (resultado.guardado) {
        alert(
          "El presupuesto PDF se guardó correctamente."
        );
      }
    } catch (error) {
      console.error("Error al generar PDF:", error);
      alert("No se pudo generar el PDF.");
    }
  }

  return (
    <div className="presupuestosPage">
      <div className="presupuestosHeader">
        <div>
          <h1>Presupuestos</h1>

          <p>
            Creá y administrá los presupuestos de
            Skylab3D.
          </p>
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
          onChange={(evento) =>
            setBusqueda(evento.target.value)
          }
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

        {cargando ? (
          <div className="emptyState">
            Cargando presupuestos...
          </div>
        ) : presupuestosFiltrados.length === 0 ? (
          <div className="emptyState">
            {presupuestos.length === 0
              ? "Todavía no hay presupuestos guardados."
              : "No se encontraron presupuestos."}
          </div>
        ) : (
          presupuestosFiltrados.map((presupuesto) => (
            <div
              className="presupuestosTableRow"
              key={presupuesto.id}
            >
              <span>
                #
                {String(presupuesto.numero).padStart(
                  5,
                  "0"
                )}
              </span>

              <span title={presupuesto.cliente_nombre}>
                {presupuesto.cliente_nombre}
              </span>

              <span>{presupuesto.fecha}</span>

              <span>
                <span className="estadoBadge">
                  {presupuesto.estado}
                </span>
              </span>

              <strong>
                {formatearDinero(presupuesto.total)}
              </strong>

              <div className="presupuestoActions">
                <button
                  type="button"
                  className="pdfButton"
                  disabled={
                    eliminandoId === presupuesto.id
                  }
                  onClick={() =>
                    generarPdf(presupuesto.id)
                  }
                >
                  Generar PDF
                </button>

                <button
                  type="button"
                  className="dangerButton"
                  disabled={
                    eliminandoId === presupuesto.id
                  }
                  onClick={() =>
                    eliminarPresupuesto(presupuesto)
                  }
                >
                  {eliminandoId === presupuesto.id
                    ? "Eliminando..."
                    : "Eliminar"}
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
                  {String(siguienteNumero).padStart(
                    5,
                    "0"
                  )}
                </p>
              </div>

              <button
                type="button"
                className="closeButton"
                onClick={cerrarModal}
                disabled={guardando}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarPresupuesto}>
              <div className="presupuestoFormGrid">
                <div className="formGroup">
                  <label htmlFor="presupuesto-cliente">
                    Cliente *
                  </label>

                  <select
                    id="presupuesto-cliente"
                    value={formulario.clienteId}
                    onChange={(evento) =>
                      actualizarFormulario(
                        "clienteId",
                        evento.target.value
                      )
                    }
                  >
                    <option value="">
                      Seleccionar cliente
                    </option>

                    {clientes.map((cliente) => (
                      <option
                        key={cliente.id}
                        value={cliente.id}
                      >
                        {cliente.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="formGroup">
                  <label htmlFor="presupuesto-fecha">
                    Fecha
                  </label>

                  <input
                    id="presupuesto-fecha"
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
                  <label htmlFor="presupuesto-validez">
                    Validez en días
                  </label>

                  <input
                    id="presupuesto-validez"
                    type="number"
                    min="1"
                    step="1"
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
                  <div>
                    <h3>Elementos</h3>

                    <p className="itemsSectionDescription">
                      Elegí un producto del catálogo o
                      escribí un elemento manualmente.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="secondaryButton"
                    onClick={agregarItem}
                  >
                    Agregar elemento
                  </button>
                </div>

                <div className="itemsHeader">
                  <span>Producto</span>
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
                      <select
                        value={item.productoId}
                        onChange={(evento) =>
                          seleccionarProducto(
                            indice,
                            evento.target.value
                          )
                        }
                      >
                        <option value="">
                          Elemento manual
                        </option>

                        {productos.map((producto) => (
                          <option
                            key={producto.id}
                            value={producto.id}
                          >
                            {producto.nombre}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        placeholder="Descripción del elemento"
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

                      <strong>
                        {formatearDinero(totalItem)}
                      </strong>

                      <button
                        type="button"
                        className="removeItemButton"
                        disabled={
                          formulario.items.length === 1
                        }
                        onClick={() =>
                          eliminarItem(indice)
                        }
                        title="Eliminar elemento"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                {productos.length === 0 && (
                  <div className="productosCatalogoVacio">
                    No hay productos activos en el catálogo.
                    Podés continuar cargando elementos
                    manualmente.
                  </div>
                )}
              </div>

              <div className="presupuestoBottom">
                <div className="observacionesGroup">
                  <label htmlFor="presupuesto-observaciones">
                    Observaciones
                  </label>

                  <textarea
                    id="presupuesto-observaciones"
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

                    <strong>
                      {formatearDinero(subtotal)}
                    </strong>
                  </div>

                  <div>
                    <label htmlFor="presupuesto-descuento">
                      Descuento
                    </label>

                    <input
                      id="presupuesto-descuento"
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
                    <label htmlFor="presupuesto-envio">
                      Envío
                    </label>

                    <input
                      id="presupuesto-envio"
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

                    <strong>
                      {formatearDinero(total)}
                    </strong>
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