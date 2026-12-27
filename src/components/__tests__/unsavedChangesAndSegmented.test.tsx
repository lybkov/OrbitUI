import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LayoutGrid, List } from "lucide-react";
import { PageToolbar } from "../PageToolbar";
import { ViewModeSwitcher } from "../ResourceCollection";
import { TooltipProvider } from "../Tooltip";
import { SegmentedControl } from "../SegmentedControl";
import { UnsavedChangesBar } from "../UnsavedChangesBar";

describe("SegmentedControl", () => {
  it("renders Liquid Glass container, prevents text selection, and supports keyboard navigation", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SegmentedControl
        aria-label="Разделы"
        value="general"
        onChange={onChange}
        options={[
          { id: "general", label: "Основное" },
          { id: "disabled", label: "Недоступно", disabled: true },
          { id: "icon", label: "Конструктор иконки" },
        ]}
      />,
    );

    const group = screen.getByRole("group", { name: "Разделы" });
    expect(group.className).toContain("glass");
    expect(group.className).toContain("orb:select-none");

    const first = screen.getByRole("button", { name: "Основное" });
    const third = screen.getByRole("button", { name: "Конструктор иконки" });
    expect(first).toHaveAttribute("aria-pressed", "true");
    expect(third).toHaveAttribute("aria-pressed", "false");

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("icon");
    expect(document.activeElement).toBe(third);

    rerender(
      <SegmentedControl
        aria-label="Разделы"
        value="icon"
        onChange={onChange}
        options={[
          { id: "general", label: "Основное" },
          { id: "disabled", label: "Недоступно", disabled: true },
          { id: "icon", label: "Конструктор иконки" },
        ]}
      />,
    );

    fireEvent.keyDown(third, { key: "Home" });
    expect(onChange).toHaveBeenCalledWith("general");
    expect(document.activeElement).toBe(first);
  });
});

describe("UnsavedChangesBar", () => {
  it("is hidden when open is false and shows actions when open is true", () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    const { rerender } = render(
      <UnsavedChangesBar open={false} onSave={onSave} onDiscard={onDiscard} />,
    );
    expect(screen.queryByRole("region")).not.toBeInTheDocument();

    rerender(<UnsavedChangesBar open={true} onSave={onSave} onDiscard={onDiscard} />);
    const region = screen.getByRole("region", { name: "Есть несохранённые изменения" });
    expect(region.className).toContain("glass");

    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));
    expect(onSave).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Отменить" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it("disables Save and Discard while saving to prevent double submission", () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    render(<UnsavedChangesBar open={true} saving={true} onSave={onSave} onDiscard={onDiscard} />);

    const saveBtn = screen.getByRole("button", { name: "Сохранить" });
    const discardBtn = screen.getByRole("button", { name: "Отменить" });
    expect(saveBtn).toBeDisabled();
    expect(discardBtn).toBeDisabled();
    fireEvent.click(saveBtn);
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("PageToolbar wrapping", () => {
  it("allows start group to wrap on narrow viewports", () => {
    const { container } = render(
      <PageToolbar
        rows={[
          {
            id: "controls",
            start: <span>Filter</span>,
            end: <span>Queue</span>,
          },
        ]}
      />,
    );
    const startWrapper = container.querySelector("div.orb\\:flex-wrap");
    expect(startWrapper).not.toBeNull();
  });

  it("applies Liquid Glass surface when surface='glass'", () => {
    render(
      <PageToolbar
        surface="glass"
        ariaLabel="Панель"
        rows={[{ id: "controls", start: <span>Filter</span> }]}
      />,
    );
    const region = screen.getByRole("region", { name: "Панель" });
    expect(region.className).toContain("glass");
    expect(region).toHaveAttribute("data-toolbar-surface", "glass");
  });

  it("renders icon-only ViewModeSwitcher with accessible labels", () => {
    const onChange = vi.fn();
    render(
      <TooltipProvider>
        <ViewModeSwitcher value="grid" onChange={onChange} iconOnly />
      </TooltipProvider>,
    );
    const gridBtn = screen.getByRole("button", { name: "Сетка" });
    const listBtn = screen.getByRole("button", { name: "Список" });
    expect(gridBtn.textContent).toBe("");
    expect(listBtn.textContent).toBe("");
    fireEvent.click(listBtn);
    expect(onChange).toHaveBeenCalledWith("list");
    expect(LayoutGrid).toBeDefined();
    expect(List).toBeDefined();
  });
});
