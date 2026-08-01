import {
  useEffect,
  useMemo,
  useState,
} from "react";

import "./Impresiones.css";

const RESULTADOS = [
  "Exitosa",
  "Fallida",
  "Cancelada",
];

const formularioVacio = {
  pedidoId: "",
  fecha: "",
  pieza: "",
  impresora: "",
  material: "PLA",
  color: "",
  cantidad: 1,
  gramos: "",
  horas: "",
  minutos: "",
  resultado: "Exitosa",
  observaciones: "",
};

function obtenerFechaActual() {
  return new Date()
    .toISOString()
    .split("T")[0];
}

function crearFormularioVacio() {
  return {
    ...formularioVacio,
    fecha: obtenerFechaActual(),
  };
}

function formatearFecha(fecha) {
  if (!fecha) return "-";

  const [anio, mes, dia] =
    fecha.split("-");

  if (!anio || !mes || !dia) {
    return fecha;
  }

  return `${dia}/${mes}/${anio}`;
}

function formatearDuracion(
  duracionMinutos
) {
  const total =
    Number(duracionMinutos) || 0;

  const horas = Math.floor(
    total / 60
  );

  const minutos = total % 60;

  if (horas === 0) {
    return `${minutos} min`;
  }

  if (minutos === 0) {
    return `${horas} h`;
  }

  return `${horas} h ${minutos} min`;
}

