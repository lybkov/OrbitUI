import { beforeEach, vi } from "vitest";

export function installOverlayGeometry() {
  beforeEach(() => {
    Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 1024 });
    Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: 768 });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return this === document.documentElement || this === document.body ? new DOMRect(0, 0, 1024, 768) : new DOMRect(100, 100, 160, 40);
    });
  });
}
