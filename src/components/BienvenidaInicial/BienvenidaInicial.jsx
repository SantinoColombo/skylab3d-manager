import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import "./BienvenidaInicial.css";

function BienvenidaInicial() {
  const navigate = useNavigate();

  const [visible, setVisible] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    comprobarConfiguracion();

    function manejarConfiguracionGuardada() {
      setVisible(false);
    }

    window.addEventListener(
      "skylab:configuracion-inicial-completada",
      manejarConfiguracionGuardada
    );

    return () => {
      window.removeEventListener(
        "skylab:configuracion-inicial-completada",
        manejarConfiguracionGuardada
      );
    };
  }, []);

  async function comprobarConfiguracion() {
    try {
      const configuracion =
        await window.api.configuracion.obtener();

      setVisible(
        Number(
          configuracion
            ?.configuracion_inicial_completada
        ) !== 1
      );
    } catch (error) {
      console.error(
        "No se pudo comprobar la configuración inicial:",
        error
      );

      setVisible(false);
    } finally {
      setCargando(false);
    }
  }

  function irAConfiguracion() {
    setVisible(false);
    navigate("/configuracion");
  }

  if (cargando || !visible) {
    return null;
  }

  return (
    <div className="bienvenidaInicialOverlay">
      <div
        className="bienvenidaInicialModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bienvenida-inicial-titulo"
      >
        <div className="bienvenidaInicialIcono">
          3D
        </div>

        <h2 id="bienvenida-inicial-titulo">
          ¡Bienvenido!
        </h2>

        <p>
          Antes de comenzar, configurá los datos de tu
          emprendimiento para personalizar el programa y
          los presupuestos PDF.
        </p>

        <button
          type="button"
          onClick={irAConfiguracion}
        >
          Configurar ahora
        </button>
      </div>
    </div>
  );
}

export default BienvenidaInicial;
