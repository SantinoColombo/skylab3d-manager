function StatCard({ title, value }) {
  return (
    <div
      style={{
        background: "#1E1E1E",
        borderRadius: 16,
        padding: 25,
        flex: 1,
        border: "1px solid #2A2A2A",
      }}
    >
      <p
        style={{
          color: "#9CA3AF",
          marginBottom: 10,
        }}
      >
        {title}
      </p>

      <h2
        style={{
          color: "white",
          fontSize: 32,
        }}
      >
        {value}
      </h2>
    </div>
  );
}

export default StatCard;