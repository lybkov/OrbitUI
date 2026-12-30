import { installOverlayGeometry } from "./overlayGeometry";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Activity, Home } from "lucide-react";
import { AppShell, Modal, OrbitProvider, GlobalSearchProvider, useGlobalSearch, ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, DiagnosticsPage, Popover, ProfileMenu, ThemeProvider, type DiagnosticRecord } from "../src";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("uses one compact profile block, current avatar, safe account link and logout", async () => {
  const logout = vi.fn();
  const view = render(<ProfileMenu userName="Анна Тест" roleLabel="Администратор" avatarUrl="/avatar-one.png" profileUrl="https://auth.example/profile" onLogout={logout} trigger={<button>Профиль</button>} />);
  fireEvent.click(screen.getByText("Профиль"));
  const link = await screen.findByRole("link", { name: /Анна Тест/ });
  expect(link).toHaveAttribute("target", "_blank"); expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(screen.queryByText("Оформление")).not.toBeInTheDocument(); expect(screen.queryByText("Редактировать профиль")).not.toBeInTheDocument();
  expect(link.querySelector("img")).toHaveAttribute("src", "/avatar-one.png");
  view.rerender(<ProfileMenu userName="Анна Новая" roleLabel="Владелец" avatarUrl="/avatar-two.png" profileUrl="javascript:alert(1)" onLogout={logout} trigger={<button>Профиль</button>} />);
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Анна Новая/ }).querySelector("img")).toHaveAttribute("src", "/avatar-two.png");
  fireEvent.click(screen.getByText("Выйти")); expect(logout).toHaveBeenCalledOnce();
});

it("closes anchored overlays on Escape, restores focus and observes hidden anchors", async () => {
  const view = render(<Popover trigger={<button>Источник</button>}><button>Действие</button></Popover>);
  fireEvent.click(screen.getByText("Источник")); await screen.findByRole("dialog");
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(screen.getByText("Источник")).toHaveFocus();
  fireEvent.click(screen.getByText("Источник")); await screen.findByRole("dialog");
  view.rerender(<Popover trigger={<button hidden>Источник</button>}><button>Действие</button></Popover>);
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it("closes only the top nested overlay with Escape, and closes on outside pointer", async () => {
  render(<Popover trigger={<button>Внешнее</button>}><Popover trigger={<button>Внутреннее</button>}><button>Вложенное действие</button></Popover></Popover>);
  fireEvent.click(screen.getByText("Внешнее")); await screen.findByText("Внутреннее");
  fireEvent.click(screen.getByText("Внутреннее")); await screen.findByText("Вложенное действие");
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByText("Вложенное действие")).not.toBeInTheDocument());
  expect(screen.getByText("Внутреннее")).toBeInTheDocument();
  fireEvent.pointerDown(document.body);
  await waitFor(() => expect(screen.queryByText("Внутреннее")).not.toBeInTheDocument());
});

it("uses a point-anchored context menu and preserves menu actions", async () => {
  const action = vi.fn();
  render(<ContextMenu><ContextMenuTrigger>Объект</ContextMenuTrigger><ContextMenuContent><ContextMenuItem onSelect={action}>Открыть</ContextMenuItem></ContextMenuContent></ContextMenu>);
  fireEvent.contextMenu(screen.getByText("Объект"), { clientX: 120, clientY: 80 });
  const menu = await screen.findByRole("menu");
  expect(menu).toHaveClass("orb-popover"); fireEvent.click(within(menu).getByText("Открыть")); expect(action).toHaveBeenCalledOnce();
});

const records: DiagnosticRecord[] = [
  { id: "one", name: "Очень длинное локализованное название компонента", status: "healthy", message: "Доступен", checked_at: "2026-12-19T00:00:00Z", response_ms: 12, fields: [{ key: "version", label: "Версия конфигурации", value: "2" }], details: { configuration_version: 2 } },
  { id: "two", name: "Хранилище", status: "error", message: "Нет связи" },
];
it("offers five diagnostic filters, local search, structured details and retained selection", async () => {
  const view = render(<DiagnosticsPage heading={false} items={records} locale="ru" timeZone="Asia/Tokyo" />);
  const summary = screen.getByRole("group", { name: "Сводка" }); expect(within(summary).getAllByRole("button")).toHaveLength(5);
  fireEvent.click(within(summary).getByText("Работают")); expect(screen.queryByRole("button", { name: /Хранилище/ })).not.toBeInTheDocument();
  fireEvent.click(within(summary).getByText("Работают"));
  fireEvent.click(screen.getByRole("button", { name: /Очень длинное/ }));
  expect(screen.getByText("Версия конфигурации")).toBeInTheDocument();
  expect(screen.getByText(/09:00/)).toBeInTheDocument();
  view.rerender(<DiagnosticsPage heading={false} items={[...records].reverse()} locale="ru" timeZone="Asia/Tokyo" />);
  expect(screen.getByRole("button", { name: /Очень длинное/ })).toHaveAttribute("aria-pressed", "true");
  fireEvent.change(screen.getByRole("textbox", { name: "Поиск компонентов" }), { target: { value: "хранилище" } });
  expect(screen.queryByRole("button", { name: /Очень длинное/ })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Хранилище/ })).toBeInTheDocument();
});

