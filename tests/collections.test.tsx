import { installOverlayGeometry } from "./overlayGeometry";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrbitProvider, ResourceCard, ResourceCollection, ViewModeSwitcher, VersionComparison,
  OperationProgress, DiagnosticsPage, ServiceStatus, Wizard, OptionCard } from "../src";

describe("resource and diagnostic contracts", () => {
  it("does not call an empty diagnostic source healthy", () => {
    render(<OrbitProvider><ServiceStatus state="unknown" problems={[]} /></OrbitProvider>);
    expect(screen.getByText("Нет данных")).toBeInTheDocument();
    expect(screen.queryByText("Всё работает")).toBeNull();
  });
  it("keeps unknown versions and progress unknown", () => {
    render(<OrbitProvider><VersionComparison /><OperationProgress title="Operation" status="running" /></OrbitProvider>);
    expect(screen.getByText("Неизвестна")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  });
  it("switches presentation through a controlled callback", () => {
    const change = vi.fn();
    render(<ViewModeSwitcher value="grid" onChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Список" }));
    expect(change).toHaveBeenCalledWith("list");
  });
  it("does not render empty resource content and handles empty filtered collections", () => {
    const { rerender } = render(<ResourceCard name="Long resource" state="unknown" />);
    expect(screen.getByText("Long resource")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
    rerender(<ResourceCollection items={[]} itemKey={String} renderItem={String} filtered />);
    expect(screen.getByText("Ничего не найдено")).toBeInTheDocument();
  });
  it("deduplicates system problems and opens diagnostics", async () => {
    const open = vi.fn();
    const item = { id: "api", name: "API", status: "error" as const, message: "Unavailable" };
    render(<OrbitProvider><ServiceStatus state="healthy" problems={[item, item]} onDiagnostics={open} /></OrbitProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Состояние системы: 1" }));
    expect(await screen.findByText("Unavailable")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Открыть диагностику" }));
    expect(open).toHaveBeenCalledOnce();
  });
  it("shows technical details and disables running checks", () => {
    render(<OrbitProvider><DiagnosticsPage items={[{ id: "db", name: "DB", status: "unknown", message: "Unknown", checking: true, onCheck: vi.fn(), code: "db_unknown" }]} /></OrbitProvider>);
    expect(screen.getByRole("button", { name: "Повторить проверку" })).toBeDisabled();
    fireEvent.click(screen.getByText("Технические подробности"));
    expect(screen.getByText(/db_unknown/)).toBeInTheDocument();
  });
  it("validates steps and preserves mounted form content on back", async () => {
    const complete = vi.fn();
    render(<OrbitProvider><Wizard open onOpenChange={vi.fn()} title="Wizard" onComplete={complete} steps={[
      { id: "one", title: "One", content: <input aria-label="Draft" defaultValue="" /> },
      { id: "two", title: "Two", content: <OptionCard title="Choice" onSelect={vi.fn()} /> },
    ]} /></OrbitProvider>);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "preserved" } });
    fireEvent.click(screen.getByRole("button", { name: "Далее" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Назад" })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Назад" }));
    expect(screen.getByRole("textbox")).toHaveValue("preserved");
    expect(complete).not.toHaveBeenCalled();
  });
});

installOverlayGeometry();
