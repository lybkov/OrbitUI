import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Bell, Home, Layers, Settings } from "lucide-react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  APP_IDENTITY_ICON_NAMES,
  APP_IDENTITY_PALETTE,
  AboutSettings,
  AppIcon,
  AppShell,
  AppVersionBadge,
  AppearanceSettings,
  Button,
  GeneralSettings,
  GlobalSearchProvider,
  IconButton,
  Input,
  LogViewer,
  OrbitProvider,
  PasswordInput,
  ScrollArea,
  SearchInput,
  Select,
  Textarea,
  getAppIdentityMonogram,
  pickAppIdentityColor,
  useGlobalSearch,
} from "../src";

describe("R00.2 — Compatibility & forwardRef", () => {
  it("forwards refs to DOM elements across form and primitive components", () => {
    const buttonRef = createRef<HTMLButtonElement>();
    const inputRef = createRef<HTMLInputElement>();
    const selectRef = createRef<HTMLButtonElement>();
    const passwordRef = createRef<HTMLInputElement>();
    const searchRef = createRef<HTMLInputElement>();
    const textareaRef = createRef<HTMLTextAreaElement>();
    const iconBtnRef = createRef<HTMLButtonElement>();
    const scrollRef = createRef<HTMLDivElement>();

    render(
      <div>
        <Button ref={buttonRef}>Save</Button>
        <Input ref={inputRef} aria-label="Name" />
        <Select ref={selectRef} aria-label="Role" options={[{ value: "admin", label: "Admin" }]} />
        <PasswordInput ref={passwordRef} aria-label="Password" />
        <SearchInput ref={searchRef} aria-label="Search" />
        <Textarea ref={textareaRef} aria-label="Bio" />
        <IconButton ref={iconBtnRef} aria-label="Close">
          ×
        </IconButton>
        <ScrollArea ref={scrollRef}>Content</ScrollArea>
      </div>,
    );

    expect(buttonRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(selectRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(passwordRef.current).toBeInstanceOf(HTMLInputElement);
    expect(searchRef.current).toBeInstanceOf(HTMLInputElement);
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(iconBtnRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(scrollRef.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe("R00.2 — AppShell grouping, nested nav & layoutMode", () => {
  it("renders grouped navigation and collapsible nested sub-sections", () => {
    const onNavigate = vi.fn();
    render(
      <OrbitProvider defaultSidebarCollapsed={false}>
        <AppShell
          appName="Demo"
          showNavigationGroupLabels
          activePath="/services/auth"
          onNavigate={onNavigate}
          navigation={[
            { id: "home", label: "Главная", to: "/", icon: Home, group: "Основное" },
            {
              id: "services",
              label: "Сервисы",
              icon: Layers,
              group: "Платформа",
              children: [
                { id: "auth", label: "Auth", to: "/services/auth", icon: Settings },
                { id: "notify", label: "Notify", to: "/services/notify", icon: Bell },
              ],
            },
          ]}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );

    expect(screen.getByText("Основное")).toBeInTheDocument();
    expect(screen.getByText("Платформа")).toBeInTheDocument();
    expect(screen.getAllByText("Auth").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText("Notify"));
    expect(onNavigate).toHaveBeenCalledWith("/services/notify", expect.objectContaining({ id: "notify" }));
  });

  it("supports shell-less layoutMode without sidebar or header", () => {
    render(
      <OrbitProvider defaultSidebarCollapsed={false}>
        <AppShell
          appName="Demo"
          layoutMode="shell-less"
          navigation={[{ id: "home", label: "Главная", to: "/", icon: Home }]}
        >
          <div>Fullscreen Auth</div>
        </AppShell>
      </OrbitProvider>,
    );

    expect(screen.getByText("Fullscreen Auth")).toBeInTheDocument();
    expect(screen.queryByLabelText("Основная навигация")).not.toBeInTheDocument();
  });
});

describe("R00.2 — Settings, GlobalSearch & LogViewer", () => {
  it("renders expanded GeneralSettings, AppearanceSettings, AboutSettings, and AppVersionBadge", () => {
    const onResetGeneral = vi.fn();
    const onResetAppearance = vi.fn();
    const onLanguageChange = vi.fn();
    const onTimeFormatChange = vi.fn();
    const onFirstDayChange = vi.fn();

    render(
      <OrbitProvider>
        <div>
          <GeneralSettings
            timezone="Europe/Moscow"
            onTimezoneChange={() => {}}
            language="ru"
            onLanguageChange={onLanguageChange}
            dateFormat="DD.MM.YYYY"
            onDateFormatChange={() => {}}
            timeFormat="24h"
            onTimeFormatChange={onTimeFormatChange}
            firstDayOfWeek="monday"
            onFirstDayOfWeekChange={onFirstDayChange}
            onReset={onResetGeneral}
          />
          <AppearanceSettings
            showSidebarDefault
            showCollectionViewDefault
            onReset={onResetAppearance}
          />
          <AboutSettings
            appName="Foundation Demo"
            version="0.21.0"
            build="42"
            environment="production"
          />
          <AppVersionBadge version="0.21.0" />
        </div>
      </OrbitProvider>,
    );

    expect(screen.getByText("Язык интерфейса")).toBeInTheDocument();
    expect(screen.getByText("Формат даты")).toBeInTheDocument();
    expect(screen.getByText("Формат времени")).toBeInTheDocument();
    expect(screen.getByText("Первый день недели")).toBeInTheDocument();
    expect(screen.getByText("Боковая панель по умолчанию")).toBeInTheDocument();
    expect(screen.getByText("Вид списков по умолчанию")).toBeInTheDocument();
    expect(screen.getByText("Foundation Demo")).toBeInTheDocument();
    expect(screen.getAllByText("v0.21.0 (42)").length).toBeGreaterThan(0);

    const resetButtons = screen.getAllByRole("button", { name: "Сбросить" });
    fireEvent.click(resetButtons[0]!);
    fireEvent.click(resetButtons[1]!);
    expect(onResetGeneral).toHaveBeenCalledTimes(1);
    expect(onResetAppearance).toHaveBeenCalledTimes(1);
  });

  it("preserves GlobalSearch query within session and calls scrollIntoView on keyboard nav", async () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    function Trigger() {
      const { openSearch } = useGlobalSearch();
      return (
        <button type="button" onClick={openSearch}>
          OpenSearch
        </button>
      );
    }

    render(
      <OrbitProvider>
        <GlobalSearchProvider
          onNavigate={() => {}}
          entries={[
            { id: "1", kind: "page", title: "Alpha Page", keywords: ["alpha"], icon: <Home /> },
            { id: "2", kind: "page", title: "Beta Page", keywords: ["beta"], icon: <Settings /> },
          ]}
        >
          <Trigger />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByText("OpenSearch"));
    const input = await screen.findByPlaceholderText(/Найти|Поиск/i);
    fireEvent.change(input, { target: { value: "Page" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    await waitFor(() => expect(scrollSpy).toHaveBeenCalled());

    fireEvent.keyDown(input, { key: "Escape" });
    fireEvent.click(screen.getByText("OpenSearch"));
    const reopenedInput = await screen.findByPlaceholderText(/Найти|Поиск/i);
    expect((reopenedInput as HTMLInputElement).value).toBe("Page");
  });

  it("supports LogViewer critical level, debug filter, compact/table toggle, detail & copy", () => {
    render(
      <LogViewer
        logs={[
          { id: "1", timestamp: "10:00:00", level: "debug", source: "auth", message: "Debug trace" },
          { id: "2", timestamp: "10:00:01", level: "critical", source: "db", requestId: "req-42", message: "Pool exhausted", detail: { pool: 0 } },
        ]}
      />,
    );

    expect(screen.getByText("Debug trace")).toBeInTheDocument();
    expect(screen.getByText("Pool exhausted")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Critical" }));
    expect(screen.queryByText("Debug trace")).not.toBeInTheDocument();
    expect(screen.getByText("Pool exhausted")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Табличный вид" }));
    expect(screen.getByRole("table")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Pool exhausted"));
    expect(screen.getByLabelText("Детали записи лога")).toBeInTheDocument();
    expect(screen.getByText("req:req-42")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Копировать запись" })).toBeInTheDocument();
  });
});

describe("R00.2 — App Identity (M18)", () => {
  it("provides deterministic palette colors, curated icons, and Cyrillic/Latin monogram fallback", () => {
    expect(APP_IDENTITY_ICON_NAMES.length).toBeGreaterThan(30);
    expect(APP_IDENTITY_PALETTE.length).toBeGreaterThanOrEqual(8);

    const c1 = pickAppIdentityColor("notify");
    const c2 = pickAppIdentityColor("notify");
    expect(c1).toEqual(c2);

    const explicit = pickAppIdentityColor("notify", "#D99A50");
    expect(explicit.base).toBe("#D99A50");

    expect(getAppIdentityMonogram("Музыка")).toBe("М");
    expect(getAppIdentityMonogram("  deploy")).toBe("D");
    expect(getAppIdentityMonogram("")).toBe("A");
  });

  it("renders AppIcon with icon, monogram fallback, gradient/monochrome variants, and accessible attributes", () => {
    const { container } = render(
      <div>
        <AppIcon appId="notify" name="Notify" icon="bell" color="#D99A50" size="lg" />
        <AppIcon appId="music" name="Музыка" variant="monochrome" appearance="dark" decorative={false} />
      </div>,
    );

    const icons = container.querySelectorAll("[data-app-id]");
    expect(icons).toHaveLength(2);
    expect(icons[0]).toHaveAttribute("aria-hidden", "true");
    expect(icons[1]).toHaveAttribute("role", "img");
    expect(icons[1]).toHaveAttribute("aria-label", "Музыка");
    expect(screen.getByText("М")).toBeInTheDocument();
  });
});
