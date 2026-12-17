import { CSSProperties, forwardRef, HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: ScrollAreaOrientation;
  maxHeight?: number | string;
  maxWidth?: number | string;
  scrollbarGutter?: boolean;
  children: ReactNode;
}

const ORIENTATION_CLASSES: Record<ScrollAreaOrientation, string> = {
  vertical: "orb:overflow-y-auto orb:overflow-x-hidden",
  horizontal: "orb:overflow-x-auto orb:overflow-y-hidden",
  both: "orb:overflow-auto",
};

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {
    orientation = "vertical",
    maxHeight,
    maxWidth,
    scrollbarGutter,
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const reserveGutter = scrollbarGutter ?? orientation !== "horizontal";
  const mergedStyle: CSSProperties = {
    ...(maxHeight !== undefined ? { maxHeight } : {}),
    ...(maxWidth !== undefined ? { maxWidth } : {}),
    ...(reserveGutter ? { scrollbarGutter: "stable" } : {}),
    ...style,
  };

  return (
    <div
      ref={ref}
      style={mergedStyle}
      className={cn(
        "orb-scrollbar orb:min-w-0 orb:min-h-0",
        ORIENTATION_CLASSES[orientation],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
