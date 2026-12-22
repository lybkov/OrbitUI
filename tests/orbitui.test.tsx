import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Home, Layers, Settings } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Alert,
  AppShell,
  AuthScreen,
  Avatar,
  Badge,
  BentoGrid,
  Button,
  Checkbox,
  DEFAULT_SERVICE_MENU_API_URL,
  HistoryTable,
  Input,
  MetricCard,
  NotificationCard,
  OrbitProvider,
  ProgressBar,
  SearchProvider,
  ServiceSwitcher,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeSelector,
  deriveAccentTokens,
  parseSafeSvg,
  useTheme,
} from "../src";

afterEach(() => {
  vi.restoreAllMocks();
  if (typeof window !== "undefined" && typeof window.localStorage?.clear === "function") {
    window.localStorage.clear();
  }
});

describe("OrbitUI Core & Shell", () => {
  it("renders OrbitProvider + AppShell + BentoGrid + MetricCard without router", () => {
    const navigation = [
      { id: "home", label: "Главная", to: "/", icon: Home },
      { id: "items", label: "Раздел", to: "/items", icon: Layers },
      { id: "settings", label: "Настройки", to: "/settings", icon: Settings, pinned: "bottom" as const },
    ];

    render(
      <OrbitProvider>
        <AppShell appName="Application" pageTitle="Главная" navigation={navigation}>
          <BentoGrid>
            <MetricCard title="Показатель" value={128} delta="+5%" trend="up" />
          </BentoGrid>
        </AppShell>
      </OrbitProvider>,
    );

    expect(screen.getAllByText("Application").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Главная").length).toBeGreaterThan(0);
    expect(screen.getByText("Показатель")).toBeInTheDocument();
    expect(screen.getByText("128")).toBeInTheDocument();
    expect(screen.getByText("+5%")).toBeInTheDocument();
  });

  it("switches themes and derives WCAG-compliant accent tokens", () => {
    function ThemeProbe() {
      const { theme, resolvedTheme, setTheme } = useTheme();
      return (
        <div>
          <span data-testid="theme-state">{`${theme}:${resolvedTheme}`}</span>
          <button type="button" onClick={() => setTheme("dark")}>
            GoDark
          </button>
          <ThemeSelector />
        </div>
      );
    }

    render(
      <OrbitProvider defaultTheme="light">
        <ThemeProbe />
      </OrbitProvider>,
    );

    expect(screen.getByTestId("theme-state")).toHaveTextContent("light:light");
    fireEvent.click(screen.getByText("GoDark"));
    expect(screen.getByTestId("theme-state")).toHaveTextContent("dark:dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    const tokens = deriveAccentTokens("#8B5CF6", "dark");
    expect(tokens.accent).toMatch(/^#[0-9A-F]{6}$/);
    expect(tokens.onAccent).toMatch(/^#(FFFFFF|101318)$/);
  });

  it("opens GlobalSearch and queries custom searchProvider", async () => {
    const searchProvider: SearchProvider = {
      id: "demo",
      label: "Элементы",
      search: async (q) => ({
        entries: q.includes("orb")
          ? [
              {
                id: "res-1",
                kind: "data",
                title: "Orbit Node",
                subtitle: "Сервер",
                keywords: ["orbit"],
                icon: <span>I</span>,
              },
            ]
          : [],
      }),
    };

    render(
      <OrbitProvider>
        <AppShell
          appName="TestApp"
          navigation={[{ id: "home", label: "Главная", to: "/", icon: Home }]}
          searchProvider={searchProvider}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );

    const searchBtn = screen.getAllByRole("button", { name: /Поиск/i })[0]!;
    fireEvent.click(searchBtn);

    const input = await screen.findByPlaceholderText(/Найти|Поиск/i);
    fireEvent.change(input, { target: { value: "orb" } });

    await waitFor(() => {
      const matches = screen.getAllByText((_, el) => el?.textContent === "Orbit Node");
      expect(matches.length).toBeGreaterThan(0);
    });
  });
});

describe("ServiceSwitcher", () => {
  it("makes no network requests by default and supports static items, loading, error, and onRefresh", () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const onRefresh = vi.fn();

    const { rerender } = render(
      <OrbitProvider>
        <ServiceSwitcher />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Сервисы/i }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText("Нет добавленных сервисов")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <ServiceSwitcher items={[]} isLoading />
      </OrbitProvider>,
    );
    expect(screen.getByLabelText("Загрузка меню сервисов")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <ServiceSwitcher items={[]} isError onRefresh={onRefresh} />
      </OrbitProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Повторить/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);

    rerender(
      <OrbitProvider>
        <ServiceSwitcher
          items={[
            {
              name: "Static Service",
              url: "https://static.example.com",
              icon: "server",
              icon_svg: '<svg viewBox="0 0 24 24"><path d="M4 6h16"/></svg>',
            },
          ]}
        />
      </OrbitProvider>,
    );
    expect(screen.getByText("Static Service")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches when apiUrl is explicitly configured, preserves order, and sanitizes SVG", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "1",
            name: "First Service",
            url: "https://first.example.com",
            icon: "server",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M4 6h16"/></svg>',
          },
          {
            id: "2",
            name: "Second Service",
            url: "https://second.example.com",
            icon: "globe",
            icon_svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>',
          },
        ],
      }),
    } as Response);

    render(
      <OrbitProvider>
        <ServiceSwitcher apiUrl={DEFAULT_SERVICE_MENU_API_URL} />
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: /Сервисы/i });
    fireEvent.click(trigger);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        DEFAULT_SERVICE_MENU_API_URL,
        expect.objectContaining({ method: "GET", mode: "cors", credentials: "omit" }),
      );
      expect(screen.getByText("First Service")).toBeInTheDocument();
      expect(screen.getByText("Second Service")).toBeInTheDocument();
    });

    const firstBtn = screen.getByTitle("First Service");
    const secondBtn = screen.getByTitle("Second Service");
    expect(firstBtn.compareDocumentPosition(secondBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const unsafe = parseSafeSvg('<svg viewBox="0 0 24 24"><script>alert(1)</script><path d="M0 0"/></svg>');
    expect(unsafe).toBeNull();
  });

  it("uses Deploy as DEFAULT_SERVICE_MENU_API_URL and serves cached items when Deploy is unavailable", async () => {
    expect(DEFAULT_SERVICE_MENU_API_URL).toBe("https://deploy.lybkov.ru/api/v1/public/services/menu");
    const store = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, String(v)),
        removeItem: (k: string) => store.delete(k),
      },
    });
    store.set(
      `my_service_menu_cache:v1:${DEFAULT_SERVICE_MENU_API_URL}`,
      JSON.stringify({
        items: [
          {
            name: "Cached Deploy Service",
            url: "https://cached.lybkov.ru",
            icon: "server",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M4 6h16"/></svg>',
          },
        ],
      }),
    );
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, status: 503 } as Response);

    render(
      <OrbitProvider>
        <ServiceSwitcher apiUrl={DEFAULT_SERVICE_MENU_API_URL} />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Сервисы/i }));
    await waitFor(() => {
      expect(screen.getByText("Cached Deploy Service")).toBeInTheDocument();
    });
    const safe = parseSafeSvg('<svg viewBox="0 0 24 24"><path d="M4 6h16"/></svg>');
    expect(safe?.tag).toBe("svg");
    expect(safe?.children[0]?.tag).toBe("path");
  });
});

