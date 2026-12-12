import { useState } from "react";
import { Server, Search, Info, Layers } from "lucide-react";
import {
  OrbitProvider,
  AppShell,
  PageContainer,
  PageHeading,
  BentoGrid,
  BentoCell,
  InfrastructureCard,
  Button,
  ThemeSelector,
  SegmentedControl,
  Switch,
  useTheme,
  Alert,
} from "../src";
function Demo() {
  const theme = useTheme();
  const [cpu, setCpu] = useState(0.034964);
  const [warning, setWarning] = useState(false);
  const [action, setAction] = useState("");
  const common = {
    icon: Server,
    description: "LXC 100 · node",
    uptimeSeconds: 889279,
    cpu: {
      value: cpu,
      unit: "ratio" as const,
      history: [0.02, 0.04, null, 0.035, 0.01, 0.08, 0.04, 0.05, 0.03],
    },
    memory: { usedBytes: 575467520, totalBytes: 4294967296 },
    storage: { usedBytes: 3811783475, totalBytes: 33500744908 },
  };
  return (
    <AppShell appName="Infrastructure" showServiceSwitcher={false}>
      <PageContainer>
        <PageHeading title="Liquid Glass Infrastructure" />
        <Alert title="Демонстрационные данные">
          Только визуальный эталон, не реальные ресурсы.
        </Alert>
        <ThemeSelector />
        <SegmentedControl
          aria-label="Плотность"
          value={theme.density}
          onChange={theme.setDensity}
          options={[
            { id: "compact", label: "Компактная" },
            { id: "normal", label: "Обычная" },
            { id: "wide", label: "Широкая" },
          ]}
        />
        <Switch
          label="Стекло"
          checked={theme.glassEffects}
          onCheckedChange={theme.setGlassEffects}
        />
        <Switch
          label="Анимации"
          checked={theme.animations}
          onCheckedChange={theme.setAnimations}
        />
        <Button
          onClick={() => {
            setCpu(cpu > 0.5 ? 0.034964 : 0.965);
            setWarning(!warning);
          }}
        >
          Обновить показатели
        </Button>
        {action && <Alert title="Действие">{action}</Alert>}
        <BentoGrid>
          {[
            <InfrastructureCard
              {...common}
              title="my"
              state="running"
              warnings={warning ? ["Неполные метаданные ресурса"] : []}
              statuses={[{ id: "access", label: "Доступ разрешён" }]}
              actions={[
                {
                  id: "inspect",
                  label: "Исследовать приложения",
                  icon: Search,
                  onSelect: () => setAction("inspect"),
                },
                {
                  id: "apps",
                  label: "Показать приложения",
                  icon: Layers,
                  onSelect: () => setAction("apps"),
                },
                {
                  id: "details",
                  label: "Подробнее",
                  icon: Info,
                  onSelect: () => setAction("details"),
                },
              ]}
            />,
            <InfrastructureCard {...common} title="Stopped" state="stopped" />,
            <InfrastructureCard
              title="Unavailable"
              icon={Server}
              state="unavailable"
            />,
            <InfrastructureCard
              title="Loading"
              icon={Server}
              state="loading"
            />,
            <InfrastructureCard
              title="Error"
              icon={Server}
              state="error"
              error="Не удалось получить сведения"
            />,
            <InfrastructureCard
              {...common}
              title="Partial"
              state="running"
              dataState="partial"
              warnings={["Не все метрики доступны"]}
            />,
            <InfrastructureCard
              {...common}
              title="Stale"
              state="running"
              dataState="stale"
            />,
            <InfrastructureCard
              {...common}
              title="No history"
              state="running"
              cpu={{ value: 0.1, unit: "ratio" }}
            />,
          ].map((card, i) => (
            <BentoCell span={6} key={i}>
              {card}
            </BentoCell>
          ))}
        </BentoGrid>
      </PageContainer>
    </AppShell>
  );
}
export default function InfrastructureDemo() {
  return (
    <OrbitProvider>
      <Demo />
    </OrbitProvider>
  );
}
