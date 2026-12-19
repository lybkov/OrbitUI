import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Home, Layers } from "lucide-react";
import { afterEach, expect, it, vi } from "vitest";
import { AppShell, ThemeProvider, type AppNavItem } from "../src";

afterEach(cleanup);

function wrap(ui: React.ReactNode, client = new QueryClient()) {
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider>{ui}</ThemeProvider>
    </QueryClientProvider>
  );
}

function makeNav(): AppNavItem[] {
  return [
    { id: "home", label: "Главная", to: "/", icon: Home },
    {
      id: "ops",
      label: "Операции",
      to: "/ops",
      icon: Layers,
      children: [{ id: "jobs", label: "Задачи", to: "/ops/jobs", icon: Layers }],
    },
  ];
}

it("keeps manually collapsed active group collapsed across rerenders and expands on path change", () => {
  const client = new QueryClient();
  const { rerender } = render(
    wrap(
      <AppShell appName="Test" navigation={makeNav()} activePath="/ops/jobs" sidebarCollapsed={false} autoExpandActiveGroup>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  const sidebar = screen.getByLabelText("Основная навигация");
  expect(within(sidebar).getByText("Задачи")).toBeInTheDocument();
  fireEvent.click(within(sidebar).getByRole("button", { name: "Свернуть Операции" }));
  expect(within(sidebar).queryByText("Задачи")).toBeNull();

  rerender(
    wrap(
      <AppShell appName="Test" navigation={makeNav()} activePath="/ops/jobs" sidebarCollapsed={false} autoExpandActiveGroup>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  expect(within(sidebar).queryByText("Задачи")).toBeNull();

  rerender(
    wrap(
      <AppShell appName="Test" navigation={makeNav()} activePath="/" sidebarCollapsed={false} autoExpandActiveGroup>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  rerender(
    wrap(
      <AppShell appName="Test" navigation={makeNav()} activePath="/ops/jobs" sidebarCollapsed={false} autoExpandActiveGroup>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  expect(within(sidebar).getByText("Задачи")).toBeInTheDocument();
});

it("uses latest onNavigate handler from GlobalSearch page results", async () => {
  const first = vi.fn();
  const second = vi.fn();
  const nav = makeNav();
  const client = new QueryClient();
  const { rerender } = render(
    wrap(
      <AppShell appName="Test" navigation={nav} activePath="/" onNavigate={first}>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  rerender(
    wrap(
      <AppShell appName="Test" navigation={nav} activePath="/" onNavigate={second}>
        <div>Body</div>
      </AppShell>,
      client,
    ),
  );
  fireEvent.click(screen.getAllByRole("button", { name: /Поиск/i })[0]!);
  const dialog = await screen.findByRole("dialog");
  const input = within(dialog).getByRole("textbox");
  fireEvent.change(input, { target: { value: "Операции" } });
  const result = await within(dialog).findByText("Операции");
  fireEvent.click(result);
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledWith("/ops", expect.objectContaining({ id: "ops" }));
});
