import { render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { describe, expect, it } from "vitest";
import { AppShell, AuthScreen, OrbitProvider } from "../src";

describe("R14.5 identity and navigation", () => {
  it("keeps identity beside a custom logo during authentication errors", () => {
    render(<AuthScreen appName="Example" logo={<span>Logo</span>} status="error" />);
    expect(screen.getByRole("heading", { name: "Example" })).toBeInTheDocument();
    expect(screen.getByText("Logo")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
  it("keeps the name with a custom shell logo and hides group headings by default", () => {
    render(<OrbitProvider><AppShell sidebarCollapsed={false} appName="Example" appLogo={<span>Logo</span>} navigation={[{ id: "home", label: "Home", to: "/", icon: Home, group: "Hidden group" }]}><div>Content</div></AppShell></OrbitProvider>);
    expect(screen.queryByText("Hidden group")).not.toBeInTheDocument();
    expect(screen.getAllByText("Example").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Logo").length).toBeGreaterThan(0);
  });
});
