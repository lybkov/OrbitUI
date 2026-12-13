import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/globals.css";
import App from "./App";
import InfrastructureDemo from "./InfrastructureDemo";
import CollectionsDemo from "./CollectionsDemo";
import WorkspaceDemo from "./WorkspaceDemo";
import SettingsDemo from "./SettingsDemo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {new URLSearchParams(location.search).has("workspaceDemo") ? <WorkspaceDemo /> : new URLSearchParams(location.search).has("collectionsDemo") ? <CollectionsDemo /> : new URLSearchParams(location.search).has("infrastructureDemo") ? (
      <InfrastructureDemo />
    ) : new URLSearchParams(location.search).has("settingsDemo") ? (
      <SettingsDemo />
    ) : (
      <App />
    )}
  </StrictMode>,
);
