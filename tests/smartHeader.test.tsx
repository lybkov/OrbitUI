import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../src/components/Tooltip";
import { ContextRail } from "../src/components/ContextRail";
import { SmartHeader } from "../src/components/SmartHeader";

describe("SmartHeader & ContextRail icon-only collapse", () => {
  it("renders liquid glass SmartHeader with title, subtitle, primaryAction, segmented, filters and no divider", () => {
    const html = renderToStaticMarkup(
      <SmartHeader
        title="Новостная лента"
        subtitle="Понедельник, 28 декабря"
        primaryAction={<button type="button">Сводка дня</button>}
        segmented={<div role="tablist">Непрочитанные 8 656</div>}
        filters={<div>Все каналы</div>}
        secondaryActions={<button type="button">Клавиши</button>}
      />,
    );
    expect(html).toContain('data-orbit-smart-header="true"');
    expect(html).toContain('data-surface="glass"');
    expect(html).toContain("Новостная лента");
    expect(html).toContain("Понедельник, 28 декабря");
    expect(html).toContain("Сводка дня");
    expect(html).toContain("Непрочитанные 8 656");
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
