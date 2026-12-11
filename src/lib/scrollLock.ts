import { useLayoutEffect } from "react";

let lockCount = 0;
let savedScrollY = 0;
let prevOverflow = "";
let prevPaddingRight = "";

export function getScrollLockCount(): number {
  return lockCount;
}

export function acquireScrollLock(): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  if (lockCount === 0) {
    const root = document.documentElement;
    savedScrollY = window.scrollY;
    prevOverflow = root.style.overflow;
    prevPaddingRight = root.style.paddingRight;

    const beforeClientWidth = root.clientWidth;
    root.style.overflow = "hidden";
    root.setAttribute("data-orbit-scroll-locked", "true");
    const afterClientWidth = root.clientWidth;

    const delta = afterClientWidth - beforeClientWidth;
    if (delta > 0) {
      const computedPad = Number.parseFloat(getComputedStyle(root).paddingRight) || 0;
      root.style.paddingRight = `${computedPad + delta}px`;
    }
  }

  lockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    releaseScrollLock();
  };
}

export function releaseScrollLock(): void {
  if (lockCount <= 0) return;
  lockCount -= 1;

  if (lockCount === 0 && typeof document !== "undefined" && typeof window !== "undefined") {
    const root = document.documentElement;
    root.style.overflow = prevOverflow;
    root.style.paddingRight = prevPaddingRight;
    root.removeAttribute("data-orbit-scroll-locked");

    if (window.scrollY !== savedScrollY) {
      window.scrollTo(0, savedScrollY);
    }
  }
}

export function useScrollLock(active: boolean): void {
  useLayoutEffect(() => {
    if (!active) return;
    return acquireScrollLock();
  }, [active]);
}
