import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, MediaLightbox, OrbitProvider, SafeMarkdown, Timeline, sanitizeMarkdownUrl } from "../src";
import { DebugLayoutOverlay } from "../src/debug";

describe("ContextRail in AppShell", () => {
  it("does not render context rail when contextRail prop is omitted", () => {
    const { container } = render(
      <OrbitProvider>
        <AppShell appName="Test" navigation={[]}>
          <div>Main content</div>
        </AppShell>
      </OrbitProvider>,
    );
    expect(container.querySelector("[data-orbit-context-rail='true']")).toBeNull();
  });

  it("renders ContextRail, collapses to compact strip, and persists state", () => {
    window.localStorage?.removeItem?.("orbitui:context-rail-collapsed");
    const { container } = render(
      <OrbitProvider>
        <AppShell
          appName="Test"
          navigation={[]}
          contextRail={<div>Rail content</div>}
          contextRailTitle="Обзор"
          contextRailCompactStrip={<span>42</span>}
        >
          <div>Main content</div>
        </AppShell>
      </OrbitProvider>,
    );
    const aside = container.querySelector("[data-orbit-context-rail='true']");
    expect(aside).not.toBeNull();
    expect(aside?.getAttribute("data-collapsed")).toBe("false");
    expect(screen.getAllByText("Rail content").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByLabelText("Свернуть панель"));
    expect(aside?.getAttribute("data-collapsed")).toBe("true");
    if (window.localStorage?.getItem) {
      expect(window.localStorage.getItem("orbitui:context-rail-collapsed")).toBe("true");
    }
    expect(screen.getByText("42")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Развернуть: Обзор"));
    expect(aside?.getAttribute("data-collapsed")).toBe("false");
  });

  it("supports frameless surface and inline mobileMode in AppShell", () => {
    const { container } = render(
      <OrbitProvider>
        <AppShell
          appName="Test"
          navigation={[]}
          contextRail={<div>Widget 1</div>}
          contextRailTitle="Обзор ленты"
          contextRailSurface="frameless"
          contextRailMobileMode="inline"
          defaultContextRailMobileOpen={false}
        >
          <div>Feed content</div>
        </AppShell>
      </OrbitProvider>,
    );
    const aside = container.querySelector("[data-orbit-context-rail='true']");
    expect(aside?.getAttribute("data-surface")).toBe("frameless");
    const inlineBlock = container.querySelector("[data-orbit-context-rail-inline='true']");
    expect(inlineBlock).not.toBeNull();
    const toggleBtn = inlineBlock?.querySelector("button");
    expect(toggleBtn?.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggleBtn!);
    expect(toggleBtn?.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("Timeline feed variant and groups", () => {
  it("renders grouped feed items with custom content and timestamps", () => {
    const { container } = render(
      <Timeline
        variant="feed"
        groups={[
          {
            id: "today",
            label: "Сегодня, 27 декабря",
            items: [
              {
                id: "n1",
                timestamp: "14:05",
                tone: "accent",
                content: <div>Новость 1</div>,
              },
              {
                id: "n2",
                timestamp: "11:30",
                tone: "neutral",
                content: <div>Новость 2</div>,
              },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByText("Сегодня, 27 декабря")).toBeInTheDocument();
    expect(screen.getByText("14:05")).toBeInTheDocument();
    expect(screen.getByText("Новость 1")).toBeInTheDocument();
    expect(container.querySelector("[data-orbit-timeline-group='today']")).not.toBeNull();
    expect(container.querySelector("[data-orbit-timeline-item='n1']")).not.toBeNull();
  });
});

describe("MediaLightbox", () => {
  it("handles empty items and out-of-bounds index safely", () => {
    render(<MediaLightbox open={true} onOpenChange={() => {}} items={[]} index={5} />);
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("0 / 0");
    expect(screen.getByText(/Медиафайл недоступен/)).toBeInTheDocument();
  });

  it("navigates gallery with buttons and keyboard, zooms, and blocks unsafe URLs", () => {
    const onIndexChange = vi.fn();
    render(
      <MediaLightbox
        open={true}
        onOpenChange={() => {}}
        onIndexChange={onIndexChange}
        items={[
          { kind: "image", src: "https://example.com/1.png", caption: "First" },
          { kind: "image", src: "javascript:alert(1)", caption: "Bad" },
        ]}
      />,
    );
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("1 / 2");
    fireEvent.click(screen.getByLabelText("Увеличить масштаб"));
    expect(screen.getByText("150%")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText(/Медиафайл недоступен или имеет небезопасный URL/)).toBeInTheDocument();
  });
});

describe("SafeMarkdown", () => {
  it("renders headings, tables, lists, blockquotes, and code blocks", () => {
    const md = [
      "# Заголовок",
      "> Цитата",
      "- Элемент 1",
      "| A | B |",
      "| --- | --- |",
      "| 1 | 2 |",
      "```ts",
      "const x = 1;",
      "```",
    ].join("\n");
    const { container } = render(<SafeMarkdown content={md} />);
    expect(container.querySelector("h1")?.textContent).toBe("Заголовок");
    expect(container.querySelector("blockquote")?.textContent).toBe("Цитата");
    expect(container.querySelector("li")?.textContent).toBe("Элемент 1");
    expect(container.querySelector("table")).not.toBeNull();
    expect(container.querySelector("pre code")?.textContent).toBe("const x = 1;");
  });

  it("blocks XSS payloads, dangerous protocols, and uncontrolled external images", () => {
    const malicious = [
      "<script>alert(1)</script>",
      "<img src=x onerror=alert(1)>",
      "[xss1](javascript:alert(1))",
      "[xss2](java\tscript:alert(1))",
      "[xss3](data:text/html,<script>alert(1)</script>)",
      "![tracker](https://evil.example/pixel.png)",
      "[safe](https://example.com/docs)",
    ].join("\n");

    const { container } = render(<SafeMarkdown content={malicious} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    const links = Array.from(container.querySelectorAll("a"));
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("https://example.com/docs");
    expect(links[0]?.getAttribute("rel")).toBe("noopener noreferrer nofollow");

    expect(sanitizeMarkdownUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeMarkdownUrl("//evil.com/phish")).toBeNull();
    expect(sanitizeMarkdownUrl("https://example.com")).toBe("https://example.com/");
  });
});

describe("DebugLayoutOverlay", () => {
  it("is disabled by default and cleans up on unmount", () => {
    const { container: c1 } = render(<DebugLayoutOverlay />);
    expect(c1.firstChild).toBeNull();

    const { unmount } = render(<DebugLayoutOverlay enabled />);
    expect(screen.getByLabelText("DebugLayoutOverlay")).toBeInTheDocument();
    unmount();
    expect(screen.queryByLabelText("DebugLayoutOverlay")).toBeNull();
  });
});
