import { useEffect, useState } from "react";

function Header() {
  const [nombre, setNombre] = useState("Skylab3D");

  useEffect(() => {
    cargarConfiguracion();

    function manejarActualizacion(evento) {
      setNombre(evento.detail?.nombre || "Skylab3D");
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
      setNombre(datos?.nombre || "Skylab3D");
    } catch (error) {
      console.error(
        "No se pudo cargar la configuración del Header:",
        error
      );
    }
  }

  return (
    <div style={{ marginBottom: 35 }}>
      <h1
        style={{
          color: "white",
          fontSize: 34,
        }}
      >
        Dashboard
      </h1>

      <p
        style={{
          color: "#A1A1AA",
          marginTop: 6,
        }}
      >
        Bienvenido a {nombre} Manager.
      </p>
    </div>
  );
}

export default Header;
