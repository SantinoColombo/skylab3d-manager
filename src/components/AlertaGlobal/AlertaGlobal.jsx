import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import "./AlertaGlobal.css";

const EVENTO_ALERTA = "skylab:mostrar-alerta";

function convertirMensaje(mensaje) {
  if (mensaje === null || mensaje === undefined) {
    return "";
  }

  if (typeof mensaje === "string") {
    return mensaje;
  }

  if (mensaje instanceof Error) {
    return mensaje.message;
  }

  try {
    return String(mensaje);
  } catch {
    return "Ocurrió un error.";
  }
}

export default function AlertaGlobal() {
  const [alertaActual, setAlertaActual] = useState(null);

  const colaAlertasRef = useRef([]);
  const elementoAnteriorRef = useRef(null);
  const botonAceptarRef = useRef(null);

  const mostrarSiguienteAlerta = useCallback(() => {
    if (colaAlertasRef.current.length === 0) {
      setAlertaActual(null);
      return;
    }

    const siguienteAlerta =
      colaAlertasRef.current.shift();

    setAlertaActual(siguienteAlerta);
  }, []);

  const cerrarAlerta = useCallback(() => {
    setAlertaActual(null);

    window.setTimeout(() => {
      const elementoAnterior =
        elementoAnteriorRef.current;

      if (
        elementoAnterior &&
        elementoAnterior.isConnected &&
        typeof elementoAnterior.focus === "function"
      ) {
        elementoAnterior.focus();
      } else {
        window.focus();
      }

      mostrarSiguienteAlerta();
    }, 50);
  }, [mostrarSiguienteAlerta]);

  useEffect(() => {
    const manejarAlerta = (evento) => {
      const detalle = evento.detail || {};

      const nuevaAlerta = {
        id: `${Date.now()}-${Math.random()}`,
        titulo: detalle.titulo || "Atención",
        mensaje: convertirMensaje(detalle.mensaje),
        tipo: detalle.tipo || "advertencia",
      };

      elementoAnteriorRef.current =
        detalle.elementoAnterior ||
        document.activeElement;

      setAlertaActual((alertaAbierta) => {
        if (alertaAbierta) {
          colaAlertasRef.current.push(
            nuevaAlerta
          );

          return alertaAbierta;
        }

        return nuevaAlerta;
      });
    };

    window.addEventListener(
      EVENTO_ALERTA,
      manejarAlerta
    );

    return () => {
      window.removeEventListener(
        EVENTO_ALERTA,
        manejarAlerta
      );
    };
  }, []);

  useEffect(() => {
    const alertaNativa = window.alert;

    window.alert = (mensaje) => {
      const elementoAnterior =
        document.activeElement;

      window.dispatchEvent(
        new CustomEvent(EVENTO_ALERTA, {
          detail: {
            titulo: "Atención",
            mensaje: convertirMensaje(mensaje),
            tipo: "advertencia",
            elementoAnterior,
          },
        })
      );
    };

    window.mostrarAlerta = ({
      titulo = "Atención",
      mensaje = "",
      tipo = "advertencia",
    } = {}) => {
      const elementoAnterior =
        document.activeElement;

      window.dispatchEvent(
        new CustomEvent(EVENTO_ALERTA, {
          detail: {
            titulo,
            mensaje: convertirMensaje(mensaje),
            tipo,
            elementoAnterior,
          },
        })
      );
    };

    return () => {
      window.alert = alertaNativa;
      delete window.mostrarAlerta;
    };
  }, []);

  useEffect(() => {
    if (!alertaActual) {
      return;
    }

    const enfocarBoton = window.setTimeout(() => {
      botonAceptarRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(enfocarBoton);
    };
  }, [alertaActual]);

  useEffect(() => {
    if (!alertaActual) {
      return;
    }

    const manejarTeclado = (evento) => {
      if (
        evento.key === "Enter" ||
        evento.key === "Escape"
      ) {
        evento.preventDefault();
        cerrarAlerta();
      }
    };

    document.addEventListener(
      "keydown",
      manejarTeclado
    );

    return () => {
      document.removeEventListener(
        "keydown",
        manejarTeclado
      );
    };
  }, [alertaActual, cerrarAlerta]);

  if (!alertaActual) {
    return null;
  }

  return (
    <div
      className="alerta-global-overlay"
      role="presentation"
    >
      <div
        className={`alerta-global alerta-global--${alertaActual.tipo}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alerta-global-titulo"
        aria-describedby="alerta-global-mensaje"
      >
        <div className="alerta-global__cabecera">
          <div className="alerta-global__icono">
            !
          </div>

          <div className="alerta-global__titulos">
            <h2
              id="alerta-global-titulo"
              className="alerta-global__titulo"
            >
              {alertaActual.titulo}
            </h2>

            <p className="alerta-global__subtitulo">
              Skylab3D Manager
            </p>
          </div>
        </div>

        <div className="alerta-global__contenido">
          <p
            id="alerta-global-mensaje"
            className="alerta-global__mensaje"
          >
            {alertaActual.mensaje}
          </p>
        </div>

        <div className="alerta-global__acciones">
          <button
            ref={botonAceptarRef}
            type="button"
            className="alerta-global__boton"
            onClick={cerrarAlerta}
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}