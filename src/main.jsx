import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import AlertaGlobal from "./components/AlertaGlobal/AlertaGlobal.jsx";
import ToastGlobal from "./components/ToastGlobal/ToastGlobal.jsx";
import ConfirmacionGlobal from "./components/ConfirmacionGlobal/ConfirmacionGlobal.jsx";

import "./index.css";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
    <AlertaGlobal />
    <ToastGlobal />
    <ConfirmacionGlobal />
  </StrictMode>
);