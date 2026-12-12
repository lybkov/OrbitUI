import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Server, Search } from "lucide-react";
import {
  InfrastructureCard,
  OrbitProvider,
  Sparkline,
  formatBytes,
  formatPercent,
  formatUptime,
  formatDateTime,
  SettingsRegistry,
  SettingsPage,
  GeneralSettings,
} from "../src";
describe("Infrastructure and settings contracts", () => {
  it("formats explicit units and null without magnitude guesses", () => {
    expect(formatBytes(575467520)).toBe("549 МиБ");
    expect(formatBytes(4294967296)).toBe("4 ГиБ");
    expect(formatPercent(0.034964, "ratio")).toBe("3,5%");
    expect(formatPercent(0.034964, "percent")).toBe("0%");
    expect(formatUptime(889279)).toBe("10 д. 7 ч.");
    expect(formatDateTime(null)).toBe("Нет данных");
    expect(formatBytes(null)).toBe("Нет данных");
  });
  it("renders only genuine history, retains SVG across updates and preserves gaps", () => {
    const view = render(
      <Sparkline data={[0.1, null, 0.5]} variant="bar" domain={[0, 1]} />,
    );
    const svg = screen.getByRole("img");
    expect(svg.querySelectorAll("rect")).toHaveLength(2);
    view.rerender(
      <Sparkline data={[0.2, null, 0.9]} variant="bar" domain={[0, 1]} />,
    );
    expect(screen.getByRole("img")).toBe(svg);
    view.rerender(<Sparkline data={[null, null]} variant="bar" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
  it("hides live measurements when stopped and does not invent CPU history", () => {
    render(
      <OrbitProvider>
        <InfrastructureCard
          title="Stopped"
          icon={Server}
          state="stopped"
          cpu={{ value: 0.5, unit: "ratio", history: [0.1, 0.5] }}
          memory={{ usedBytes: 5, totalBytes: 10 }}
        />
      </OrbitProvider>,
    );
    expect(screen.getByText("Остановлен")).toBeVisible();
    expect(screen.queryByText("50%")).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("История загрузки CPU"),
    ).not.toBeInTheDocument();
  });
  it("exposes accessible quick actions, metrics, partial state and warnings", () => {
    const inspect = vi.fn();
    render(
      <OrbitProvider>
        <InfrastructureCard
          title="my"
          icon={Server}
          state="running"
          dataState="partial"
          cpu={{ value: 0.034964, unit: "ratio" }}
          memory={{ usedBytes: 575467520, totalBytes: 4294967296 }}
          warnings={["Metadata incomplete"]}
          actions={[
            {
              id: "inspect",
              label: "Исследовать",
              icon: Search,
              onSelect: inspect,
            },
          ]}
        />
      </OrbitProvider>,
    );
    expect(screen.getByText("3,5%")).toBeVisible();
    expect(screen.getByText("Частичные данные")).toBeVisible();
    expect(
      screen.queryByLabelText("История загрузки CPU"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Исследовать" }));
    expect(inspect).toHaveBeenCalledOnce();
  });
  it("requires explicit app groups and removes duplicate standard headings", () => {
    const registry = new SettingsRegistry(
      {},
      [
        {
          id: "resources",
          title: "Resources",
          description: "",
          group: "custom",
          icon: Server,
          tone: "accent",
          order: 1,
        },
      ],
      [{ id: "custom", title: "Custom" }],
    );
    expect(registry.groups.some((g) => g.id === "deployment")).toBe(false);
    expect(registry.get("resources")).toBeDefined();
    render(
      <SettingsPage
        registry={registry}
        activeId="general"
        onNavigate={() => {}}
        href={(x) => x}
        renderSection={() => (
          <GeneralSettings timezone="UTC" onTimezoneChange={() => {}} />
        )}
      />,
    );
    expect(screen.getAllByRole("heading", { name: "Основные" })).toHaveLength(
      1,
    );
    expect(screen.queryByText("Все настройки")).not.toBeInTheDocument();
    expect(
      registry
        .searchEntries(
          (x) => x,
          () => {},
        )
        .some((e) => e.title === "Часовой пояс"),
    ).toBe(true);
  });
});
