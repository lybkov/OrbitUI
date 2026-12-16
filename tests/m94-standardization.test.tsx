import { fireEvent, render, screen } from "@testing-library/react";
import { Users } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import {
  ActionBar,
  Badge,
  BentoGrid,
  Caption,
  Card,
  Grid,
  GridItem,
  Heading,
  Inline,
  MetricCard,
  Mono,
  ORBIT_TOKENS,
  OrbitProvider,
  PageContainer,
  PageHeading,
  PageSection,
  PageTabs,
  SectionCard,
  Stack,
  Text,
} from "../src";

describe("M9.4 OrbitUI Standardization", () => {
  it("renders Grid in uniform, bento, and single modes with Stack and Inline", () => {
    const { container, rerender } = render(
      <Grid mode="uniform" columns={3}>
        <Card>1</Card>
        <Card>2</Card>
        <Card>3</Card>
      </Grid>,
    );
    expect(container.querySelector('[data-grid-mode="uniform"]')).toBeInTheDocument();

    rerender(
      <Grid mode="bento">
        <GridItem span={8}>
          <Stack gap="sm">
            <Inline gap="xs">
              <span>A</span>
              <span>B</span>
            </Inline>
          </Stack>
        </GridItem>
      </Grid>,
    );
    expect(container.querySelector('[data-grid-mode="bento"]')).toBeInTheDocument();

    rerender(
      <Grid mode="single">
        <Card>Single</Card>
      </Grid>,
    );
    expect(container.querySelector('[data-grid-mode="single"]')).toBeInTheDocument();
  });

  it("renders Classic PageContainer with Fluid Shape only when loading and transitions cleanly", () => {
    const { container, rerender } = render(
      <OrbitProvider>
        <PageContainer
          loading
          heading={<PageHeading title="Пользователи" breadcrumbs={[{ label: "Главная", href: "/" }, { label: "Пользователи" }]} />}
          toolbar={<ActionBar primaryAction={{ id: "add", label: "Добавить", onClick: () => {} }} />}
        >
          <div>Hidden while loading</div>
        </PageContainer>
      </OrbitProvider>,
    );
    expect(screen.queryByText("Пользователи")).not.toBeInTheDocument();
    expect(screen.queryByText("Главная")).not.toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    expect(screen.queryByText("Hidden while loading")).not.toBeInTheDocument();
    expect(container.querySelector('[role="status"]')).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <PageContainer
          loading={false}
          error="Ошибка сети"
          heading={<PageHeading title="Пользователи" />}
        >
          <div>Loaded content</div>
        </PageContainer>
      </OrbitProvider>,
    );
    expect(screen.getByText("Пользователи")).toBeInTheDocument();
    expect(screen.getByText("Ошибка сети")).toBeInTheDocument();
    expect(screen.queryByText("Loaded content")).not.toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <PageContainer
          loading={false}
          heading={<PageHeading title="Пользователи" description="Список учётных записей" />}
        >
          <PageSection title="Обзор" description="Основные метрики">
            <div>Loaded content</div>
          </PageSection>
        </PageContainer>
      </OrbitProvider>,
    );
    expect(screen.getByText("Loaded content")).toBeInTheDocument();
    expect(screen.getByText("Обзор")).toBeInTheDocument();
  });

  it("renders Elevated Card densities, SectionCard, Horizontal MetricCard with secondaryMetrics and chartData, and BentoGrid", () => {
    render(
      <OrbitProvider>
        <BentoGrid>
          <MetricCard
            span={4}
            title="Пользователи"
            value={128}
            unit="акт."
            icon={Users}
            delta="+12%"
            trend="up"
            secondaryMetrics={[{ label: "Новых", value: 14 }]}
            chartData={[10, 20, 30, 40]}
          />
          <GridItem span={8}>
            <SectionCard
              title="Состояние"
              status={<Badge tone="success">OK</Badge>}
              density="compact"
            >
              <Text>Всё работает</Text>
            </SectionCard>
          </GridItem>
        </BentoGrid>
      </OrbitProvider>,
    );

    expect(screen.getByText("Пользователи")).toBeInTheDocument();
    expect(screen.getByText("128")).toBeInTheDocument();
    expect(screen.getByText("акт.")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();
    expect(screen.getByLabelText("График динамики")).toBeInTheDocument();
    expect(screen.getByText("Состояние")).toBeInTheDocument();
  });

  it("renders ActionBar without default local search and confirms dangerous bulk action", () => {
    const onDelete = vi.fn();
    render(
      <OrbitProvider>
        <ActionBar
          filters={{ activeCount: 1, content: <div>Filter</div> }}
          viewMode="grid"
          onViewModeChange={() => {}}
          selectedCount={2}
          bulkActions={[
            {
              id: "del",
              label: "Удалить",
              danger: true,
              confirm: { title: "Подтвердите удаление", description: "Удалить 2 записи?" },
              onClick: onDelete,
            },
          ]}
          primaryAction={{ id: "add", label: "Добавить", onClick: () => {} }}
        />
      </OrbitProvider>,
    );

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.getByText("Выбрано: 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));
    expect(screen.getByText("Подтвердите удаление")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));
  });

  it("renders Classic Typography and exposes ORBIT_TOKENS contract", () => {
    render(
      <div>
        <Heading level={1}>Заголовок страницы</Heading>
        <Text>Основной текст</Text>
        <Caption>Подпись</Caption>
        <Mono>0x1234</Mono>
      </div>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Заголовок страницы");
    expect(ORBIT_TOKENS.radii.card).toBe(12);
    expect(ORBIT_TOKENS.radii.control).toBe(8);
    expect(ORBIT_TOKENS.radii.modal).toBe(24);
    expect(ORBIT_TOKENS.density.normal.cardPadding).toBe(16);
  });

  it("renders PageTabs with icons, count badges, hidden tabs, and controlled state", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <PageTabs
          value="sessions"
          onValueChange={onChange}
          tabs={[
            { id: "sessions", label: "Сессии", count: 4, content: <div>Список сессий</div> },
            { id: "tokens", label: "API-токены", count: 2, content: <div>Список токенов</div> },
            { id: "hidden-tab", label: "Скрытая", hidden: true, content: <div>Hidden</div> },
          ]}
        />
      </OrbitProvider>,
    );

    expect(screen.getByRole("tab", { name: /Сессии/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Список сессий")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Скрытая" })).not.toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole("tab", { name: /API-токены/ }));
    fireEvent.click(screen.getByRole("tab", { name: /API-токены/ }));
    expect(onChange).toHaveBeenCalledWith("tokens", expect.objectContaining({ id: "tokens" }));
  });
});
