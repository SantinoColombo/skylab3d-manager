import Sidebar from "../components/Sidebar/Sidebar";

function MainLayout({ children }) {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#121212",
      }}
    >
      <Sidebar />

      <main
        style={{
          flex: 1,
          padding: "35px",
          overflowY: "auto",
        }}
      >
        {children}
      </main>
    </div>
  );
}

export default MainLayout;