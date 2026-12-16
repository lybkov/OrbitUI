import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type HeadingVariant = "page" | "section" | "card" | "metric";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4;
  variant?: HeadingVariant;
  tabular?: boolean;
  children: ReactNode;
}

const HEADING_CLASSES: Record<HeadingVariant, string> = {
  page: "orb:text-[28px] orb:leading-[34px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)]",
  section: "orb:text-[20px] orb:leading-[26px] orb:font-semibold orb:tracking-[-0.01em] orb:text-[var(--heading)]",
  card: "orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)]",
  metric: "orb:text-[28px] orb:leading-[32px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)] tabular-nums",
};

const DEFAULT_VARIANT_BY_LEVEL: Record<1 | 2 | 3 | 4, HeadingVariant> = {
  1: "page",
  2: "section",
  3: "card",
  4: "card",
};

export function Heading({
  level = 2,
  variant,
  tabular = false,
  className,
  children,
  ...props
}: HeadingProps) {
  const Tag = level === 1 ? "h1" : level === 3 ? "h3" : level === 4 ? "h4" : "h2";
  const resolved = variant ?? DEFAULT_VARIANT_BY_LEVEL[level];
  return (
    <Tag
      className={cn(
        "orb:m-0 orb:min-w-0 orb:break-words",
        HEADING_CLASSES[resolved],
        tabular && "tabular-nums",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export type TextTone = "default" | "secondary" | "muted" | "accent" | "success" | "warning" | "danger";

const TEXT_TONE_CLASSES: Record<TextTone, string> = {
  default: "orb:text-[var(--text)]",
  secondary: "orb:text-[var(--secondary)]",
  muted: "orb:text-[var(--muted)]",
  accent: "orb:text-[var(--accent-ink)]",
  success: "orb:text-[var(--success)]",
  warning: "orb:text-[var(--warning)]",
  danger: "orb:text-[var(--danger)]",
};

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div";
  size?: "body" | "caption" | "metric";
  weight?: "normal" | "medium" | "semibold";
  tone?: TextTone;
  tabular?: boolean;
  children: ReactNode;
}

export function Text({
  as: Tag = "p",
  size = "body",
  weight = "normal",
  tone = "default",
  tabular = false,
  className,
  children,
  ...props
}: TextProps) {
  const sizeClass =
    size === "caption"
      ? "orb:text-[12px] orb:leading-[16px]"
      : size === "metric"
        ? "orb:text-[28px] orb:leading-[32px] orb:font-semibold orb:tracking-[-0.02em] tabular-nums"
        : "orb:text-[14px] orb:leading-[20px]";
  const weightClass =
    weight === "semibold" ? "orb:font-semibold" : weight === "medium" ? "orb:font-medium" : "orb:font-normal";
  return (
    <Tag
      className={cn(
        "orb:m-0 orb:min-w-0 orb:break-words",
        sizeClass,
        size !== "metric" && weightClass,
        TEXT_TONE_CLASSES[tone],
        tabular && "tabular-nums",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export interface CaptionProps extends HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div";
  tone?: TextTone;
  tabular?: boolean;
  children: ReactNode;
}

export function Caption({
  as = "p",
  tone = "muted",
  tabular = false,
  className,
  children,
  ...props
}: CaptionProps) {
  return (
    <Text as={as} size="caption" tone={tone} tabular={tabular} className={className} {...props}>
      {children}
    </Text>
  );
}

export interface MonoProps extends HTMLAttributes<HTMLElement> {
  as?: "code" | "span" | "pre";
  tone?: TextTone;
  tabular?: boolean;
  children: ReactNode;
}

export function Mono({
  as: Tag = "code",
  tone = "default",
  tabular = true,
  className,
  children,
  ...props
}: MonoProps) {
  return (
    <Tag
      className={cn(
        "orb:font-[family-name:var(--font-mono)] orb:text-[13px] orb:leading-[18px] orb:font-normal orb:break-words",
        TEXT_TONE_CLASSES[tone],
        tabular && "tabular-nums",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
