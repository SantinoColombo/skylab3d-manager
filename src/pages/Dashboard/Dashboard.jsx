import { useEffect, useMemo, useState } from "react";
import Header from "../../components/Header/Header";
import StatCard from "../../components/StatCard/StatCard";

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function formatearFecha(fecha) {
  if (!fecha) return "-";

  const fechaLimpia = String(fecha).split("T")[0];
  const [anio, mes, dia] = fechaLimpia.split("-");

  if (!anio || !mes || !dia) {
    return fecha;
  }

  return `${dia}/${mes}/${anio}`;
}

function Dashboard() {
  const [clientes, setClientes] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDashboard();
  }, []);

  async function cargarDashboard() {
    setCargando(true);

    try {
      const [listaClientes, listaPedidos] = await Promise.all([
        window.api.clientes.obtener(),
        window.api.pedidos.obtener(),
      ]);

      setClientes(
        Array.isArray(listaClientes) ? listaClientes : []
      );

      setPedidos(
        Array.isArray(listaPedidos) ? listaPedidos : []
      );
    } catch (error) {
      console.error(
        "Error al cargar el Dashboard:",
        error
      );

      setClientes([]);
      setPedidos([]);

      if (window.toastError) {
        window.toastError(
          "No se pudieron cargar los datos del Dashboard."
        );
      } else {
        alert(
          "No se pudieron cargar los datos del Dashboard."
        );
      }
    } finally {
      setCargando(false);
    }
  }

  const ventasDelMes = useMemo(() => {
    const fechaActual = new Date();
    const anioActual = fechaActual.getFullYear();
    const mesActual = fechaActual.getMonth();

    return pedidos.reduce((acumulado, pedido) => {
      if (pedido.estado !== "Entregado" || !pedido.fecha) {
        return acumulado;
      }

      const fechaPedidoTexto = String(
        pedido.fecha
      ).split("T")[0];

      const [anio, mes] = fechaPedidoTexto
        .split("-")
        .map(Number);

      if (
        anio !== anioActual ||
        mes - 1 !== mesActual
      ) {
        return acumulado;
      }

      return acumulado + (Number(pedido.total) || 0);
    }, 0);
  }, [pedidos]);

  const actividadReciente = useMemo(() => {
    return pedidos.slice(0, 5);
  }, [pedidos]);

  return (
    <>
      <Header />

      <div
        style={{
          display: "flex",
          gap: 20,
          marginBottom: 35,
        }}
      >
        <StatCard
          title="Clientes"
          value={cargando ? "..." : clientes.length}
        />

        <StatCard
          title="Pedidos"
          value={cargando ? "..." : pedidos.length}
        />

        <StatCard
          title="Ventas del mes"
          value={
            cargando
              ? "..."
              : formatearDinero(ventasDelMes)
          }
        />
      </div>

      <div
        style={{
          background: "#1E1E1E",
          borderRadius: 16,
          padding: 25,
          border: "1px solid #2A2A2A",
        }}
      >
        <h2
          style={{
            color: "white",
            marginTop: 0,
            marginBottom: 20,
          }}
        >
          Actividad reciente
        </h2>

        {cargando ? (
          <p
            style={{
              color: "#A1A1AA",
              margin: 0,
            }}
          >
            Cargando actividad...
          </p>
        ) : actividadReciente.length === 0 ? (
          <p
            style={{
              color: "#A1A1AA",
              margin: 0,
            }}
          >
            Todavía no hay actividad registrada.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {actividadReciente.map((pedido) => (
              <div
                key={pedido.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 20,
                  padding: "14px 16px",
                  background: "#181818",
                  border: "1px solid #2A2A2A",
                  borderRadius: 10,
                }}
              >
                <div
                  style={{
                    minWidth: 0,
                  }}
                >
                  <strong
                    style={{
                      display: "block",
                      color: "white",
                      marginBottom: 5,
                    }}
                  >
                    Pedido #
                    {String(pedido.numero).padStart(
                      5,
                      "0"
                    )}
                  </strong>

                  <span
                    style={{
                      color: "#A1A1AA",
                      fontSize: 14,
                    }}
                  >
                    {pedido.cliente_nombre} ·{" "}
                    {formatearFecha(pedido.fecha)}
                  </span>
                </div>

                <div
                  style={{
                    textAlign: "right",
                    flexShrink: 0,
                  }}
                >
                  <strong
                    style={{
                      display: "block",
                      color: "white",
                      marginBottom: 5,
                    }}
                  >
                    {formatearDinero(pedido.total)}
                  </strong>

                  <span
                    style={{
                      color:
                        pedido.estado === "Entregado"
                          ? "#4ADE80"
                          : pedido.estado === "Cancelado"
                            ? "#F87171"
                            : "#A1A1AA",
                      fontSize: 14,
                    }}
                  >
                    {pedido.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Dashboard;