import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const menuItems = [
  { name: "Dashboard", path: "/" },
  { name: "Presupuestos", path: "/presupuestos" },
  { name: "Clientes", path: "/clientes" },
  { name: "Productos", path: "/productos" },
  { name: "Pedidos", path: "/pedidos" },
  { name: "Impresiones", path: "/impresiones" },
  { name: "Configuración", path: "/configuracion" },
];

const inicial = {
  nombre: "Skylab3D",
  logo_data_url: "",
};

function Sidebar() {
  const [configuracion, setConfiguracion] =
    useState(inicial);

  useEffect(() => {
    cargarConfiguracion();

    function manejarActualizacion(evento) {
      setConfiguracion((anterior) => ({
        ...anterior,
        ...(evento.detail || {}),
      }));
    }

    window.addEventListener(
      "skylab:configuracion-actualizada",
      manejarActualizacion
    );

    return () => {
      window.removeEventListener(
        "skylab:configuracion-actualizada",
        manejarActualizacion
      );
    };
  }, []);

  async function cargarConfiguracion() {
    try {
      const datos = await window.api.configuracion.obtener();

      setConfiguracion({
        ...inicial,
        ...datos,
      });
    } catch (error) {
      console.error(
        "No se pudo cargar la configuración del Sidebar:",
        error
      );
    }
  }

  return (
    <aside className="sidebar">
      <div className="logo">
        {configuracion.logo_data_url && (
          <img
            src={configuracion.logo_data_url}
            alt=""
            style={{
              width: 42,
              height: 42,
              objectFit: "contain",
              marginBottom: 10,
              borderRadius: 10,
            }}
          />
        )}

        <h1>{configuracion.nombre}</h1>
        <span>Manager</span>
      </div>

      <nav className="menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "menuButton active" : "menuButton"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