function Impresiones() {
  const [
    impresiones,
    setImpresiones,
  ] = useState([]);

  const [
    pedidos,
    setPedidos,
  ] = useState([]);

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    filtroResultado,
    setFiltroResultado,
  ] = useState("Todas");

  const [
    modalAbierto,
    setModalAbierto,
  ] = useState(false);

  const [
    impresionEditandoId,
    setImpresionEditandoId,
  ] = useState(null);

  const [
    formulario,
    setFormulario,
  ] = useState(
    crearFormularioVacio()
  );

  const [
    guardando,
    setGuardando,
  ] = useState(false);

  const [
    cargando,
    setCargando,
  ] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setCargando(true);

    try {
      const [
        listaImpresiones,
        listaPedidos,
      ] = await Promise.all([
        window.api.impresiones.obtener(),
        window.api.impresiones
          .pedidosDisponibles(),
      ]);

      setImpresiones(
        listaImpresiones
      );

      setPedidos(listaPedidos);
    } catch (error) {
      console.error(
        "Error al cargar impresiones:",
        error
      );

      alert(
        "No se pudo cargar el historial de impresiones."
      );
    } finally {
      setCargando(false);
    }
  }

  const impresionesFiltradas =
    useMemo(() => {
      const texto = busqueda
        .toLowerCase()
        .trim();

      return impresiones.filter(
        (impresion) => {
          const coincideBusqueda =
            impresion.pieza
              .toLowerCase()
              .includes(texto) ||
            (
              impresion.impresora ||
              ""
            )
              .toLowerCase()
              .includes(texto) ||
            (
              impresion.material ||
              ""
            )
              .toLowerCase()
              .includes(texto) ||
            (
              impresion.color || ""
            )
              .toLowerCase()
              .includes(texto) ||
            (
              impresion.cliente_nombre ||
              ""
            )
              .toLowerCase()
              .includes(texto) ||
            String(
              impresion.pedido_numero ||
                ""
            ).includes(texto);

          const coincideResultado =
            filtroResultado ===
              "Todas" ||
            impresion.resultado ===
              filtroResultado;

          return (
            coincideBusqueda &&
            coincideResultado
          );
        }
      );
    }, [
      impresiones,
      busqueda,
      filtroResultado,
    ]);

  const resumen = useMemo(() => {
    const exitosas =
      impresiones.filter(
        (impresion) =>
          impresion.resultado ===
          "Exitosa"
      ).length;

    const fallidas =
      impresiones.filter(
        (impresion) =>
          impresion.resultado ===
          "Fallida"
      ).length;

    const gramos =
      impresiones.reduce(
        (total, impresion) =>
          total +
          (Number(
            impresion.gramos
          ) || 0),
        0
      );

    const minutos =
      impresiones.reduce(
        (total, impresion) =>
          total +
          (Number(
            impresion.duracion_minutos
          ) || 0),
        0
      );

    return {
      total: impresiones.length,
      exitosas,
      fallidas,
      gramos,
      minutos,
    };
  }, [impresiones]);

  function abrirModalNuevo() {
    setImpresionEditandoId(null);

    setFormulario(
      crearFormularioVacio()
    );

    setModalAbierto(true);
  }

  function abrirModalEditar(
    impresion
  ) {
    const duracion =
      Number(
        impresion.duracion_minutos
      ) || 0;

    setImpresionEditandoId(
      impresion.id
    );

    setFormulario({
      pedidoId:
        impresion.pedido_id
          ? String(
              impresion.pedido_id
            )
          : "",

      fecha:
        impresion.fecha || "",

      pieza:
        impresion.pieza || "",

      impresora:
        impresion.impresora || "",

      material:
        impresion.material || "",

      color:
        impresion.color || "",

      cantidad:
        String(
          impresion.cantidad ?? 1
        ),

      gramos:
        String(
          impresion.gramos ?? ""
        ),

      horas:
        String(
          Math.floor(
            duracion / 60
          )
        ),

      minutos:
        String(
          duracion % 60
        ),

      resultado:
        impresion.resultado ||
        "Exitosa",

      observaciones:
        impresion.observaciones ||
        "",
    });

    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);

    setImpresionEditandoId(
      null
    );

    setFormulario(
      crearFormularioVacio()
    );
  }

  function actualizarCampo(
    campo,
    valor
  ) {
    setFormulario(
      (anterior) => ({
        ...anterior,
        [campo]: valor,
      })
    );
  }

  async function guardarImpresion(
    evento
  ) {
    evento.preventDefault();

    const pieza =
      formulario.pieza.trim();

    const cantidad = Number(
      formulario.cantidad
    );

    const gramos = Number(
      formulario.gramos || 0
    );

    const horas = Number(
      formulario.horas || 0
    );

    const minutos = Number(
      formulario.minutos || 0
    );

    if (!formulario.fecha) {
      alert(
        "Seleccioná una fecha."
      );
      return;
    }

    if (!pieza) {
      alert(
        "Ingresá el nombre de la pieza."
      );
      return;
    }

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1
    ) {
      alert(
        "Ingresá una cantidad válida."
      );
      return;
    }

    if (
      Number.isNaN(gramos) ||
      gramos < 0
    ) {
      alert(
        "Ingresá una cantidad válida de gramos."
      );
      return;
    }

    if (
      Number.isNaN(horas) ||
      horas < 0 ||
      Number.isNaN(minutos) ||
      minutos < 0 ||
      minutos > 59
    ) {
      alert(
        "Ingresá una duración válida."
      );
      return;
    }

    const datos = {
      pedidoId:
        formulario.pedidoId
          ? Number(
              formulario.pedidoId
            )
          : null,

      fecha: formulario.fecha,

      pieza,

      impresora:
        formulario.impresora.trim(),

      material:
        formulario.material.trim(),

      color:
        formulario.color.trim(),

      cantidad,

      gramos,

      duracionMinutos:
        horas * 60 + minutos,

      resultado:
        formulario.resultado,

      observaciones:
        formulario.observaciones.trim(),
    };

    setGuardando(true);

    try {
      if (
        impresionEditandoId !==
        null
      ) {
        await window.api.impresiones.editar(
          {
            id: impresionEditandoId,
            ...datos,
          }
        );
      } else {
        await window.api.impresiones.crear(
          datos
        );
      }

      setModalAbierto(false);

      setImpresionEditandoId(
        null
      );

      setFormulario(
        crearFormularioVacio()
      );

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al guardar impresión:",
        error
      );

      alert(
        error?.message ||
          "No se pudo guardar la impresión."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarImpresion(
    impresion
  ) {
    const confirmado =
      window.confirm(
        `¿Seguro que querés eliminar el registro de "${impresion.pieza}"?`
      );

    if (!confirmado) return;

    try {
      await window.api.impresiones.eliminar(
        impresion.id
      );

      await cargarDatos();
    } catch (error) {
      console.error(
        "Error al eliminar impresión:",
        error
      );

      alert(
        "No se pudo eliminar la impresión."
      );
    }
  }

  return (
    <div className="impresionesPage">
      <div className="impresionesHeader">
        <div>
          <h1>
            Historial de impresiones
          </h1>

          <p>
            Registrá el consumo y el
            resultado de cada impresión.
          </p>
        </div>

        <button
          type="button"
          className="primaryButton"
          onClick={abrirModalNuevo}
        >
          Nueva impresión
        </button>
      </div>

      <div className="impresionesSummary">
        <div className="impresionSummaryCard">
          <span>
            Total de impresiones
          </span>

          <strong>
            {resumen.total}
          </strong>
        </div>

        <div className="impresionSummaryCard">
          <span>
            Exitosas
          </span>

          <strong>
            {resumen.exitosas}
          </strong>
        </div>

        <div className="impresionSummaryCard">
          <span>
            Fallidas
          </span>

          <strong>
            {resumen.fallidas}
          </strong>
        </div>

        <div className="impresionSummaryCard">
          <span>
            Filamento consumido
          </span>

          <strong>
            {resumen.gramos.toFixed(
              1
            )}{" "}
            g
          </strong>
        </div>

        <div className="impresionSummaryCard">
          <span>
            Tiempo total
          </span>

          <strong>
            {formatearDuracion(
              resumen.minutos
            )}
          </strong>
        </div>
      </div>

      <div className="impresionesToolbar">
        <input
          type="text"
          placeholder="Buscar por pieza, impresora, material, cliente o pedido..."
          value={busqueda}
          onChange={(evento) =>
            setBusqueda(
              evento.target.value
            )
          }
        />

        <select
          value={filtroResultado}
          onChange={(evento) =>
            setFiltroResultado(
              evento.target.value
            )
          }
        >
          <option value="Todas">
            Todos los resultados
          </option>

          {RESULTADOS.map(
            (resultado) => (
              <option
                key={resultado}
                value={resultado}
              >
                {resultado}
              </option>
            )
          )}
        </select>
      </div>

      <div className="impresionesTable">
        <div className="impresionesTableHeader">
          <span>Fecha</span>
          <span>Pieza</span>
          <span>Pedido</span>
          <span>Impresora</span>
          <span>Material</span>
          <span>Cantidad</span>
          <span>Gramos</span>
          <span>Duración</span>
          <span>Resultado</span>
          <span>Acciones</span>
        </div>

        {cargando ? (
          <div className="impresionesEmptyState">
            Cargando impresiones...
          </div>
        ) : impresionesFiltradas
            .length === 0 ? (
          <div className="impresionesEmptyState">
            {impresiones.length === 0
              ? "Todavía no hay impresiones registradas."
              : "No se encontraron impresiones."}
          </div>
        ) : (
          impresionesFiltradas.map(
            (impresion) => (
              <div
                className="impresionesTableRow"
                key={impresion.id}
              >
                <span>
                  {formatearFecha(
                    impresion.fecha
                  )}
                </span>

                <strong
                  title={impresion.pieza}
                >
                  {impresion.pieza}
                </strong>

                <span>
                  {impresion.pedido_numero
                    ? `#${String(
                        impresion.pedido_numero
                      ).padStart(
                        5,
                        "0"
                      )}`
                    : "-"}
                </span>

                <span
                  title={
                    impresion.impresora ||
                    ""
                  }
                >
                  {impresion.impresora ||
                    "-"}
                </span>

                <span>
                  {impresion.material ||
                    "-"}
                  {impresion.color
                    ? ` / ${impresion.color}`
                    : ""}
                </span>

                <span>
                  {impresion.cantidad}
                </span>

                <span>
                  {Number(
                    impresion.gramos
                  ).toFixed(1)}
                  {" g"}
                </span>

                <span>
                  {formatearDuracion(
                    impresion.duracion_minutos
                  )}
                </span>

                <span>
                  <span
                    className={`resultadoBadge resultado-${impresion.resultado.toLowerCase()}`}
                  >
                    {
                      impresion.resultado
                    }
                  </span>
                </span>

                <div className="impresionActions">
                  <button
                    type="button"
                    className="editButton"
                    onClick={() =>
                      abrirModalEditar(
                        impresion
                      )
                    }
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="dangerButton"
                    onClick={() =>
                      eliminarImpresion(
                        impresion
                      )
                    }
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            )
          )
        )}
      </div>

      {modalAbierto && (
        <div className="modalOverlay">
          <div className="impresionModal">
            <div className="impresionModalHeader">
              <div>
                <h2>
                  {impresionEditandoId !==
                  null
                    ? "Editar impresión"
                    : "Nueva impresión"}
                </h2>

                <p>
                  Completá los datos de la
                  impresión realizada.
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

            <form
              onSubmit={
                guardarImpresion
              }
            >
              <div className="impresionFormGrid">
                <div className="impresionFormGroup impresionFormPieza">
                  <label htmlFor="impresion-pieza">
                    Pieza *
                  </label>

                  <input
                    id="impresion-pieza"
                    type="text"
                    autoFocus
                    maxLength={150}
                    placeholder="Ej: Llavero personalizado"
                    value={
                      formulario.pieza
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "pieza",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-fecha">
                    Fecha *
                  </label>

                  <input
                    id="impresion-fecha"
                    type="date"
                    value={
                      formulario.fecha
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "fecha",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-pedido">
                    Pedido asociado
                  </label>

                  <select
                    id="impresion-pedido"
                    value={
                      formulario.pedidoId
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "pedidoId",
                        evento.target
                          .value
                      )
                    }
                  >
                    <option value="">
                      Sin pedido asociado
                    </option>

                    {pedidos.map(
                      (pedido) => (
                        <option
                          key={
                            pedido.id
                          }
                          value={
                            pedido.id
                          }
                        >
                          #
                          {String(
                            pedido.numero
                          ).padStart(
                            5,
                            "0"
                          )}
                          {" - "}
                          {
                            pedido.cliente_nombre
                          }
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-impresora">
                    Impresora
                  </label>

                  <input
                    id="impresion-impresora"
                    type="text"
                    maxLength={100}
                    placeholder="Ej: Bambu Lab A1"
                    value={
                      formulario.impresora
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "impresora",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-material">
                    Material
                  </label>

                  <input
                    id="impresion-material"
                    type="text"
                    maxLength={60}
                    placeholder="Ej: PLA"
                    value={
                      formulario.material
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "material",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-color">
                    Color
                  </label>

                  <input
                    id="impresion-color"
                    type="text"
                    maxLength={60}
                    placeholder="Ej: Negro"
                    value={
                      formulario.color
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "color",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-cantidad">
                    Cantidad *
                  </label>

                  <input
                    id="impresion-cantidad"
                    type="number"
                    min="1"
                    step="1"
                    value={
                      formulario.cantidad
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "cantidad",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-gramos">
                    Gramos consumidos
                  </label>

                  <input
                    id="impresion-gramos"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={
                      formulario.gramos
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "gramos",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-horas">
                    Horas
                  </label>

                  <input
                    id="impresion-horas"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={
                      formulario.horas
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "horas",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-minutos">
                    Minutos
                  </label>

                  <input
                    id="impresion-minutos"
                    type="number"
                    min="0"
                    max="59"
                    step="1"
                    placeholder="0"
                    value={
                      formulario.minutos
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "minutos",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>

                <div className="impresionFormGroup">
                  <label htmlFor="impresion-resultado">
                    Resultado
                  </label>

                  <select
                    id="impresion-resultado"
                    value={
                      formulario.resultado
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "resultado",
                        evento.target
                          .value
                      )
                    }
                  >
                    {RESULTADOS.map(
                      (resultado) => (
                        <option
                          key={
                            resultado
                          }
                          value={
                            resultado
                          }
                        >
                          {resultado}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="impresionFormGroup impresionFormObservaciones">
                  <label htmlFor="impresion-observaciones">
                    Observaciones
                  </label>

                  <textarea
                    id="impresion-observaciones"
                    rows="5"
                    maxLength={600}
                    placeholder="Problemas, ajustes, motivo de falla o aclaraciones..."
                    value={
                      formulario.observaciones
                    }
                    onChange={(
                      evento
                    ) =>
                      actualizarCampo(
                        "observaciones",
                        evento.target
                          .value
                      )
                    }
                  />
                </div>
              </div>

              <div className="modalActions">
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={
                    cerrarModal
                  }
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
                    ? "Guardando..."
                    : impresionEditandoId !==
                        null
                      ? "Guardar cambios"
                      : "Guardar impresión"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Impresiones;