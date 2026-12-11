import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../lib/cn";

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: "pill" | "underline";
}

export function TabsList({ className, variant = "pill", ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex items-center max-w-full overflow-x-auto",
        variant === "pill"
          ? "p-1 rounded-[14px] bg-[var(--input)] border border-[var(--border)] gap-1"
          : "border-b border-[var(--divider)] gap-4",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  variant?: "pill" | "underline";
  badge?: ReactNode;
}

export function TabsTrigger({
  className,
  variant = "pill",
  badge,
  children,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
        variant === "pill"
          ? "min-h-[34px] px-3 py-1.5 rounded-[10px] text-[13px] text-[var(--secondary)] hover:text-[var(--text)] data-[state=active]:bg-[var(--raised)] data-[state=active]:text-[var(--text)] data-[state=active]:shadow-xs"
          : "pb-2.5 -mb-px border-b-2 border-transparent text-[14px] text-[var(--secondary)] hover:text-[var(--text)] data-[state=active]:border-[var(--accent-ink)] data-[state=active]:text-[var(--accent-ink)]",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {badge}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn("mt-4 focus-visible:outline-none", className)}
      {...props}
    />
  );
}
