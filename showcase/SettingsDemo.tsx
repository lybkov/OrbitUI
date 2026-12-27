import { useEffect, useState } from "react";
import {
  AppShell,
  AppearanceSettings,
  GeneralSettings,
  IdentityDesigner,
  OrbitProvider,
  SettingsPage,
  SettingsRegistry,
  SessionSettings,
  SystemStatusSettings,
  AuthSettings,
  SettingRow,
  createDefaultEcosystemIcon,
  type IdentityAccentConfig,
  type IdentityThemeIcons,
} from "../src";
import { Palette, Settings } from "lucide-react";
const registry = new SettingsRegistry({ authenticated: true, auth: true }, [
  {
    id: "identity",
    group: "application",
    order: 5,
    title: "Идентификация",
    description: "Иконка приложения для тем и акцентный цвет",
    icon: Palette,
    tone: "accent",
  },
]);
export default function SettingsDemo() {
  const [active, setActive] = useState<string | null>(() =>
    new URLSearchParams(location.search).get("section"),
  );
  useEffect(() => {
    const changed = () =>
      setActive(new URLSearchParams(location.search).get("section"));
    window.addEventListener("popstate", changed);
    return () => window.removeEventListener("popstate", changed);
  }, []);
  const [timezone, setTimezone] = useState("UTC");
  const [themeIcons, setThemeIcons] = useState<IdentityThemeIcons>(() => {
    const def = createDefaultEcosystemIcon("radio", "amber");
    return { light: def, dark: def };
  });
  const [syncThemes, setSyncThemes] = useState(true);
  const [accentConfig, setAccentConfig] = useState<IdentityAccentConfig>({
    mode: "synced",
    color: "#D97706",
  });
  const navigate = (id: string | null) => {
    history.pushState(
      {},
      "",
      id ? "?settingsDemo=1&section=" + id : "?settingsDemo=1",
    );
    setActive(id);
  };
  return (
    <OrbitProvider>
      <AppShell
        appName="Settings standard"
        navigation={[
          { id: "settings", label: "Настройки", to: "/", icon: Settings },
        ]}
        searchEntries={registry.searchEntries(
          (id) => "?settingsDemo=1&section=" + id,
          navigate,
        )}
      >
        <SettingsPage
          registry={registry}
          activeId={active}
          onNavigate={navigate}
          href={(id) => "?settingsDemo=1&section=" + id}
          renderSection={(s) =>
            s.id === "appearance" ? (
              <AppearanceSettings />
            ) : s.id === "identity" ? (
              <IdentityDesigner
                value={themeIcons.light}
                onChange={() => undefined}
                themeIcons={themeIcons}
                onThemeIconsChange={setThemeIcons}
                syncThemes={syncThemes}
                onSyncThemesChange={setSyncThemes}
                accentConfig={accentConfig}
                onAccentConfigChange={setAccentConfig}
                appName="Pulse"
                onUpload={async (file) => ({
                  id: file.name,
                  preview: URL.createObjectURL(file),
                })}
              />
            ) : s.id === "general" ? (
              <GeneralSettings
                timezone={timezone}
                onTimezoneChange={setTimezone}
              />
            ) : s.id === "security" ? (
              <SessionSettings subject="demo-owner" />
            ) : s.id === "auth" ? (
              <AuthSettings status="Подключено">
                <SettingRow
                  title="Issuer"
                  subtitle="https://identity.example"
                />
              </AuthSettings>
            ) : (
              <SystemStatusSettings
                versions={[{ label: "OrbitUI", value: "0.9.0" }]}
                statuses={[{ label: "Backend", value: "Доступен" }]}
              />
            )
          }
        />
      </AppShell>
    </OrbitProvider>
  );
}
