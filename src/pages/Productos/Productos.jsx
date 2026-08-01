import { useEffect, useMemo, useState } from "react";
import "./Productos.css";

const formularioVacio = {
  nombre: "",
  categoria: "",
  descripcion: "",
  precio: "",
  activo: true,
};

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function Productos() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditandoId, setProductoEditandoId] =
    useState(null);

  const [formulario, setFormulario] =
    useState(formularioVacio);

  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [eliminandoId, setEliminandoId] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  async function cargarProductos() {
    setCargando(true);

    try {
      const datos = await window.api.productos.obtener();

      setProductos(
        Array.isArray(datos) ? datos : []
      );
    } catch (error) {
      console.error("Error al cargar productos:", error);
      alert("No se pudieron cargar los productos.");
    } finally {
      setCargando(false);
    }
  }

  const productosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return productos.filter((producto) => {
      const coincideBusqueda =
        producto.nombre.toLowerCase().includes(texto) ||
        (producto.categoria || "")
          .toLowerCase()
          .includes(texto) ||
        (producto.descripcion || "")
          .toLowerCase()
          .includes(texto);

      const coincideEstado =
        filtroEstado === "todos" ||
        (filtroEstado === "activos" &&
          Number(producto.activo) === 1) ||
        (filtroEstado === "inactivos" &&
          Number(producto.activo) === 0);

      return coincideBusqueda && coincideEstado;
    });
  }, [productos, busqueda, filtroEstado]);

  const cantidadActivos = productos.filter(
    (producto) => Number(producto.activo) === 1
  ).length;

  const cantidadInactivos =
    productos.length - cantidadActivos;

  function abrirModalNuevo() {
    setProductoEditandoId(null);
    setFormulario(formularioVacio);
    setModalAbierto(true);
  }

  function abrirModalEditar(producto) {
    setProductoEditandoId(producto.id);

    setFormulario({
      nombre: producto.nombre || "",
      categoria: producto.categoria || "",
      descripcion: producto.descripcion || "",
      precio: String(producto.precio ?? ""),
      activo: Number(producto.activo) === 1,
    });

    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);
    setProductoEditandoId(null);
    setFormulario(formularioVacio);
  }

  function actualizarCampo(campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  async function guardarProducto(evento) {
    evento.preventDefault();

    const nombre = formulario.nombre.trim();
    const precio = Number(formulario.precio);

    if (!nombre) {
      alert("El nombre del producto es obligatorio.");
      return;
    }

    if (
      formulario.precio === "" ||
      Number.isNaN(precio) ||
      precio < 0
    ) {
      alert("Ingresá un precio válido.");
      return;
    }

    setGuardando(true);

    try {
      const productoPreparado = {
        nombre,
        categoria: formulario.categoria.trim(),
        descripcion: formulario.descripcion.trim(),
        precio,
        activo: formulario.activo,
      };

      if (productoEditandoId !== null) {
        await window.api.productos.editar({
          id: productoEditandoId,
          ...productoPreparado,
        });
      } else {
        await window.api.productos.crear(
          productoPreparado
        );
      }

      await cargarProductos();

      setModalAbierto(false);
      setProductoEditandoId(null);
      setFormulario(formularioVacio);
    } catch (error) {
      console.error("Error al guardar producto:", error);

      alert(
        error?.message ||
          "No se pudo guardar el producto."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(producto) {
    const nuevoEstado = Number(producto.activo) !== 1;

    try {
      await window.api.productos.cambiarEstado(
        producto.id,
        nuevoEstado
      );

      await cargarProductos();
    } catch (error) {
      console.error(
        "Error al cambiar el estado del producto:",
        error
      );

      alert("No se pudo cambiar el estado del producto.");
    }
  }

  async function eliminarProducto(producto) {
    const confirmado = await window.confirmar({
      titulo: "Eliminar producto",
      mensaje: `¿Seguro que querés eliminar el producto "${producto.nombre}"? Esta acción no se puede deshacer.`,
      textoConfirmar: "Eliminar",
      textoCancelar: "Cancelar",
      peligro: true,
    });

    if (!confirmado) return;

    setEliminandoId(producto.id);

    try {
      await window.api.productos.eliminar(producto.id);
      await cargarProductos();
    } catch (error) {
      console.error("Error al eliminar producto:", error);

      alert(
        error?.message ||
          "No se pudo eliminar el producto."
      );
    } finally {
      setEliminandoId(null);
    }
  }

  return (
    <div className="productosPage">
      <div className="productosHeader">
        <div>
          <h1>Productos</h1>

          <p>
            Administrá el catálogo de productos de
            Skylab3D.
          </p>
        </div>

        <button
          type="button"
          className="primaryButton"
          onClick={abrirModalNuevo}
        >
          Nuevo producto
        </button>
      </div>

      <div className="productosSummary">
        <div className="productoSummaryCard">
          <span>Total de productos</span>
          <strong>{productos.length}</strong>
        </div>

        <div className="productoSummaryCard">
          <span>Productos activos</span>
          <strong>{cantidadActivos}</strong>
        </div>

        <div className="productoSummaryCard">
          <span>Productos inactivos</span>
          <strong>{cantidadInactivos}</strong>
        </div>
      </div>

      <div className="productosToolbar">
        <input
          type="text"
          placeholder="Buscar por nombre, categoría o descripción..."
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
          <option value="todos">
            Todos los productos
          </option>

          <option value="activos">
            Solo activos
          </option>

          <option value="inactivos">
            Solo inactivos
          </option>
        </select>
      </div>

      <div className="productosTable">
        <div className="productosTableHeader">
          <span>Producto</span>
          <span>Categoría</span>
          <span>Descripción</span>
          <span>Precio</span>
          <span>Estado</span>
          <span>Acciones</span>
        </div>

        {cargando ? (
          <div className="productosEmptyState">
            Cargando productos...
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="productosEmptyState">
            {productos.length === 0
              ? "Todavía no hay productos cargados."
              : "No se encontraron productos."}
          </div>
        ) : (
          productosFiltrados.map((producto) => {
            const productoActivo =
              Number(producto.activo) === 1;

            const eliminando =
              eliminandoId === producto.id;

            return (
              <div
                className="productosTableRow"
                key={producto.id}
              >
                <strong
                  className="productoNombre"
                  title={producto.nombre}
                >
                  {producto.nombre}
                </strong>

                <span title={producto.categoria || ""}>
                  {producto.categoria || "Sin categoría"}
                </span>

                <span
                  className="productoDescripcion"
                  title={producto.descripcion || ""}
                >
                  {producto.descripcion || "-"}
                </span>

                <strong className="productoPrecio">
                  {formatearDinero(producto.precio)}
                </strong>

                <span>
                  <button
                    type="button"
                    className={
                      productoActivo
                        ? "estadoProductoButton activo"
                        : "estadoProductoButton inactivo"
                    }
                    onClick={() =>
                      cambiarEstado(producto)
                    }
                    title="Cambiar estado"
                    disabled={eliminando}
                  >
                    {productoActivo
                      ? "Activo"
                      : "Inactivo"}
                  </button>
                </span>

                <div className="productoActions">
                  <button
                    type="button"
                    className="editButton"
                    onClick={() =>
                      abrirModalEditar(producto)
                    }
                    disabled={eliminando}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="dangerButton"
                    onClick={() =>
                      eliminarProducto(producto)
                    }
                    disabled={eliminando}
                  >
                    {eliminando
                      ? "Eliminando..."
                      : "Eliminar"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalAbierto && (
        <div className="modalOverlay">
          <div className="productoModal">
            <div className="productoModalHeader">
              <div>
                <h2>
                  {productoEditandoId !== null
                    ? "Editar producto"
                    : "Nuevo producto"}
                </h2>

                <p>
                  Completá la información del producto.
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

            <form onSubmit={guardarProducto}>
              <div className="productoFormGrid">
                <div className="productoFormGroup productoFormNombre">
                  <label htmlFor="producto-nombre">
                    Nombre *
                  </label>

                  <input
                    id="producto-nombre"
                    type="text"
                    autoFocus
                    maxLength={100}
                    placeholder="Ej: Llavero personalizado"
                    value={formulario.nombre}
                    onChange={(evento) =>
                      actualizarCampo(
                        "nombre",
                        evento.target.value
                      )
                    }
                  />
                </div>

                <div className="productoFormGroup">
                  <label htmlFor="producto-categoria">
                    Categoría
                  </label>

                  <input
                    id="producto-categoria"
                    type="text"
                    maxLength={60}
                    placeholder="Ej: Llaveros"
                    value={formulario.categoria}
                    onChange={(evento) =>
                      actualizarCampo(
                        "categoria",
                        evento.target.value
                      )
                    }
                  />
                </div>

                <div className="productoFormGroup">
                  <label htmlFor="producto-precio">
                    Precio *
                  </label>

                  <input
                    id="producto-precio"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={formulario.precio}
                    onChange={(evento) =>
                      actualizarCampo(
                        "precio",
                        evento.target.value
                      )
                    }
                  />
                </div>

                <div className="productoFormGroup productoFormDescripcion">
                  <label htmlFor="producto-descripcion">
                    Descripción
                  </label>

                  <textarea
                    id="producto-descripcion"
                    rows="5"
                    maxLength={500}
                    placeholder="Descripción, medidas, material, colores o cualquier aclaración..."
                    value={formulario.descripcion}
                    onChange={(evento) =>
                      actualizarCampo(
                        "descripcion",
                        evento.target.value
                      )
                    }
                  />
                </div>
              </div>

              <label className="productoEstadoCheck">
                <input
                  type="checkbox"
                  checked={formulario.activo}
                  onChange={(evento) =>
                    actualizarCampo(
                      "activo",
                      evento.target.checked
                    )
                  }
                />

                <span>
                  Producto disponible para presupuestos
                </span>
              </label>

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
                    : productoEditandoId !== null
                      ? "Guardar cambios"
                      : "Guardar producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Productos;