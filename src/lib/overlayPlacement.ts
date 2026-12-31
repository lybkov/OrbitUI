import { type RefObject, useLayoutEffect, useRef, useState } from "react";

export type OverlaySide = "top" | "right" | "bottom" | "left";

export interface OverlayPlacement {
  mode: "auto" | "fixed";
  allowedSides?: readonly OverlaySide[];
  viewportPadding?: number;
  collisionBoundary?: Element;
  constrainSize?: boolean;
}

const sides: readonly OverlaySide[] = ["top", "right", "bottom", "left"];

export function chooseOverlaySide(
  preferred: OverlaySide,
  options: OverlayPlacement,
  space: Record<OverlaySide, number>,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
): OverlaySide {
  const allowed = options.allowedSides?.length ? options.allowedSides : sides;
  const candidates = allowed.includes(preferred)
    ? [preferred, ...allowed.filter((side) => side !== preferred)]
    : allowed;
  const availableArea = (side: OverlaySide) => {
    const vertical = side === "top" || side === "bottom";
    const availableWidth = vertical ? viewportWidth : space[side];
    const availableHeight = vertical ? space[side] : viewportHeight;
    return Math.min(width, availableWidth) * Math.min(height, availableHeight);
  };
  const first = candidates[0] ?? preferred;
  // Preserve the preferred side while it can show at least one usable row.
  const minimumSpace = Math.min(first === "top" || first === "bottom" ? height : width, 64);
  if (options.mode === "fixed" && space[first] >= minimumSpace) return first;
  return candidates.reduce((best, side) => availableArea(side) > availableArea(best) ? side : best);
}

export function useOverlayPlacement(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  preferred: OverlaySide,
  options: OverlayPlacement | undefined,
  offset: number,
  arrowHeight: number,
) {
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<{ side: OverlaySide; width: number; height: number }>();
  const padding = options?.viewportPadding ?? 12;
  const mode = options?.mode;
  const boundary = options?.collisionBoundary;
  const allowedSides = options?.allowedSides?.join(",") || "";

  useLayoutEffect(() => {
    if (!open || !mode) {
      setGeometry(undefined);
      return;
    }
    let frame = 0;
    const viewport = window.visualViewport;
    const measure = () => {
      const trigger = anchor.current;
      const content = panel.current;
      const scrollArea = body.current;
      if (!trigger || !content || !scrollArea) return;
      const rect = trigger.getBoundingClientRect();
      const bounds = {
        left: (viewport?.offsetLeft ?? 0) + padding,
        top: (viewport?.offsetTop ?? 0) + padding,
        right: (viewport?.offsetLeft ?? 0) + (viewport?.width ?? document.documentElement.clientWidth) - padding,
        bottom: (viewport?.offsetTop ?? 0) + (viewport?.height ?? document.documentElement.clientHeight) - padding,
      };
      if (boundary) {
        const boundaryRect = boundary.getBoundingClientRect();
        bounds.left = Math.max(bounds.left, boundaryRect.left + padding);
        bounds.top = Math.max(bounds.top, boundaryRect.top + padding);
        bounds.right = Math.min(bounds.right, boundaryRect.right - padding);
        bounds.bottom = Math.min(bounds.bottom, boundaryRect.bottom - padding);
      }
      const distance = offset + arrowHeight;
      const space = {
        top: Math.max(0, rect.top - bounds.top - distance),
        right: Math.max(0, bounds.right - rect.right - distance),
        bottom: Math.max(0, bounds.bottom - rect.bottom - distance),
        left: Math.max(0, rect.left - bounds.left - distance),
      };
      const viewportWidth = Math.max(1, bounds.right - bounds.left);
      const viewportHeight = Math.max(1, bounds.bottom - bounds.top);
      const width = Math.min(viewportWidth, Math.max(content.offsetWidth, scrollArea.scrollWidth));
      const height = scrollArea.scrollHeight + content.offsetHeight - scrollArea.offsetHeight;
      const side = chooseOverlaySide(preferred, {
        mode,
        allowedSides: allowedSides ? allowedSides.split(",") as OverlaySide[] : undefined,
      }, space, width, height, viewportWidth, viewportHeight);
      const vertical = side === "top" || side === "bottom";
      const next = {
        side,
        width: Math.floor(vertical ? viewportWidth : space[side]),
        height: Math.floor(vertical ? space[side] : viewportHeight),
      };
      setGeometry((current) => current?.side === next.side && current.width === next.width && current.height === next.height ? current : next);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    const mutation = new MutationObserver(schedule);
    const observe = () => {
      if (anchor.current) resize.observe(anchor.current);
      if (boundary) resize.observe(boundary);
      if (panel.current) resize.observe(panel.current);
      if (body.current) mutation.observe(body.current, { childList: true, subtree: true, characterData: true });
      measure();
    };
    const initialFrame = requestAnimationFrame(observe);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    return () => {
      cancelAnimationFrame(initialFrame);
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
    };
  }, [open, anchor, preferred, mode, allowedSides, padding, offset, arrowHeight, boundary]);

  return {
    panel,
    body,
    side: mode ? geometry?.side ?? preferred : preferred,
    padding,
    maxWidth: mode && options?.constrainSize !== false ? geometry?.width : undefined,
    maxHeight: mode && options?.constrainSize !== false ? geometry?.height : undefined,
    measuring: Boolean(mode && open && !geometry),
  };
}
