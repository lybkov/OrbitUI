import { fireEvent, render, screen } from "@testing-library/react";
import {
  ArrowUp,
  Copy,
  ExternalLink,
  History,
  Pencil,
  RefreshCw,
  Server,
  Star,
  Trash2,
} from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionMenu, OrbitProvider } from "../src";

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("ActionMenu", () => {
  it("renders all groups with Elevated Glass panel and dividers only between present groups", () => {
    render(
      <OrbitProvider>
        <ActionMenu
          open
          trigger={<button type="button">Меню</button>}
          header={{ icon: Server, title: "Proxmox VE", subtitle: "Контейнер 104" }}
          quickActions={[
            {
              id: "open",
              label: "Открыть",
              icon: ExternalLink,
              href: "https://example.com",
              target: "_blank",
              rel: "noopener noreferrer",
            },
            { id: "copy", label: "Адрес", icon: Copy, onSelect: vi.fn() },
            { id: "check", label: "Проверить", icon: RefreshCw, onSelect: vi.fn() },
          ]}
          actions={[
            { id: "history", label: "История проверок", icon: History, onSelect: vi.fn() },
            { id: "edit", label: "Редактировать", icon: Pencil, onSelect: vi.fn() },
          ]}
          controls={[
            { id: "fav", tooltip: "В избранное", icon: Star, active: true, onSelect: vi.fn() },
            { id: "up", tooltip: "Переместить выше", icon: ArrowUp, onSelect: vi.fn() },
          ]}
          dangerActions={[
            { id: "delete", label: "Удалить сервис", icon: Trash2, onSelect: vi.fn() },
          ]}
        />
      </OrbitProvider>,
    );

    expect(screen.getByText("Proxmox VE")).toBeInTheDocument();
    expect(screen.getByText("Контейнер 104")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Открыть" })).toHaveAttribute("href", "https://example.com");
    expect(screen.getByRole("button", { name: "Адрес" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Проверить" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "История проверок" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Редактировать" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "В избранное" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Переместить выше" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Удалить сервис" })).toBeInTheDocument();

    const separators = screen.getAllByRole("separator");
    expect(separators).toHaveLength(4);

    const dialog = document.querySelector(".orb-popover");
    expect(dialog).not.toBeNull();
  });

  it("omits empty groups and extra dividers", () => {
    render(
      <OrbitProvider>
        <ActionMenu
          open
          trigger={<button type="button">Меню</button>}
          quickActions={[]}
          actions={[{ id: "edit", label: "Редактировать", icon: Pencil, onSelect: vi.fn() }]}
          controls={[]}
          dangerActions={[]}
        />
      </OrbitProvider>,
    );

    expect(screen.getByRole("button", { name: "Редактировать" })).toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(document.querySelector('[data-action-menu-group="quick"]')).toBeNull();
    expect(document.querySelector('[data-action-menu-group="controls"]')).toBeNull();
    expect(document.querySelector('[data-action-menu-group="danger"]')).toBeNull();
  });

  it("invokes handlers and blocks disabled and loading actions", () => {
    const onCopy = vi.fn();
    const onCheck = vi.fn();
    const onDisabled = vi.fn();
    const onControl = vi.fn();

    render(
      <OrbitProvider>
        <ActionMenu
          open
          trigger={<button type="button">Меню</button>}
          quickActions={[
            { id: "copy", label: "Адрес", icon: Copy, onSelect: onCopy },
            { id: "check", label: "Проверить", icon: RefreshCw, loading: true, onSelect: onCheck },
          ]}
          actions={[
            { id: "disabled", label: "Отключено", icon: Pencil, disabled: true, onSelect: onDisabled },
          ]}
          controls={[
            { id: "fav", tooltip: "Избранное", icon: Star, active: false, onSelect: onControl },
          ]}
        />
      </OrbitProvider>,
    );

    const checkBtn = screen.getByRole("button", { name: "Проверить" });
    expect(checkBtn).toBeDisabled();
    expect(checkBtn).toHaveAttribute("aria-busy", "true");
    fireEvent.click(checkBtn);
    expect(onCheck).not.toHaveBeenCalled();

    const disabledBtn = screen.getByRole("button", { name: "Отключено" });
    expect(disabledBtn).toBeDisabled();
    fireEvent.click(disabledBtn);
    expect(onDisabled).not.toHaveBeenCalled();

    const favBtn = screen.getByRole("button", { name: "Избранное" });
    expect(favBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(favBtn);
    expect(onControl).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Адрес" }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it("supports ConfirmDialog on danger actions", () => {
    const onDelete = vi.fn();

    render(
      <OrbitProvider>
        <ActionMenu
          trigger={<button type="button">Открыть меню</button>}
          dangerActions={[
            {
              id: "delete",
              label: "Удалить сервис",
              icon: Trash2,
              confirm: {
                title: "Удалить сервис?",
                description: "Сервис будет удалён.",
                confirmLabel: "Удалить",
                cancelLabel: "Отмена",
              },
              onSelect: onDelete,
            },
          ]}
        />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Открыть меню" }));
    fireEvent.click(screen.getByRole("button", { name: "Удалить сервис" }));

    expect(screen.getByText("Удалить сервис?")).toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("renders inside BottomSheet on mobile viewports and closes on Escape", () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes("max-width: 767px"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    render(
      <OrbitProvider>
        <ActionMenu
          trigger={<button type="button">Мобильное меню</button>}
          header={{ icon: Server, title: "Grafana", subtitle: "Контейнер 108" }}
          actions={[{ id: "edit", label: "Редактировать", icon: Pencil, onSelect: vi.fn() }]}
        />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Мобильное меню" }));
    expect(document.querySelector('[data-bottom-sheet="true"]')).not.toBeNull();
    expect(screen.getByText("Grafana")).toBeInTheDocument();
    expect(screen.getByText("Контейнер 108")).toBeInTheDocument();

    fireEvent.keyDown(document.activeElement || document.body, { key: "Escape" });
    expect(document.querySelector('[data-bottom-sheet="true"]')).toBeNull();
  });
});
