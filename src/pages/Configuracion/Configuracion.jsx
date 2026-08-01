import { useEffect, useState } from "react";
import "./Configuracion.css";

const formularioVacio = {
  nombre: "Skylab3D",
  subtitulo: "Diseño e impresión 3D",
  telefono: "",
  instagram: "",
  email: "",
  direccion: "",
  texto_pdf: "Gracias por confiar en Skylab3D.",
  logo_path: "",
  logo_data_url: "",
};

function Configuracion() {
  const [formulario, setFormulario] =
    useState(formularioVacio);

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  const [procesandoLogo, setProcesandoLogo] =
    useState(false);

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  function actualizarInterfaz(configuracion) {
    const detalle = {
      ...formularioVacio,
      ...(configuracion || {}),
    };

    document.title = `${detalle.nombre} Manager`;

    window.dispatchEvent(
      new CustomEvent(
        "skylab:configuracion-actualizada",
        {
          detail: detalle,
        }
      )
    );
  }

  async function cargarConfiguracion() {
    setCargando(true);

    try {
      const datos =
        await window.api.configuracion.obtener();

      setFormulario({
        ...formularioVacio,
        ...datos,
      });

      actualizarInterfaz(datos);
    } catch (error) {
      console.error(
        "Error al cargar la configuración:",
        error
      );

      alert(
        "No se pudo cargar la configuración."
      );
    } finally {
      setCargando(false);
    }
  }

  function actualizarCampo(campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  async function guardarConfiguracion(evento) {
    evento.preventDefault();

    if (!formulario.nombre.trim()) {
      alert(
        "El nombre del emprendimiento es obligatorio."
      );

      return;
    }

    if (!formulario.subtitulo.trim()) {
      alert(
        "El subtítulo del emprendimiento es obligatorio."
      );

      return;
    }

    setGuardando(true);

    try {
      const configuracionGuardada =
        await window.api.configuracion.guardar({
          ...formulario,
          nombre: formulario.nombre.trim(),
          subtitulo:
            formulario.subtitulo.trim(),
          telefono:
            formulario.telefono.trim(),
          instagram:
            formulario.instagram.trim(),
          email: formulario.email.trim(),
          direccion:
            formulario.direccion.trim(),
          texto_pdf:
            formulario.texto_pdf.trim(),
        });

      setFormulario({
        ...formularioVacio,
        ...configuracionGuardada,
      });

      actualizarInterfaz(
        configuracionGuardada
      );

      window.dispatchEvent(
        new CustomEvent(
          "skylab:configuracion-inicial-completada"
        )
      );

      alert(
        "La configuración se guardó correctamente."
      );
    } catch (error) {
      console.error(
        "Error al guardar la configuración:",
        error
      );

      alert(
        error?.message ||
          "No se pudo guardar la configuración."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function seleccionarLogo() {
    setProcesandoLogo(true);

    try {
      const resultado =
        await window.api.configuracion.seleccionarLogo();

      if (resultado.cancelado) {
        return;
      }

      const configuracion =
        resultado.configuracion;

      setFormulario({
        ...formularioVacio,
        ...configuracion,
      });

      actualizarInterfaz(configuracion);
    } catch (error) {
      console.error(
        "Error al seleccionar el logo:",
        error
      );

      alert(
        error?.message ||
          "No se pudo seleccionar el logo."
      );
    } finally {
      setProcesandoLogo(false);
    }
  }

  async function quitarLogo() {
    const confirmado =
      await window.confirmar({
        titulo: "Quitar logo",
        mensaje:
          "¿Seguro que querés quitar el logo actual?",
        textoConfirmar: "Quitar",
        textoCancelar: "Cancelar",
        peligro: true,
      });

    if (!confirmado) return;

    setProcesandoLogo(true);

    try {
      const configuracion =
        await window.api.configuracion.quitarLogo();

      setFormulario({
        ...formularioVacio,
        ...configuracion,
      });

      actualizarInterfaz(configuracion);
    } catch (error) {
      console.error(
        "Error al quitar el logo:",
        error
      );

      alert(
        "No se pudo quitar el logo."
      );
    } finally {
      setProcesandoLogo(false);
    }
  }

  async function restablecerConfiguracion() {
    const confirmado =
      await window.confirmar({
        titulo: "Restablecer configuración",
        mensaje:
          "Se restaurarán los textos predeterminados. El logo actual no se eliminará.",
        textoConfirmar: "Restablecer",
        textoCancelar: "Cancelar",
        peligro: true,
      });

    if (!confirmado) return;

    setGuardando(true);

    try {
      const configuracion =
        await window.api.configuracion.restablecer();

      setFormulario({
        ...formularioVacio,
        ...configuracion,
      });

      actualizarInterfaz(configuracion);

      alert(
        "La configuración fue restablecida."
      );
    } catch (error) {
      console.error(
        "Error al restablecer la configuración:",
        error
      );

      alert(
        "No se pudo restablecer la configuración."
      );
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <div className="configuracionPage">
        <div className="configuracionLoading">
          Cargando configuración...
        </div>
      </div>
    );
  }

  return (
    <div className="configuracionPage">
      <div className="configuracionHeader">
        <div>
          <h1>Configuración</h1>

          <p>
            Personalizá los datos de tu
            emprendimiento.
          </p>
        </div>

        <button
          type="button"
          className="configuracionResetButton"
          onClick={restablecerConfiguracion}
          disabled={guardando}
        >
          Restablecer
        </button>
      </div>

      <form
        className="configuracionForm"
        onSubmit={guardarConfiguracion}
      >
        <section className="configuracionCard">
          <div className="configuracionCardHeader">
            <div>
              <h2>Identidad del emprendimiento</h2>

              <p>
                Estos datos se mostrarán dentro del
                programa y en los presupuestos.
              </p>
            </div>
          </div>

          <div className="configuracionIdentity">
            <div className="configuracionLogoPanel">
              <div className="configuracionLogoPreview">
                {formulario.logo_data_url ? (
                  <img
                    src={formulario.logo_data_url}
                    alt="Logo del emprendimiento"
                  />
                ) : (
                  <div className="configuracionLogoPlaceholder">
                    <strong>
                      {formulario.nombre
                        .trim()
                        .slice(0, 1)
                        .toUpperCase() || "S"}
                    </strong>

                    <span>Sin logo</span>
                  </div>
                )}
              </div>

              <div className="configuracionLogoActions">
                <button
                  type="button"
                  className="configuracionSecondaryButton"
                  onClick={seleccionarLogo}
                  disabled={procesandoLogo}
                >
                  {procesandoLogo
                    ? "Procesando..."
                    : "Elegir logo"}
                </button>

                {formulario.logo_data_url && (
                  <button
                    type="button"
                    className="configuracionDangerTextButton"
                    onClick={quitarLogo}
                    disabled={procesandoLogo}
                  >
                    Quitar logo
                  </button>
                )}
              </div>

              <small>
                Formatos admitidos: PNG, JPG y WEBP.
              </small>
            </div>

            <div className="configuracionMainFields">
              <div className="configuracionField">
                <label htmlFor="configuracion-nombre">
                  Nombre del emprendimiento *
                </label>

                <input
                  id="configuracion-nombre"
                  type="text"
                  maxLength={80}
                  value={formulario.nombre}
                  onChange={(evento) =>
                    actualizarCampo(
                      "nombre",
                      evento.target.value
                    )
                  }
                />
              </div>

              <div className="configuracionField">
                <label htmlFor="configuracion-subtitulo">
                  Subtítulo o rubro *
                </label>

                <input
                  id="configuracion-subtitulo"
                  type="text"
                  maxLength={100}
                  value={formulario.subtitulo}
                  onChange={(evento) =>
                    actualizarCampo(
                      "subtitulo",
                      evento.target.value
                    )
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section className="configuracionCard">
          <div className="configuracionCardHeader">
            <div>
              <h2>Datos de contacto</h2>

              <p>
                Todos estos campos son opcionales.
              </p>
            </div>
          </div>

          <div className="configuracionGrid">
            <div className="configuracionField">
              <label htmlFor="configuracion-telefono">
                Teléfono o WhatsApp
              </label>

              <input
                id="configuracion-telefono"
                type="text"
                maxLength={40}
                value={formulario.telefono}
                onChange={(evento) =>
                  actualizarCampo(
                    "telefono",
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="configuracionField">
              <label htmlFor="configuracion-instagram">
                Instagram
              </label>

              <input
                id="configuracion-instagram"
                type="text"
                maxLength={80}
                placeholder="@miemprendimiento"
                value={formulario.instagram}
                onChange={(evento) =>
                  actualizarCampo(
                    "instagram",
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="configuracionField">
              <label htmlFor="configuracion-email">
                Email
              </label>

              <input
                id="configuracion-email"
                type="email"
                maxLength={120}
                value={formulario.email}
                onChange={(evento) =>
                  actualizarCampo(
                    "email",
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="configuracionField">
              <label htmlFor="configuracion-direccion">
                Dirección
              </label>

              <input
                id="configuracion-direccion"
                type="text"
                maxLength={150}
                value={formulario.direccion}
                onChange={(evento) =>
                  actualizarCampo(
                    "direccion",
                    evento.target.value
                  )
                }
              />
            </div>
          </div>
        </section>

        <section className="configuracionCard">
          <div className="configuracionCardHeader">
            <div>
              <h2>Presupuestos PDF</h2>

              <p>
                Personalizá el mensaje final que verá
                el cliente.
              </p>
            </div>
          </div>

          <div className="configuracionField">
            <label htmlFor="configuracion-texto-pdf">
              Texto final del PDF
            </label>

            <textarea
              id="configuracion-texto-pdf"
              rows={4}
              maxLength={300}
              value={formulario.texto_pdf}
              onChange={(evento) =>
                actualizarCampo(
                  "texto_pdf",
                  evento.target.value
                )
              }
            />
          </div>
        </section>

        <div className="configuracionActions">
          <button
            type="submit"
            className="configuracionSaveButton"
            disabled={guardando}
          >
            {guardando
              ? "Guardando..."
              : "Guardar configuración"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Configuracion;
