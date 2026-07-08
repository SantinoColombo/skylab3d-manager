import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const menuItems = [
  { name: "Dashboard", path: "/" },
  { name: "Presupuestos", path: "/presupuestos" },
  { name: "Clientes", path: "/clientes" },
  { name: "Productos", path: "/productos" },
  { name: "Pedidos", path: "/pedidos" },
  { name: "Historial", path: "/historial" },
  { name: "Configuración", path: "/configuracion" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="logo">
        <h1>Skylab3D</h1>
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