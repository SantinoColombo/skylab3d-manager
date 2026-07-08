import Header from "../../components/Header/Header";
import StatCard from "../../components/StatCard/StatCard";

function Dashboard() {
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
        <StatCard title="Clientes" value="0" />
        <StatCard title="Pedidos" value="0" />
        <StatCard title="Ventas del mes" value="$0" />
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
            marginBottom: 20,
          }}
        >
          Actividad reciente
        </h2>

        <p
          style={{
            color: "#A1A1AA",
          }}
        >
          Todavía no hay actividad registrada.
        </p>
      </div>
    </>
  );
}

export default Dashboard;