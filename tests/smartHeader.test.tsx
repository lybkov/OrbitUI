import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../src/components/Tooltip";
import { ContextRail } from "../src/components/ContextRail";
import { SegmentedControl } from "../src/components/SegmentedControl";
import { SmartHeader } from "../src/components/SmartHeader";

describe("SmartHeader & ContextRail icon-only collapse", () => {
  it("renders liquid glass SmartHeader with title, subtitle, primaryAction, segmented badge, filters and no divider", () => {
    const html = renderToStaticMarkup(
      <SmartHeader
        title="Новостная лента"
        subtitle="Понедельник, 28 декабря"
        primaryAction={<button type="button">Сводка дня</button>}
        segmented={
          <SegmentedControl
            size="compact"
            value="unread"
            onChange={() => {}}
            options={[
              { id: "unread", label: "Непрочитанные", badge: <span>8 656</span> },
              { id: "all", label: "Все новости" },
            ]}
          />
        }
        filters={<div>Все каналы</div>}
        secondaryActions={<button type="button">Клавиши</button>}
      />,
    );
    expect(html).toContain('data-orbit-smart-header="true"');
    expect(html).toContain('data-surface="glass"');
    expect(html).toContain("Новостная лента");
    expect(html).toContain("Понедельник, 28 декабря");
    expect(html).toContain("Сводка дня");
    expect(html).toContain("Непрочитанные");
    expect(html).toContain("8 656");
    expect(html).toContain("Все каналы");
    expect(html).not.toContain("border-b");
  });

  it("renders frameless ContextRail collapse button as compact icon-only with aria-label", () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <ContextRail surface="frameless" collapsible collapsed={false} title="Обзор ленты">
          <div>Содержимое</div>
        </ContextRail>
      </TooltipProvider>,
    );
    expect(html).toContain('aria-label="Свернуть панель"');
    expect(html).not.toContain(">Свернуть<");
  });
});
