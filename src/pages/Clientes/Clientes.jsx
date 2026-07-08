import { useState } from "react";
import "./Clientes.css";

const clientesIniciales = [];

function Clientes() {
  const [clientes, setClientes] = useState(clientesIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState({
    nombre: "",
    telefono: "",
    email: "",
    instagram: "",
  });

  const clientesFiltrados = clientes.filter((cliente) =>
    cliente.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  function abrirModal() {
    setFormulario({
      nombre: "",
      telefono: "",
      email: "",
      instagram: "",
    });
    setModalAbierto(true);
  }

  function cerrarModal() {
    setModalAbierto(false);
  }

  function guardarCliente(e) {
    e.preventDefault();

    if (!formulario.nombre.trim()) {
      alert("El nombre del cliente es obligatorio.");
      return;
    }

    const nuevoCliente = {
      id: Date.now(),
      ...formulario,
    };

    setClientes([...clientes, nuevoCliente]);
    cerrarModal();
  }

  function eliminarCliente(id) {
    const confirmar = confirm("¿Eliminar este cliente?");
    if (!confirmar) return;

    setClientes(clientes.filter((cliente) => cliente.id !== id));
  }

  return (
    <div className="clientesPage">
      <div className="clientesHeader">
        <div>
          <h1>Clientes</h1>
          <p>Administrá los clientes de Skylab3D.</p>
        </div>

        <button className="primaryButton" onClick={abrirModal}>
          Nuevo cliente
        </button>
      </div>

      <div className="clientesToolbar">
        <input
          type="text"
          placeholder="Buscar cliente..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="clientesTable">
        <div className="clientesTableHeader">
          <span>Nombre</span>
          <span>Teléfono</span>
          <span>Email</span>
          <span>Instagram</span>
          <span>Acciones</span>
        </div>

        {clientesFiltrados.length === 0 ? (
          <div className="emptyState">Todavía no hay clientes cargados.</div>
        ) : (
          clientesFiltrados.map((cliente) => (
            <div className="clientesTableRow" key={cliente.id}>
              <span>{cliente.nombre}</span>
              <span>{cliente.telefono || "-"}</span>
              <span>{cliente.email || "-"}</span>
              <span>{cliente.instagram || "-"}</span>

              <span>
                <button
                  className="dangerButton"
                  onClick={() => eliminarCliente(cliente.id)}
                >
                  Eliminar
                </button>
              </span>
            </div>
          ))
        )}
      </div>

      {modalAbierto && (
        <div className="modalOverlay">
          <div className="modal">
            <h2>Nuevo cliente</h2>

            <form onSubmit={guardarCliente}>
              <label>Nombre *</label>

              <input
                type="text"
                value={formulario.nombre}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    nombre: e.target.value,
                  })
                }
              />

              <label>Teléfono</label>

              <input
                type="text"
                inputMode="numeric"
                maxLength={20}
                value={formulario.telefono}
                onChange={(e) => {
                  const soloNumeros = e.target.value.replace(/\D/g, "");

                  setFormulario({
                    ...formulario,
                    telefono: soloNumeros,
                  });
                }}
              />

              <label>Email</label>

              <input
                type="email"
                value={formulario.email}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    email: e.target.value,
                  })
                }
              />

              <label>Instagram</label>

              <input
                type="text"
                value={formulario.instagram}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    instagram: e.target.value,
                  })
                }
              />

              <div className="modalActions">
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={cerrarModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primaryButton"
                >
                  Guardar cliente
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