it("shows a single leaf active per Sidebar and moves system activity to settings", () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response('{"services":[]}')));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(<QueryClientProvider client={client}><ThemeProvider><AppShell appName="Тест" activePath="/settings/diagnostics" settingsPath="/settings" navigation={[{ id: "home", label: "Главная", icon: Home, to: "/" }, { id: "diag", label: "Диагностика", icon: Activity, to: "/settings/diagnostics" }]}><div /></AppShell></ThemeProvider></QueryClientProvider>);
  const sidebar = screen.getByRole("complementary", { name: "Основная навигация" });
  expect(sidebar.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  expect(within(sidebar).getByRole("button", { name: "Диагностика" })).toHaveAttribute("aria-current", "page");
  view.rerender(<QueryClientProvider client={client}><ThemeProvider><AppShell appName="Тест" activePath="/tasks" navigationPath="/settings" settingsPath="/settings" navigation={[{ id: "home", label: "Главная", icon: Home, to: "/" }]}><div /></AppShell></ThemeProvider></QueryClientProvider>);
  expect(within(sidebar).getByRole("button", { name: "Настройки" })).toHaveAttribute("aria-current", "page");
});

installOverlayGeometry();

it("flips and shifts anchored content and repositions on resize and scrolling", async () => {
  let x = 1000, y = 740;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return this === document.documentElement || this === document.body ? new DOMRect(0, 0, 1024, 768) : new DOMRect(x, y, 160, 40);
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(160);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
  render(<Popover side="bottom" trigger={<button>Граница</button>}><button>Пункт</button></Popover>);
  fireEvent.click(screen.getByText("Граница")); const content = await screen.findByRole("dialog");
  await waitFor(() => expect(content).toHaveAttribute("data-side", "top"));
  const wrapper = content.closest('[data-radix-popper-content-wrapper]') as HTMLElement;
  expect(wrapper.style.transform).toContain("852px");
  x = 200; y = 20; fireEvent.resize(window);
  await waitFor(() => expect(content).toHaveAttribute("data-side", "bottom"));
  y = 740; fireEvent.scroll(window);
  await waitFor(() => expect(content).toHaveAttribute("data-side", "top"));
});

it("shows mobile diagnostic details in a bottom sheet and returns to the component list", async () => {
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: query.includes("max-width"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList);
  render(<DiagnosticsPage heading={false} items={records} />);
  fireEvent.click(screen.getByRole("button", { name: /Очень длинное/ }));
  const sheet = await screen.findByRole("dialog", { name: "Диагностика" });
  expect(sheet).toHaveAttribute("data-bottom-sheet", "true");
  expect(within(sheet).getByRole("heading", { name: /Очень длинное/ })).toBeVisible();
  expect(screen.queryByRole("button", { name: /Хранилище/ })).not.toBeInTheDocument();
  fireEvent.click(within(sheet).getByRole("button", { name: "Закрыть" }));
  await waitFor(() => expect(sheet).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: /Очень длинное/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: /Хранилище/ })).toBeVisible();
});

it("opens Global Search above a nested dialog and Escape preserves the parent", async () => {
  function OpenSearch() { const search = useGlobalSearch(); return <button onClick={search.openSearch}>Поиск поверх диалога</button>; }
  render(<OrbitProvider><GlobalSearchProvider entries={[]} onNavigate={vi.fn()}><Modal open nested onOpenChange={vi.fn()} title="Родитель"><OpenSearch /></Modal></GlobalSearchProvider></OrbitProvider>);
  const button = screen.getByText("Поиск поверх диалога"); button.focus(); fireEvent.click(button);
  const search = await screen.findByRole("dialog", { name: "Поиск по приложению" });
  expect(search.closest(".modal-positioner")).toHaveStyle({ zIndex: "370" });
  fireEvent.keyDown(search, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Поиск по приложению" })).not.toBeInTheDocument());
  expect(screen.getByRole("dialog", { name: "Родитель" })).toBeInTheDocument();
});

it("retains one diagnostic toolbar and summary with alternative dependency content", () => {
  const check = vi.fn(), exportReport = vi.fn(), filter = vi.fn();
  const view = render(<DiagnosticsPage heading={false} items={records} checking onCheckAll={check} onExport={exportReport}
    summary="Общее состояние" navigation={<nav>Вкладки</nav>} hideComponents onFilterChange={filter}><div>Таблица зависимостей</div></DiagnosticsPage>);
  expect(screen.getByText("Таблица зависимостей")).toBeInTheDocument();
  expect(screen.queryByRole("textbox", { name: "Поиск компонентов" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Проверить все" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Экспорт диагностики" })); expect(exportReport).toHaveBeenCalledOnce();
  fireEvent.click(within(screen.getByRole("group", { name: "Сводка" })).getByText("Ошибки")); expect(filter).toHaveBeenCalledWith("error");
  view.rerender(<DiagnosticsPage heading={false} items={records} exporting onExport={exportReport} />);
  expect(screen.getByRole("button", { name: "Экспорт диагностики" })).toBeDisabled();
});
