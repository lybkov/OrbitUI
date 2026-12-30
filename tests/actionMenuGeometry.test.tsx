import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionMenu } from "../src/components/ActionMenu";

describe("ActionMenu geometry and wrapping", () => {
  it("constrains scroll height by available height, avoids label truncation, and renders arrow", () => {
    render(
      <ActionMenu
        trigger={<button type="button">Menu Trigger</button>}
        header={{ title: "Auth", subtitle: "LXC 101 · main" }}
        actions={[
          { id: "open", label: "Открыть проект" },
          { id: "check", label: "Проверить связь с инфраструктурой" },
        ]}
        dangerActions={[{ id: "delete", label: "Удалить конфигурацию" }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Menu Trigger" }));

    const popover = document.querySelector(".orb-popover");
    expect(popover).not.toBeNull();
    expect(popover?.className).toContain("orb:min-w-[min(260px,calc(100vw-24px))]");
    expect(popover?.className).toContain("orb:max-w-[min(360px,calc(100vw-24px))]");

    const scrollArea = popover?.querySelector(".orb-scrollbar") as HTMLElement | null;
    expect(scrollArea).not.toBeNull();
    expect(scrollArea?.style.maxHeight).toContain("--radix-popover-content-available-height");

    const longItem = screen.getByRole("button", { name: "Проверить связь с инфраструктурой" });
    expect(longItem.className).toContain("orb:min-h-[34px]");
    const labelSpan = longItem.querySelector("span");
    expect(labelSpan?.className).not.toContain("orb:truncate");
    expect(labelSpan?.className).toContain("orb:break-words");

    expect(popover?.querySelector(".orb-popover-arrow")).not.toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.querySelector(".orb-popover")).toBeNull();
  });
});
