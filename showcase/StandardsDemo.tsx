import { AppWindow, KeyRound, MonitorSmartphone, Plus, ShieldAlert, Trash2, Users } from "lucide-react";
import { useState } from "react";
import {
  ActionBar,
  AppIcon,
  Badge,
  Button,
  Caption,
  Card,
  Grid,
  GridItem,
  Heading,
  Inline,
  MetricCard,
  Mono,
  PageContainer,
  PageHeading,
  PageSection,
  ResourceViewMode,
  SectionCard,
  SegmentedControl,
  Stack,
  Text,
  useTheme,
} from "../src";

export function StandardsDemo() {
  const { theme, setTheme, density, setDensity } = useTheme();
  const [viewMode, setViewMode] = useState<ResourceViewMode>("grid");
  const [gridMode, setGridMode] = useState<"uniform" | "bento" | "single">("uniform");
  const [selectedCount, setSelectedCount] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);

  return (
    <PageContainer
      loading={loadingPage}
      heading={
        <PageHeading
          breadcrumbs={[{ label: "OrbitUI", href: "/" }, { label: "Стандарт M9.4" }]}
          title="Стандарт дизайна OrbitUI 0.20"
          description="Единая система компоновки, типографики, Elevated-карточек, Horizontal MetricCard и ActionBar"
          actions={
            <Inline gap="sm">
              <Button
                variant="outline"
                onClick={() => {
                  setLoadingPage(true);
                  setTimeout(() => setLoadingPage(false), 900);
                }}
              >
                Fluid-загрузка
              </Button>
              <Button variant="primary" onClick={() => setSelectedCount((c) => (c > 0 ? 0 : 2))}>
                {selectedCount > 0 ? "Снять выделение" : "Выбрать 2"}
              </Button>
            </Inline>
          }
        />
      }
      toolbar={
        <ActionBar
          filters={{
            activeCount: 1,
            chips: [{ id: "active", label: "Статус: Активен", onRemove: () => {} }],
            onReset: () => {},
            onApply: () => {},
            content: <Text size="caption">Параметры фильтрации</Text>,
          }}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          selectedCount={selectedCount}
          bulkActions={[
            {
              id: "delete-selected",
              label: "Удалить выбранные",
              icon: <Trash2 size={16} />,
              danger: true,
              confirm: {
                title: "Удалить выбранные элементы?",
                description: "Это действие нельзя отменить.",
              },
              onClick: () => setSelectedCount(0),
            },
          ]}
          secondaryActions={[
            { id: "export", label: "Экспорт", onClick: () => {} },
          ]}
          overflowActions={[
            { id: "audit", label: "Проверить интеграцию", onClick: () => {} },
          ]}
          primaryAction={{
            id: "add",
            label: "Добавить",
            icon: <Plus size={16} />,
            onClick: () => {},
          }}
        />
      }
    >
      <PageSection
        title="Тема и плотность"
        description="Compact (12 px), Normal (16 px, по умолчанию), Comfortable (24 px)"
        actions={
          <Inline gap="sm">
            <SegmentedControl
              aria-label="Тема"
              value={theme}
              onChange={(v) => setTheme(v as "light" | "dark" | "system")}
              options={[
                { id: "light", label: "Светлая" },
                { id: "dark", label: "Тёмная" },
                { id: "system", label: "Система" },
              ]}
            />
            <SegmentedControl
              aria-label="Плотность"
              value={density === "wide" ? "comfortable" : density}
              onChange={(v) => setDensity(v as "compact" | "normal" | "comfortable")}
              options={[
                { id: "compact", label: "Compact" },
                { id: "normal", label: "Normal" },
                { id: "comfortable", label: "Comfortable" },
              ]}
            />
          </Inline>
        }
      >
        <Grid mode="uniform" columns={4}>
          <MetricCard
            title="Пользователи"
            value={128}
            icon={Users}
            delta="+12%"
            trend="up"
            secondaryMetrics={[{ label: "Активных", value: 114 }]}
            chartData={[88, 94, 102, 110, 118, 128]}
          />
          <MetricCard
            title="Приложения"
            value={12}
            icon={AppWindow}
            subtitle="OIDC / OAuth2"
          />
          <MetricCard
            title="Сессии"
            value={42}
            icon={MonitorSmartphone}
            unit="акт."
          />
          <MetricCard
            title="Ошибки"
            value={0}
            icon={ShieldAlert}
            tone="success"
            subtitle="За 24 часа"
          />
        </Grid>
      </PageSection>

      <PageSection
        title="Система Grid и SectionCard"
        actions={
          <SegmentedControl
            aria-label="Режим сетки"
            value={gridMode}
            onChange={(v) => setGridMode(v as "uniform" | "bento" | "single")}
            options={[
              { id: "uniform", label: "Uniform" },
              { id: "bento", label: "Bento" },
              { id: "single", label: "Single" },
            ]}
          />
        }
      >
        {gridMode === "bento" ? (
          <Grid mode="bento">
            <GridItem span={8}>
              <SectionCard
                title="Ключевые сервисы"
                description="Elevated SectionCard с фиксированным статусом"
                icon={<KeyRound size={20} />}
                status={<Badge tone="success">Работает</Badge>}
                footer={<Button variant="outline">Подробнее</Button>}
              >
                <Text>Скругление карточек 12 px, расстояние между карточками 16 px.</Text>
              </SectionCard>
            </GridItem>
            <GridItem span={4}>
              <SectionCard title="Аудит" status={<Badge tone="accent">0.20.0</Badge>}>
                <Mono>orbitui audit --dir .</Mono>
              </SectionCard>
            </GridItem>
          </Grid>
        ) : (
          <Grid mode={gridMode} columns={gridMode === "uniform" ? 2 : undefined}>
            <SectionCard
              title="Elevated Card"
              description="Стандартная секционная карточка"
              status={<Badge tone="success">Normal</Badge>}
            >
              <Stack gap="sm">
                <Text>Основной текст 14 px / 400.</Text>
                <Caption>Подпись 12 px / 400.</Caption>
              </Stack>
            </SectionCard>
            <Card>
              <Stack gap="sm">
                <Heading level={3}>Типографика Classic</Heading>
                <Text>Page Title 28 px · Section 20 px · Card 16 px</Text>
                <Mono>tabular-nums · 13 px</Mono>
              </Stack>
            </Card>
          </Grid>
        )}
      </PageSection>

      <PageSection
        title="App Identity (M18)"
        description="Детерминированная палитра, каталог Lucide-символов, монограмма и варианты для светлой и тёмной темы"
      >
        <Grid mode="uniform" columns={2}>
          <SectionCard title="Символ, монограмма и варианты">
            <Inline gap="md" wrap>
              <AppIcon appId="notify" name="Notify" icon="bell" color="#D99A50" size="lg" />
              <AppIcon appId="auth" name="Auth" icon="shield" size="lg" />
              <AppIcon appId="music" name="Музыка" size="lg" />
              <AppIcon appId="deploy" name="Deploy" icon="terminal" variant="solid" size="lg" />
              <AppIcon appId="docs" name="Docs" icon="book" variant="monochrome" appearance="light" size="lg" />
              <AppIcon appId="docs" name="Docs" icon="book" variant="monochrome" appearance="dark" size="lg" />
            </Inline>
          </SectionCard>
          <SectionCard title="Масштабы и формы (xs → 2xl, maskable)">
            <Inline gap="sm" wrap>
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="xs" />
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="sm" />
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="md" />
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="lg" />
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="xl" />
              <AppIcon appId="foundation" name="Foundation" icon="layers" size="lg" shape="maskable" />
            </Inline>
          </SectionCard>
        </Grid>
      </PageSection>
    </PageContainer>
  );
}
