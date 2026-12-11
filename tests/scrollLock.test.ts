import { afterEach, describe, expect, it, vi } from "vitest";
import {
  acquireScrollLock,
  getScrollLockCount,
  releaseScrollLock,
} from "../src";

afterEach(() => {
  while (getScrollLockCount() > 0) {
    releaseScrollLock();
  }
  document.documentElement.style.overflow = "";
  document.documentElement.style.paddingRight = "";
  document.documentElement.removeAttribute("data-orbit-scroll-locked");
});

describe("Unified ScrollLock Manager", () => {
  it("locks scroll on first acquire, handles nested locks without double lock, and unlocks on last release", () => {
    const scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    expect(getScrollLockCount()).toBe(0);
    const release1 = acquireScrollLock();
    expect(getScrollLockCount()).toBe(1);
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.documentElement.getAttribute("data-orbit-scroll-locked")).toBe("true");

    const release2 = acquireScrollLock();
    expect(getScrollLockCount()).toBe(2);

    // Releasing nested lock keeps scroll locked
    release2();
    expect(getScrollLockCount()).toBe(1);
    expect(document.documentElement.style.overflow).toBe("hidden");

    // Releasing same lock twice is idempotent
    release2();
    expect(getScrollLockCount()).toBe(1);

    // Releasing final lock restores scroll
    release1();
    expect(getScrollLockCount()).toBe(0);
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.documentElement.hasAttribute("data-orbit-scroll-locked")).toBe(false);
    scrollToSpy.mockRestore();
  });
});
