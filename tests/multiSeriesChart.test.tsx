import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MultiSeriesChart } from "../src/components/MultiSeriesChart";

describe("MultiSeriesChart", () => {
  it("renders title, legend toggles, and empty state when data is missing", () => {
    render(
      <MultiSeriesChart
        title="Ресурсы сервера"
        labels={["10:00", "10:05"]}
        series={[
          { id: "cpu", name: "CPU", data: [null, null], tone: "accent" },
          { id: "ram", name: "RAM", data: [null, null], tone: "success" },
        ]}
        emptyTitle="Нет метрик"
      />,
    );

    expect(screen.getByText("Ресурсы сервера")).toBeTruthy();
    expect(screen.getByText("Нет метрик")).toBeTruthy();

    const cpuBtn = screen.getByRole("button", { name: "CPU" });
    expect(cpuBtn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(cpuBtn);
    expect(cpuBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("renders chart container when valid data points exist", () => {
    render(
      <MultiSeriesChart
        title="Нагрузка"
        labels={["10:00", "10:05", "10:10"]}
        series={[
          { id: "cpu", name: "CPU", data: [12, 24, 18], tone: "accent" },
          { id: "ram", name: "RAM", data: [45, 46, 47], tone: "success" },
          { id: "disk", name: "Диск", data: [5, 15, 8], tone: "warning" },
        ]}
        unit="%"
      />,
    );

    expect(screen.getByRole("button", { name: "CPU" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "RAM" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Диск" })).toBeTruthy();
  });
});
