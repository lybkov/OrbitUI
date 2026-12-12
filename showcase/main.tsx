import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/globals.css";
import App from "./App";
import SettingsDemo from "./SettingsDemo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {new URLSearchParams(location.search).has("settingsDemo") ? (
      <SettingsDemo />
    ) : (
      <App />
    )}
  </StrictMode>,
);
