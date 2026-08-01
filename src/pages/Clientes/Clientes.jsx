import { useEffect, useState } from "react";
import "./Clientes.css";

const formularioVacio = {
  nombre: "",
  telefono: "",
};

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditandoId, setClienteEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  useEffect(() => {
    cargarClientes();
  }, []);

  async function cargarClientes() {
    try {
      const data = await window.api.clientes.obtener();
      setClientes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar clientes:", error);
      alert("No se pudieron cargar los clientes.");
    }
  }

  const clientesFiltrados = clientes.filter((cliente) => {
    const texto = busqueda.toLowerCase().trim();

    return (
      cliente.nombre.toLowerCase().includes(texto) ||
      (cliente.telefono || "").toLowerCase().includes(texto)
    );
  });

  function abrirModalNuevo() {
    setClienteEditandoId(null);
    setFormulario(formularioVacio);
    setModalAbierto(true);
  }

  function abrirModalEditar(cliente) {
    setClienteEditandoId(cliente.id);

    setFormulario({
      nombre: cliente.nombre || "",
      telefono: cliente.telefono || "",
    });

    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);
    setClienteEditandoId(null);
    setFormulario(formularioVacio);
  }

  function actualizarCampo(campo, valor) {
    setFormulario((formularioAnterior) => ({
      ...formularioAnterior,
      [campo]: valor,
    }));
  }

  async function guardarCliente(evento) {
    evento.preventDefault();

    if (!formulario.nombre.trim()) {
      alert("El nombre del cliente es obligatorio.");
      return;
    }

    if (!formulario.telefono.trim()) {
      alert("El teléfono del cliente es obligatorio.");
      return;
    }

    setGuardando(true);

    try {
      const datosCliente = {
        nombre: formulario.nombre.trim(),
        telefono: formulario.telefono.trim(),
      };

      if (clienteEditandoId !== null) {
        await window.api.clientes.editar({
          id: clienteEditandoId,
          ...datosCliente,
        });
      } else {
        await window.api.clientes.crear(datosCliente);
      }

      await cargarClientes();

      setModalAbierto(false);
      setClienteEditandoId(null);
      setFormulario(formularioVacio);
    } catch (error) {
      console.error("Error al guardar cliente:", error);

      alert(
        error?.message ||
          "No se pudo guardar el cliente."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarCliente(cliente) {
    const confirmado = await window.confirmar({
      titulo: "Eliminar cliente",
      mensaje: `¿Seguro que querés eliminar a "${cliente.nombre}"? Esta acción no se puede deshacer.`,
      textoConfirmar: "Eliminar",
      textoCancelar: "Cancelar",
      peligro: true,
    });

    if (!confirmado) return;

    setEliminandoId(cliente.id);

    try {
      await window.api.clientes.eliminar(cliente.id);
      await cargarClientes();
    } catch (error) {
      console.error("Error al eliminar cliente:", error);

      alert(
        error?.message ||
          "No se pudo eliminar el cliente."
      );
    } finally {
      setEliminandoId(null);
    }
  }

  return (
    <div className="clientesPage">
      <div className="clientesHeader">
        <div>
          <h1>Clientes</h1>
          <p>Administrá los clientes de Skylab3D.</p>
        </div>

        <button
          type="button"
          className="primaryButton"
          onClick={abrirModalNuevo}
        >
          Nuevo cliente
        </button>
      </div>

      <div className="clientesSummary">
        <span>Clientes registrados</span>
        <strong>{clientes.length}</strong>
      </div>

      <div className="clientesToolbar">
        <input
          type="text"
          placeholder="Buscar por nombre o teléfono..."
          value={busqueda}
          onChange={(evento) =>
            setBusqueda(evento.target.value)
          }
        />
      </div>

      <div className="clientesTable">
        <div className="clientesTableHeader">
          <span>Nombre</span>
          <span>Teléfono</span>
          <span>Acciones</span>
        </div>

        {clientesFiltrados.length === 0 ? (
          <div className="emptyState">
            {clientes.length === 0
              ? "Todavía no hay clientes cargados."
              : "No se encontraron clientes."}
          </div>
        ) : (
          clientesFiltrados.map((cliente) => (
            <div
              className="clientesTableRow"
              key={cliente.id}
            >
              <span>{cliente.nombre}</span>
              <span>{cliente.telefono || "-"}</span>

              <div className="clientActions">
                <button
                  type="button"
                  className="editButton"
                  onClick={() =>
                    abrirModalEditar(cliente)
                  }
                  disabled={eliminandoId === cliente.id}
                >
                  Editar
                </button>

                <button
                  type="button"
                  className="dangerButton"
                  onClick={() =>
                    eliminarCliente(cliente)
                  }
                  disabled={eliminandoId === cliente.id}
                >
                  {eliminandoId === cliente.id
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
          <div className="modal">
            <h2>
              {clienteEditandoId !== null
                ? "Editar cliente"
                : "Nuevo cliente"}
            </h2>

            <form onSubmit={guardarCliente}>
              <label htmlFor="cliente-nombre">
                Nombre *
              </label>

              <input
                id="cliente-nombre"
                type="text"
                autoFocus
                value={formulario.nombre}
                onChange={(evento) =>
                  actualizarCampo(
                    "nombre",
                    evento.target.value
                  )
                }
              />

              <label htmlFor="cliente-telefono">
                Teléfono *
              </label>

              <input
                id="cliente-telefono"
                type="tel"
                inputMode="tel"
                maxLength={20}
                placeholder="Ejemplo: 11 1234-5678"
                value={formulario.telefono}
                onChange={(evento) => {
                  const telefonoPermitido =
                    evento.target.value.replace(
                      /[^0-9+\-()\s]/g,
                      ""
                    );

                  actualizarCampo(
                    "telefono",
                    telefonoPermitido
                  );
                }}
              />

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
                    ? "Guardando..."
                    : clienteEditandoId !== null
                      ? "Guardar cambios"
                      : "Guardar cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Clientes;