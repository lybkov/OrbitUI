import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AppBootstrap,
  AppShell,
  Button,
  OperationProgress,
  OrbitProvider,
  ResourceCard,
  ResourceCollection,
} from "../src";

describe("OrbitUI 0.16.0 Resource Layout & Loading Standard", () => {
  it("stretches ResourceCollection grid items and aligns ResourceCard footer to bottom", () => {
    const { container } = render(
      <OrbitProvider>
        <ResourceCollection
          items={[
            { id: "1", name: "Agy" },
            { id: "2", name: "My" },
          ]}
          itemKey={(i) => i.id}
          view="grid"
          renderItem={(i) => (
            <ResourceCard
              name={i.name}
              footer={<Button variant="secondary">Подробнее</Button>}
            />
          )}
        />
      </OrbitProvider>,
    );

    const grid = container.querySelector(".orb\\:grid");
    expect(grid?.className).toContain("orb:items-stretch");
    const wrapper = grid?.firstElementChild as HTMLElement | null;
    expect(wrapper?.className).toContain("orb:h-full");
    const card = wrapper?.firstElementChild as HTMLElement | null;
    expect(card?.className).toContain("orb:h-full");
    const footerWrap = card?.lastElementChild as HTMLElement | null;
    expect(footerWrap?.className).toContain("orb:mt-auto");
  });

  it("deduplicates matching status and duration in OperationProgress and reserves progress slot", () => {
    const { container } = render(
      <OperationProgress
        title="Развёртывание"
        stage="Выполняется"
        duration="Выполняется · 3 мин 17 сек"
        status="running"
        reserveProgress
      />,
    );
    expect(screen.getByText("Выполняется · 3 мин 17 сек")).toBeInTheDocument();
    expect(container.querySelector(".orb\\:min-h-\\[6px\\]")).not.toBeNull();
  });

  it("AppBootstrap renders only centered AppLoader before ready and mounts AppShell once ready", () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <OrbitProvider>
        <AppBootstrap ready={false} error={null} onRetry={onRetry}>
          <AppShell appName="Deploy" settingsPath="/settings" navigation={[]}>
            <div>AppReadyContent</div>
          </AppShell>
        </AppBootstrap>
      </OrbitProvider>,
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Основная навигация" })).toBeNull();
    expect(screen.queryByText("AppReadyContent")).toBeNull();

    rerender(
      <OrbitProvider>
        <AppBootstrap ready={false} error="Ошибка сети" onRetry={onRetry}>
          <AppShell appName="Deploy" settingsPath="/settings" navigation={[]}>
            <div>AppReadyContent</div>
          </AppShell>
        </AppBootstrap>
      </OrbitProvider>,
    );
    expect(screen.getByText("Ошибка сети")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Повторить/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <OrbitProvider>
        <AppBootstrap ready={true} error={null} onRetry={onRetry}>
          <AppShell appName="Deploy" settingsPath="/settings" navigation={[]}>
            <div>AppReadyContent</div>
          </AppShell>
        </AppBootstrap>
      </OrbitProvider>,
    );
    expect(screen.getByText("AppReadyContent")).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Основная навигация" })).toBeInTheDocument();
  });
});
