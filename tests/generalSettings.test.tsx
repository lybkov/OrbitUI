import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GeneralSettings, OrbitProvider } from "../src";

describe("GeneralSettings & TimezoneSelect", () => {
  it("renders two compact groups, searchable timezone dropdown, and live date/time preview", () => {
    const onTimezoneChange = vi.fn();
    const onLanguageChange = vi.fn();
    const onRegionChange = vi.fn();
    const onReset = vi.fn();

    render(
      <OrbitProvider>
        <GeneralSettings
          language="ru"
          onLanguageChange={onLanguageChange}
          region="RU"
          onRegionChange={onRegionChange}
          timezone="Europe/Moscow"
          onTimezoneChange={onTimezoneChange}
          dateFormat="DD.MM.YYYY"
          timeFormat="24h"
          firstDayOfWeek="monday"
          previewDate={new Date("2026-12-25T10:30:00Z")}
          onReset={onReset}
        />
      </OrbitProvider>,
    );

    expect(screen.getByText("Язык и регион")).toBeInTheDocument();
    expect(screen.getByText("Дата и время")).toBeInTheDocument();
    const preview = screen.getByTestId("general-datetime-preview");
    expect(preview).toHaveTextContent("25.12.2026");
    expect(preview).toHaveTextContent("13:30");
    expect(preview).toHaveTextContent("Неделя с понедельника");

    // Open searchable timezone dropdown and search by city / IANA / UTC
    const tzBtn = screen.getByRole("combobox", { name: "Часовой пояс" });
    fireEvent.click(tzBtn);
    const searchInput = screen.getByLabelText("Поиск часового пояса");
    fireEvent.change(searchInput, { target: { value: "Екатеринбург" } });
    const yekOption = screen.getByRole("option", { name: /Asia\/Yekaterinburg/i });
    fireEvent.click(yekOption);
    expect(onTimezoneChange).toHaveBeenCalledWith("Asia/Yekaterinburg");

    fireEvent.click(screen.getByRole("button", { name: /Сбросить/i }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
