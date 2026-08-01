import { useEffect, useMemo, useState } from "react";
import "./Pedidos.css";

const ESTADOS = [
  "Pendiente",
  "En producción",
  "Listo",
  "Entregado",
  "Cancelado",
];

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

function formatearFecha(fecha) {
  if (!fecha) return "-";

  const [anio, mes, dia] = fecha.split("-");

  if (!anio || !mes || !dia) {
    return fecha;
  }

  return `${dia}/${mes}/${anio}`;
}

function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [presupuestos, setPresupuestos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] =
    useState("Todos");
  const [modalAbierto, setModalAbierto] =
    useState(false);
  const [presupuestoId, setPresupuestoId] =
    useState("");
  const [fechaEntrega, setFechaEntrega] =
    useState("");
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [eliminandoId, setEliminandoId] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setCargando(true);

    try {
      const [listaPedidos, listaPresupuestos] =
        await Promise.all([
          window.api.pedidos.obtener(),
          window.api.pedidos.presupuestosDisponibles(),
        ]);

      setPedidos(listaPedidos);
      setPresupuestos(listaPresupuestos);
    } catch (error) {
      console.error("Error al cargar pedidos:", error);
      alert("No se pudieron cargar los pedidos.");
    } finally {
      setCargando(false);
    }
  }

  const pedidosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return pedidos.filter((pedido) => {
      const coincideBusqueda =
        String(pedido.numero).includes(texto) ||
        String(pedido.presupuesto_numero || "").includes(
          texto
        ) ||
        pedido.cliente_nombre
          .toLowerCase()
          .includes(texto);

      const coincideEstado =
        filtroEstado === "Todos" ||
        pedido.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [pedidos, busqueda, filtroEstado]);

  const resumen = useMemo(() => {
    return {
      total: pedidos.length,

      pendientes: pedidos.filter(
        (pedido) => pedido.estado === "Pendiente"
      ).length,

      produccion: pedidos.filter(
        (pedido) =>
          pedido.estado === "En producción"
      ).length,

      listos: pedidos.filter(
        (pedido) => pedido.estado === "Listo"
      ).length,
    };
  }, [pedidos]);

  function abrirModal() {
    if (presupuestos.length === 0) {
      alert(
        "No hay presupuestos disponibles para convertir en pedido."
      );

      return;
    }

    setPresupuestoId("");
    setFechaEntrega("");
    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);
    setPresupuestoId("");
    setFechaEntrega("");
  }

  async function crearPedido(evento) {
    evento.preventDefault();

    if (!presupuestoId) {
      alert("Seleccioná un presupuesto.");
      return;
    }

    setGuardando(true);

    try {
      await window.api.pedidos.convertirPresupuesto({
        presupuestoId: Number(presupuestoId),
        fechaEntrega: fechaEntrega || null,
      });

      setModalAbierto(false);
      setPresupuestoId("");
      setFechaEntrega("");

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al convertir el presupuesto:",
        error
      );

      alert(
        "No se pudo convertir el presupuesto en pedido."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(id, estado) {
    try {
      await window.api.pedidos.cambiarEstado(
        id,
        estado
      );

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al cambiar el estado:",
        error
      );

      alert("No se pudo cambiar el estado del pedido.");
    }
  }

  async function cambiarFechaEntrega(
    id,
    nuevaFecha
  ) {
    try {
      await window.api.pedidos.actualizarFechaEntrega(
        id,
        nuevaFecha
      );

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al actualizar la fecha:",
        error
      );

      alert(
        "No se pudo actualizar la fecha de entrega."
      );
    }
  }

  async function eliminarPedido(pedido) {
    const confirmado = await window.confirmar({
      titulo: "Eliminar pedido",
      mensaje: `¿Seguro que querés eliminar el pedido #${String(
        pedido.numero
      ).padStart(5, "0")} de ${pedido.cliente_nombre}? Esta acción no se puede deshacer.`,
      textoConfirmar: "Eliminar",
      textoCancelar: "Cancelar",
      peligro: true,
    });

    if (!confirmado) return;

    setEliminandoId(pedido.id);

    try {
      await window.api.pedidos.eliminar(pedido.id);
      await cargarDatos();
    } catch (error) {
      console.error("Error al eliminar pedido:", error);

      alert(
        error?.message ||
          "No se pudo eliminar el pedido."
      );
    } finally {
      setEliminandoId(null);
    }
  }

  return (
    <div className="pedidosPage">
      <div className="pedidosHeader">
        <div>
          <h1>Pedidos</h1>

          <p>
            Administrá la producción y entrega de los
            pedidos.
          </p>
        </div>

        <button
          type="button"
          className="primaryButton"
          onClick={abrirModal}
        >
          Nuevo pedido
        </button>
      </div>

      <div className="pedidosSummary">
        <div className="pedidoSummaryCard">
          <span>Total de pedidos</span>
          <strong>{resumen.total}</strong>
        </div>

        <div className="pedidoSummaryCard">
          <span>Pendientes</span>
          <strong>{resumen.pendientes}</strong>
        </div>

        <div className="pedidoSummaryCard">
          <span>En producción</span>
          <strong>{resumen.produccion}</strong>
        </div>

        <div className="pedidoSummaryCard">
          <span>Listos</span>
          <strong>{resumen.listos}</strong>
        </div>
      </div>

      <div className="pedidosToolbar">
        <input
          type="text"
          placeholder="Buscar por número, presupuesto o cliente..."
          value={busqueda}
          onChange={(evento) =>
            setBusqueda(evento.target.value)
          }
        />

        <select
          value={filtroEstado}
          onChange={(evento) =>
            setFiltroEstado(evento.target.value)
          }
        >
          <option value="Todos">
            Todos los estados
          </option>

          {ESTADOS.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </select>
      </div>

      <div className="pedidosTable">
        <div className="pedidosTableHeader">
          <span>Pedido</span>
          <span>Cliente</span>
          <span>Presupuesto</span>
          <span>Fecha</span>
          <span>Entrega</span>
          <span>Estado</span>
          <span>Total</span>
          <span>Acciones</span>
        </div>

        {cargando ? (
          <div className="pedidosEmptyState">
            Cargando pedidos...
          </div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className="pedidosEmptyState">
            {pedidos.length === 0
              ? "Todavía no hay pedidos guardados."
              : "No se encontraron pedidos."}
          </div>
        ) : (
          pedidosFiltrados.map((pedido) => (
            <div
              className="pedidosTableRow"
              key={pedido.id}
            >
              <strong>
                #
                {String(pedido.numero).padStart(
                  5,
                  "0"
                )}
              </strong>

              <span title={pedido.cliente_nombre}>
                {pedido.cliente_nombre}
              </span>

              <span>
                {pedido.presupuesto_numero
                  ? `#${String(
                      pedido.presupuesto_numero
                    ).padStart(5, "0")}`
                  : "-"}
              </span>

              <span>{formatearFecha(pedido.fecha)}</span>

              <input
                className="pedidoFechaInput"
                type="date"
                value={pedido.fecha_entrega || ""}
                min={obtenerFechaActual()}
                disabled={eliminandoId === pedido.id}
                onChange={(evento) =>
                  cambiarFechaEntrega(
                    pedido.id,
                    evento.target.value
                  )
                }
              />

              <select
                className={`pedidoEstadoSelect estado-${pedido.estado
                  .toLowerCase()
                  .replace("ó", "o")
                  .replace(/\s/g, "-")}`}
                value={pedido.estado}
                disabled={eliminandoId === pedido.id}
                onChange={(evento) =>
                  cambiarEstado(
                    pedido.id,
                    evento.target.value
                  )
                }
              >
                {ESTADOS.map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>

              <strong>
                {formatearDinero(pedido.total)}
              </strong>

              <div className="pedidoActions">
                <button
                  type="button"
                  className="dangerButton"
                  disabled={eliminandoId === pedido.id}
                  onClick={() =>
                    eliminarPedido(pedido)
                  }
                >
                  {eliminandoId === pedido.id
                    ? "Eliminando..."
                    : "Eliminar"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalAbierto && (
        <div className="modalOverlay">
          <div className="pedidoModal">
            <div className="pedidoModalHeader">
              <div>
                <h2>Nuevo pedido</h2>

                <p>
                  Convertí un presupuesto guardado en
                  pedido.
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

            <form onSubmit={crearPedido}>
              <div className="pedidoFormGroup">
                <label htmlFor="pedido-presupuesto">
                  Presupuesto *
                </label>

                <select
                  id="pedido-presupuesto"
                  value={presupuestoId}
                  onChange={(evento) =>
                    setPresupuestoId(
                      evento.target.value
                    )
                  }
                >
                  <option value="">
                    Seleccionar presupuesto
                  </option>

                  {presupuestos.map((presupuesto) => (
                    <option
                      key={presupuesto.id}
                      value={presupuesto.id}
                    >
                      #
                      {String(
                        presupuesto.numero
                      ).padStart(5, "0")}
                      {" - "}
                      {presupuesto.cliente_nombre}
                      {" - "}
                      {formatearDinero(
                        presupuesto.total
                      )}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pedidoFormGroup">
                <label htmlFor="pedido-fecha-entrega">
                  Fecha estimada de entrega
                </label>

                <input
                  id="pedido-fecha-entrega"
                  type="date"
                  min={obtenerFechaActual()}
                  value={fechaEntrega}
                  onChange={(evento) =>
                    setFechaEntrega(
                      evento.target.value
                    )
                  }
                />
              </div>

              <div className="pedidoModalInfo">
                Al crear el pedido, se copiarán
                automáticamente el cliente, los productos,
                los precios y el total del presupuesto.
              </div>

              <div className="modalActions">
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primaryButton"
                  disabled={guardando}
                >
                  {guardando
                    ? "Creando..."
                    : "Crear pedido"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pedidos;