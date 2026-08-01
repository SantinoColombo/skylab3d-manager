import {
  HashRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Clientes from "./pages/Clientes/Clientes";
import Presupuestos from "./pages/Presupuestos/Presupuestos";
import Productos from "./pages/Productos/Productos";
import Pedidos from "./pages/Pedidos/Pedidos";
import Configuracion from "./pages/Configuracion/Configuracion";
import Impresiones from "./pages/Impresiones/Impresiones";
import BienvenidaInicial from "./components/BienvenidaInicial/BienvenidaInicial";

function App() {
  return (
    <HashRouter>
      <MainLayout>
        <Routes>
          <Route
            path="/"
            element={<Dashboard />}
          />

          <Route
            path="/clientes"
            element={<Clientes />}
          />

          <Route
            path="/presupuestos"
            element={<Presupuestos />}
          />

          <Route
            path="/productos"
            element={<Productos />}
          />

          <Route
            path="/pedidos"
            element={<Pedidos />}
          />

          <Route
            path="/impresiones"
            element={<Impresiones />}
          />

          <Route
            path="/configuracion"
            element={<Configuracion />}
          />
        </Routes>
      </MainLayout>

      <BienvenidaInicial />
    </HashRouter>
  );
}

export default App;
