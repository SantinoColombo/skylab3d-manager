import { useCallback, useEffect, useRef, useState } from "react";
import "./ConfirmacionGlobal.css";

const EVENTO_CONFIRMACION = "skylab:mostrar-confirmacion";

function convertirTexto(valor, textoPredeterminado = "") {
  if (valor === null || valor === undefined) {
    return textoPredeterminado;
  }

  try {
    return String(valor);
  } catch {
    return textoPredeterminado;
  }
}

export default function ConfirmacionGlobal() {
  const [confirmacion, setConfirmacion] = useState(null);

  const resolverRef = useRef(null);
  const elementoAnteriorRef = useRef(null);
  const botonCancelarRef = useRef(null);

  const finalizarConfirmacion = useCallback((resultado) => {
    const resolver = resolverRef.current;

    resolverRef.current = null;
    setConfirmacion(null);

    if (typeof resolver === "function") {
      resolver(resultado);
    }

    window.setTimeout(() => {
      const elementoAnterior = elementoAnteriorRef.current;

      if (
        elementoAnterior &&
        elementoAnterior.isConnected &&
        typeof elementoAnterior.focus === "function"
      ) {
        elementoAnterior.focus();
      } else {
        window.focus();
      }
    }, 50);
  }, []);

  useEffect(() => {
    function manejarConfirmacion(evento) {
      const detalle = evento.detail || {};

      elementoAnteriorRef.current = document.activeElement;
      resolverRef.current = detalle.resolver;

      setConfirmacion({
        titulo: convertirTexto(
          detalle.titulo,
          "Confirmar operación"
        ),

        mensaje: convertirTexto(
          detalle.mensaje,
          "¿Seguro que querés continuar?"
        ),

        textoConfirmar: convertirTexto(
          detalle.textoConfirmar,
          "Confirmar"
        ),

        textoCancelar: convertirTexto(
          detalle.textoCancelar,
          "Cancelar"
        ),

        peligro: detalle.peligro !== false,
      });
    }

    window.addEventListener(
      EVENTO_CONFIRMACION,
      manejarConfirmacion
    );

    window.confirmar = ({
      titulo = "Confirmar operación",
      mensaje = "¿Seguro que querés continuar?",
      textoConfirmar = "Confirmar",
      textoCancelar = "Cancelar",
      peligro = true,
    } = {}) => {
      return new Promise((resolver) => {
        window.dispatchEvent(
          new CustomEvent(EVENTO_CONFIRMACION, {
            detail: {
              titulo,
              mensaje,
              textoConfirmar,
              textoCancelar,
              peligro,
              resolver,
            },
          })
        );
      });
    };

    return () => {
      window.removeEventListener(
        EVENTO_CONFIRMACION,
        manejarConfirmacion
      );

      delete window.confirmar;

      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!confirmacion) return;

    const temporizador = window.setTimeout(() => {
      botonCancelarRef.current?.focus();
    }, 50);

    function manejarTeclado(evento) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        finalizarConfirmacion(false);
      }

      if (evento.key === "Enter") {
        evento.preventDefault();
        finalizarConfirmacion(true);
      }
    }

    document.addEventListener("keydown", manejarTeclado);

    return () => {
      window.clearTimeout(temporizador);
      document.removeEventListener("keydown", manejarTeclado);
    };
  }, [confirmacion, finalizarConfirmacion]);

  if (!confirmacion) {
    return null;
  }

  return (
    <div
      className="confirmacion-global-overlay"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) {
          finalizarConfirmacion(false);
        }
      }}
    >
      <div
        className="confirmacion-global"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmacion-global-titulo"
        aria-describedby="confirmacion-global-mensaje"
      >
        <div className="confirmacion-global__cabecera">
          <div
            className={`confirmacion-global__icono ${
              confirmacion.peligro
                ? "confirmacion-global__icono--peligro"
                : ""
            }`}
          >
            !
          </div>

          <div>
            <h2
              id="confirmacion-global-titulo"
              className="confirmacion-global__titulo"
            >
              {confirmacion.titulo}
            </h2>

            <p className="confirmacion-global__subtitulo">
              Skylab3D Manager
            </p>
          </div>
        </div>

        <div className="confirmacion-global__contenido">
          <p
            id="confirmacion-global-mensaje"
            className="confirmacion-global__mensaje"
          >
            {confirmacion.mensaje}
          </p>
        </div>

        <div className="confirmacion-global__acciones">
          <button
            ref={botonCancelarRef}
            type="button"
            className="confirmacion-global__boton confirmacion-global__boton--cancelar"
            onClick={() => finalizarConfirmacion(false)}
          >
            {confirmacion.textoCancelar}
          </button>

          <button
            type="button"
            className={`confirmacion-global__boton ${
              confirmacion.peligro
                ? "confirmacion-global__boton--peligro"
                : "confirmacion-global__boton--confirmar"
            }`}
            onClick={() => finalizarConfirmacion(true)}
          >
            {confirmacion.textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}