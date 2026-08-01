import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import "./ToastGlobal.css";

const EVENTO_TOAST = "skylab:mostrar-toast";
const DURACION_PREDETERMINADA = 3500;
const LIMITE_VISIBLE = 4;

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
    return "Ocurrió un inconveniente.";
  }
}

function normalizarTipo(tipo) {
  const tiposPermitidos = [
    "exito",
    "error",
    "advertencia",
    "informacion",
  ];

  if (tiposPermitidos.includes(tipo)) {
    return tipo;
  }

  return "informacion";
}

function obtenerTituloPredeterminado(tipo) {
  const titulos = {
    exito: "Operación exitosa",
    error: "Ocurrió un error",
    advertencia: "Atención",
    informacion: "Información",
  };

  return titulos[tipo] || titulos.informacion;
}

function obtenerIcono(tipo) {
  const iconos = {
    exito: "✓",
    error: "×",
    advertencia: "!",
    informacion: "i",
  };

  return iconos[tipo] || iconos.informacion;
}

export default function ToastGlobal() {
  const [notificaciones, setNotificaciones] = useState([]);

  const temporizadoresRef = useRef(new Map());

  const eliminarToast = useCallback((id) => {
    const temporizador =
      temporizadoresRef.current.get(id);

    if (temporizador) {
      window.clearTimeout(temporizador);
      temporizadoresRef.current.delete(id);
    }

    setNotificaciones((notificacionesActuales) =>
      notificacionesActuales.map((notificacion) =>
        notificacion.id === id
          ? {
              ...notificacion,
              cerrando: true,
            }
          : notificacion
      )
    );

    window.setTimeout(() => {
      setNotificaciones((notificacionesActuales) =>
        notificacionesActuales.filter(
          (notificacion) => notificacion.id !== id
        )
      );
    }, 220);
  }, []);

  const crearToast = useCallback(
    ({
      mensaje,
      titulo,
      tipo = "informacion",
      duracion = DURACION_PREDETERMINADA,
    }) => {
      const tipoNormalizado = normalizarTipo(tipo);

      const nuevaNotificacion = {
        id: `${Date.now()}-${Math.random()
          .toString(16)
          .slice(2)}`,
        titulo:
          convertirMensaje(titulo) ||
          obtenerTituloPredeterminado(tipoNormalizado),
        mensaje: convertirMensaje(mensaje),
        tipo: tipoNormalizado,
        duracion:
          Number(duracion) > 0
            ? Number(duracion)
            : DURACION_PREDETERMINADA,
        cerrando: false,
      };

      setNotificaciones((notificacionesActuales) => {
        const nuevasNotificaciones = [
          nuevaNotificacion,
          ...notificacionesActuales,
        ];

        return nuevasNotificaciones.slice(
          0,
          LIMITE_VISIBLE
        );
      });

      const temporizador = window.setTimeout(() => {
        eliminarToast(nuevaNotificacion.id);
      }, nuevaNotificacion.duracion);

      temporizadoresRef.current.set(
        nuevaNotificacion.id,
        temporizador
      );
    },
    [eliminarToast]
  );

  useEffect(() => {
    const manejarToast = (evento) => {
      const detalle = evento.detail || {};

      crearToast({
        mensaje: detalle.mensaje,
        titulo: detalle.titulo,
        tipo: detalle.tipo,
        duracion: detalle.duracion,
      });
    };

    window.addEventListener(
      EVENTO_TOAST,
      manejarToast
    );

    window.mostrarToast = ({
      mensaje = "",
      titulo = "",
      tipo = "informacion",
      duracion = DURACION_PREDETERMINADA,
    } = {}) => {
      window.dispatchEvent(
        new CustomEvent(EVENTO_TOAST, {
          detail: {
            mensaje,
            titulo,
            tipo,
            duracion,
          },
        })
      );
    };

    window.toastExito = (
      mensaje,
      titulo = "Operación exitosa"
    ) => {
      window.mostrarToast({
        mensaje,
        titulo,
        tipo: "exito",
      });
    };

    window.toastError = (
      mensaje,
      titulo = "Ocurrió un error"
    ) => {
      window.mostrarToast({
        mensaje,
        titulo,
        tipo: "error",
        duracion: 5000,
      });
    };

    window.toastAdvertencia = (
      mensaje,
      titulo = "Atención"
    ) => {
      window.mostrarToast({
        mensaje,
        titulo,
        tipo: "advertencia",
        duracion: 4500,
      });
    };

    window.toastInformacion = (
      mensaje,
      titulo = "Información"
    ) => {
      window.mostrarToast({
        mensaje,
        titulo,
        tipo: "informacion",
      });
    };

    return () => {
      window.removeEventListener(
        EVENTO_TOAST,
        manejarToast
      );

      delete window.mostrarToast;
      delete window.toastExito;
      delete window.toastError;
      delete window.toastAdvertencia;
      delete window.toastInformacion;

      temporizadoresRef.current.forEach(
        (temporizador) => {
          window.clearTimeout(temporizador);
        }
      );

      temporizadoresRef.current.clear();
    };
  }, [crearToast]);

  if (notificaciones.length === 0) {
    return null;
  }

  return (
    <div
      className="toast-global-contenedor"
      aria-live="polite"
      aria-atomic="false"
    >
      {notificaciones.map((notificacion) => (
        <div
          key={notificacion.id}
          className={[
            "toast-global",
            `toast-global--${notificacion.tipo}`,
            notificacion.cerrando
              ? "toast-global--cerrando"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
          role={
            notificacion.tipo === "error"
              ? "alert"
              : "status"
          }
        >
          <div className="toast-global__barra" />

          <div className="toast-global__icono">
            {obtenerIcono(notificacion.tipo)}
          </div>

          <div className="toast-global__contenido">
            <h3 className="toast-global__titulo">
              {notificacion.titulo}
            </h3>

            {notificacion.mensaje && (
              <p className="toast-global__mensaje">
                {notificacion.mensaje}
              </p>
            )}
          </div>

          <button
            type="button"
            className="toast-global__cerrar"
            aria-label="Cerrar notificación"
            onClick={() =>
              eliminarToast(notificacion.id)
            }
          >
            ×
          </button>

          <div
            className="toast-global__progreso"
            style={{
              animationDuration: `${notificacion.duracion}ms`,
            }}
          />
        </div>
      ))}
    </div>
  );
}