describe("AuthScreen & Universal Components", () => {
  it("renders AuthScreen states and triggers callbacks", () => {
    const onLogin = vi.fn();
    const onRetry = vi.fn();

    const { rerender } = render(
      <OrbitProvider>
        <AuthScreen appName="MyApp" status="idle" onLogin={onLogin} />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Войти/i }));
    expect(onLogin).toHaveBeenCalledTimes(1);

    rerender(
      <OrbitProvider>
        <AuthScreen appName="MyApp" status="session_expired" onLogin={onLogin} />
      </OrbitProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(/сессии истёк/i);

    rerender(
      <OrbitProvider>
        <AuthScreen appName="MyApp" status="access_denied" onLogin={onLogin} onRetry={onRetry} />
      </OrbitProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(/Доступ запрещён/i);
    fireEvent.click(screen.getByRole("button", { name: /Повторить/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders universal UI primitives cleanly", () => {
    render(
      <OrbitProvider>
        <div>
          <Button variant="primary">Save</Button>
          <Badge tone="success">OK</Badge>
          <Alert tone="warning" title="Warn">
            Check input
          </Alert>
          <Spinner label="Loading" />
          <Avatar name="Andrey Lybkov" />
          <Input label="Email" defaultValue="a@b.c" />
          <Checkbox label="Agree" checked onCheckedChange={() => {}} />
          <Switch label="Enabled" checked onCheckedChange={() => {}} />
          <ProgressBar percent={50} />
          <NotificationCard title="Notice" message="Details" unread />
          <Tabs defaultValue="t1">
            <TabsList>
              <TabsTrigger value="t1">Tab 1</TabsTrigger>
            </TabsList>
            <TabsContent value="t1">Tab content</TabsContent>
          </Tabs>
          <HistoryTable
            rows={[{ id: "1", name: "Item" }]}
            rowId={(r) => r.id}
            columns={[{ id: "name", label: "Name", render: (r) => r.name }]}
            state="ready"
          />
        </div>
      </OrbitProvider>,
    );

    expect(screen.getByText("Save")).toBeInTheDocument();
    expect(screen.getByText("Check input")).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByText("Tab content")).toBeInTheDocument();
    expect(screen.getAllByText("Item").length).toBeGreaterThan(0);
  });
});
