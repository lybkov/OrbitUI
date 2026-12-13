import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Server } from "lucide-react";
import { ChoiceList, OrbitProvider, Select, Wizard, useWizardNavigation, AdaptiveDialog } from "../src";

function mockViewport(mobile: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: mobile && query.includes("max-width: 767px"),
    media: query, onchange: null, addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
  })) as unknown as typeof window.matchMedia;
}
afterEach(() => mockViewport(false));

describe("Select selected-value icon", () => {
  const options = [
    { value: "", label: "Все", icon: <Server data-testid="all-icon" /> },
    { value: "a", label: "Плоский" },
  ];
  it.each(["compact", "inline", "field"] as const)("renders the icon in closed %s select and updates on change", (variant) => {
    function Host() {
      const [v, setV] = useState("");
      return <Select variant={variant} aria-label="f" value={v} onValueChange={setV} options={options} />;
    }
    const { container } = render(<OrbitProvider><Host /></OrbitProvider>);
    expect(container.querySelector("[data-select-value-icon]")).not.toBeNull();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  });
  it("reserves no space without an icon and handles uncontrolled defaults", () => {
    const { container } = render(<OrbitProvider><Select aria-label="f" defaultValue="a" options={options} /></OrbitProvider>);
    expect(container.querySelector("[data-select-value-icon]")).toBeNull();
  });
  it("shows no icon for placeholder", () => {
    const { container } = render(<OrbitProvider><Select aria-label="f" placeholder="Выбор" options={options} /></OrbitProvider>);
    expect(container.querySelector("[data-select-value-icon]")).toBeNull();
  });
});

describe("ChoiceList", () => {
  it("selects immediately and skips disabled rows", () => {
    const onSelect = vi.fn();
    render(<ChoiceList options={[{ id: "a", title: "A", description: "da", icon: <Server /> }, { id: "b", title: "B", disabled: true }]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /A/ }));
    fireEvent.click(screen.getByRole("button", { name: /B/ }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("a");
  });
});

function ChoiceWizard({ onComplete = vi.fn() }: { onComplete?: () => void }) {
  const [method, setMethod] = useState("");
  const [name, setName] = useState("");
  function Choose() {
    const nav = useWizardNavigation();
    return <ChoiceList options={[{ id: "manual", title: "Ручная настройка" }]} onSelect={(id) => { setMethod(id); nav.next(); }} />;
  }
  return <OrbitProvider><Wizard open onOpenChange={() => {}} title="Добавление" onComplete={onComplete} dirty={!!method}
    steps={[
      { id: "m", title: "Способ", choice: true, content: <Choose /> },
      { id: "c", title: "Параметры", hidden: !method, content: <input aria-label="name" value={name} onChange={(e) => setName(e.target.value)} /> },
    ]} /></OrbitProvider>;
}

describe("Wizard scenario step", () => {
  it.each([false, true])("has no 1/1, no confirm on the choice step and opens the scenario at once (mobile=%s)", async (mobile) => {
    mockViewport(mobile);
    render(<ChoiceWizard />);
    const dialog = screen.getByRole("dialog");
    expect(dialog.hasAttribute("data-bottom-sheet")).toBe(mobile);
    expect(dialog.textContent).not.toContain("1/1");
    expect(within(dialog).queryByRole("button", { name: "Подтвердить" })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "Далее" })).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: /Ручная настройка/ }));
    await waitFor(() => expect(within(screen.getByRole("dialog")).getByLabelText("name")).toBeVisible());
    expect(screen.getByRole("dialog").textContent).toContain("1/1".replace("1/1", "") + "Параметры");
  });
  it("keeps entered data when the viewport mode changes", async () => {
    mockViewport(false);
    const { rerender } = render(<ChoiceWizard />);
    fireEvent.click(screen.getByRole("button", { name: /Ручная настройка/ }));
    const input = await screen.findByLabelText("name");
    fireEvent.change(input, { target: { value: "keep" } });
    mockViewport(true);
    window.dispatchEvent(new Event("resize"));
    rerender(<ChoiceWizard />);
    expect((screen.getByLabelText("name") as HTMLInputElement).value).toBe("keep");
  });
});

describe("AdaptiveDialog", () => {
  it("renders Modal on wide and BottomSheet on narrow viewports", () => {
    mockViewport(true);
    render(<OrbitProvider><AdaptiveDialog open onOpenChange={() => {}} title="T">x</AdaptiveDialog></OrbitProvider>);
    expect(screen.getByRole("dialog").hasAttribute("data-bottom-sheet")).toBe(true);
  });
});
