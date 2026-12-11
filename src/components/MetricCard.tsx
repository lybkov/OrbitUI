import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { isValidElement, MouseEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useOptionalOrbitNavigate } from "../lib/navigation";
import { BentoCell } from "./Bento";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconTile, IconTileTone } from "./IconTile";
import { ProgressBar } from "./ProgressCell";
import { SkeletonBlock } from "./States";
import { ErrorState } from "./States";

export type MetricTrend = "up" | "down" | "neutral";
export type MetricCardVariant = "default" | "metric-progress";

export interface MetricCardAction {
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}

export interface MetricCardProps {
  variant?: MetricCardVariant;
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  delta?: string;
  trend?: MetricTrend;
  icon?: LucideIcon | ReactNode;
  tone?: IconTileTone;
  span?: number;
  footer?: ReactNode;
  action?: MetricCardAction;
  progress?: number | null;
  progressLabel?: string;
  progressValue?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  empty?: boolean;
  emptyText?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}

function renderMetricIcon(icon: LucideIcon | ReactNode | undefined, tone: IconTileTone) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return <IconTile icon={icon as LucideIcon} size="md" tone={tone} />;
}

export function MetricCard({
  variant = "default",
  title,
  value,
  unit,
  subtitle,
  delta,
  trend = "neutral",
  icon,
  tone = "accent",
  span,
  footer,
  action,
  progress,
  progressLabel,
  progressValue,
  loading = false,
  error = null,
  onRetry,
  empty = false,
  emptyText = "Нет данных",
  href,
  onClick,
  className,
}: MetricCardProps) {
  const onNavigate = useOptionalOrbitNavigate();
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!href || !onNavigate) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href.startsWith("/") && !href.startsWith("//")) {
      e.preventDefault();
      onNavigate(href);
    }
  };
  const titleNode = href ? (
    <a
      href={href}
      onClick={handleLinkClick}
      className="orb:hover:text-[var(--accent)] orb:transition-colors orb:no-underline orb:text-inherit"
    >
      {title}
    </a>
  ) : (
    title
  );
  const trendColor =
    trend === "up"
      ? "orb:text-[var(--success)]"
      : trend === "down"
        ? "orb:text-[var(--danger)]"
        : "orb:text-[var(--muted)]";

  if (variant === "metric-progress") {
    const progressCard = (
      <Card
        onClick={onClick}
        className={cn(
          "orb:h-full orb:w-full orb:flex orb:flex-col orb:gap-4 orb:min-w-0",
          onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40 orb:transition-colors",
          className,
        )}
      >
        <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0">
          {renderMetricIcon(icon, tone)}
          <h2 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:truncate orb:min-w-0">
            {titleNode}
          </h2>
        </div>

        {loading ? (
          <div className="orb:space-y-2">
            <SkeletonBlock className="orb:h-10 orb:w-28 orb:rounded-[10px]" />
            <SkeletonBlock className="orb:h-3 orb:w-20 orb:rounded-[6px]" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : empty ? (
          <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--muted)]">{emptyText}</p>
        ) : (
          <div className="orb:space-y-1">
            <div className="orb:flex orb:items-baseline orb:gap-1.5 orb:flex-wrap">
              <span className="orb:text-[28px] orb:sm:text-[36px] orb:leading-[1.1] orb:font-semibold orb:tracking-tight orb:text-[var(--heading)] tabular-nums orb:break-words">
                {value}
              </span>
              {unit && (
                <span className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--secondary)]">
                  {unit}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:break-words">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {!loading && !error && (action || progress !== undefined) && (
          <div className="orb:mt-auto orb:pt-1">
            {action ? (
              action.href && !action.onClick ? (
                <a
                  href={action.href}
                  className="orb:w-full orb:h-10 orb:px-4 orb:rounded-[12px] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[14px] orb:font-medium orb:inline-flex orb:items-center orb:justify-center orb:no-underline orb:hover:brightness-95"
                >
                  {action.label}
                </a>
              ) : (
                <Button
                  variant="quick"
                  className="orb:w-full"
                  disabled={action.disabled}
                  onClick={action.onClick}
                >
                  {action.label}
                </Button>
              )
            ) : progress !== undefined ? (
              <div className="orb:space-y-2 orb:min-w-0">
                <ProgressBar
                  percent={progress}
                  tone={tone === "danger" ? "danger" : "accent"}
                  label={progressLabel ?? title}
                  valueText={progressValue}
                />
                {(progressLabel || progressValue) && (
                  <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-[12px] orb:leading-[16px] tabular-nums">
                    <span className="orb:text-[var(--muted)]">{progressLabel}</span>
                    <span className="orb:font-medium orb:text-[var(--text)]">{progressValue}</span>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </Card>
    );

    if (span !== undefined) {
      return <BentoCell span={span}>{progressCard}</BentoCell>;
    }
    return progressCard;
  }

  const card = (
    <Card
      onClick={onClick}
      className={cn(
        "orb:h-full orb:w-full orb:flex orb:flex-col orb:justify-between orb:gap-3",
        onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40 orb:transition-colors",
        className,
      )}
    >
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:min-w-0">
          <p className="orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)] orb:truncate">
            {titleNode}
          </p>
          <p className="orb:mt-1.5 orb:text-[28px] orb:leading-[34px] orb:font-bold orb:tracking-tight orb:text-[var(--heading)] tabular-nums">
            {value}
          </p>
        </div>
        {renderMetricIcon(icon, tone)}
      </div>

      {(delta || subtitle || footer) && (
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:pt-1 orb:text-[12px] orb:leading-[16px]">
          <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
            {delta && (
              <span className={cn("orb:inline-flex orb:items-center orb:gap-1 orb:font-medium tabular-nums orb:shrink-0", trendColor)}>
                {trend === "up" && <TrendingUp className="orb:w-3.5 orb:h-3.5" strokeWidth={2} aria-hidden="true" />}
                {trend === "down" && <TrendingDown className="orb:w-3.5 orb:h-3.5" strokeWidth={2} aria-hidden="true" />}
                {delta}
              </span>
            )}
            {subtitle && <span className="orb:text-[var(--muted)] orb:truncate">{subtitle}</span>}
          </div>
          {footer}
        </div>
      )}
    </Card>
  );

  if (span !== undefined) {
    return <BentoCell span={span}>{card}</BentoCell>;
  }

  return card;
}

export function MetricProgressCard(props: Omit<MetricCardProps, "variant">) {
  return <MetricCard variant="metric-progress" {...props} />;
}
