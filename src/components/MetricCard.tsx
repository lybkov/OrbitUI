import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { isValidElement, MouseEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useOptionalOrbitNavigate } from "../lib/navigation";
import { BentoCell } from "./Bento";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconTile, IconTileTone } from "./IconTile";
import { InlineLoader } from "./FluidLoader";
import { ProgressBar } from "./ProgressCell";
import { Sparkline, SparklineTone } from "./Sparkline";
import { ErrorState, SkeletonBlock } from "./States";

export type MetricTrend = "up" | "down" | "neutral";
export type MetricCardVariant = "default" | "metric-progress";
export type MetricCardLayout = "vertical" | "horizontal";

export interface MetricCardAction {
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}

export interface MetricSecondaryItem {
  label: string;
  value: string | number;
}

export interface MetricCardProps {
  variant?: MetricCardVariant;
  layout?: MetricCardLayout;
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  delta?: string;
  trend?: MetricTrend;
  icon?: LucideIcon | ReactNode;
  tone?: IconTileTone;
  span?: number;
  secondaryMetrics?: MetricSecondaryItem[];
  chartData?: readonly (number | null)[];
  chartTone?: SparklineTone;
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
  layout = "vertical",
  title,
  value,
  unit,
  subtitle,
  delta,
  trend = "neutral",
  icon,
  tone = "accent",
  span,
  secondaryMetrics,
  chartData,
  chartTone = "accent",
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
      className="orb:hover:text-[var(--accent-ink)] orb:transition-colors orb:no-underline orb:text-inherit"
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

  const card =
    layout === "horizontal" ? (
      <Card
        onClick={onClick}
        className={cn(
          "orb:h-full orb:w-full orb:flex orb:items-center orb:justify-between orb:gap-4 orb:min-w-0",
          onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40 orb:transition-colors",
          className,
        )}
      >
        <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0 orb:flex-1">
          {renderMetricIcon(icon, tone)}
          <div className="orb:min-w-0 orb:flex-1">
            <p className="orb:m-0 orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--heading)] orb:break-words">
              {titleNode}
            </p>
            {subtitle ? (
              <p className="orb:m-0 orb:mt-0.5 orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:break-words">
                {subtitle}
              </p>
            ) : secondaryMetrics && secondaryMetrics.length > 0 ? (
              <div className="orb:mt-0.5 orb:flex orb:flex-wrap orb:items-center orb:gap-x-3 orb:gap-y-0.5">
                {secondaryMetrics.map((m) => (
                  <span key={m.label} className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] tabular-nums">
                    {m.value} {m.label.toLowerCase()}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="orb:shrink-0 orb:text-right">
          {loading ? (
            <InlineLoader size={16} />
          ) : error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : empty ? (
            <span className="orb:text-[13px] orb:text-[var(--muted)]">{emptyText}</span>
          ) : (
            <div className="orb:flex orb:items-baseline orb:justify-end orb:gap-1.5">
              <span className="orb:text-[24px] orb:leading-[28px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)] tabular-nums">
                {value}
              </span>
              {unit && (
                <span className="orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)]">
                  {unit}
                </span>
              )}
            </div>
          )}
          {delta && (
            <span className={cn("orb:inline-flex orb:items-center orb:gap-1 orb:text-[11px] orb:font-medium tabular-nums", trendColor)}>
              {delta}
            </span>
          )}
        </div>
      </Card>
    ) : (
    <Card
      onClick={onClick}
      className={cn(
        "orb:h-full orb:w-full orb:flex orb:flex-col orb:justify-between orb:gap-3",
        onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40 orb:transition-colors",
        className,
      )}
    >
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3 orb:min-w-0">
        <div className="orb:min-w-0 orb:flex-1">
          <p className="orb:m-0 orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)] orb:truncate">
            {titleNode}
          </p>
          {loading ? (
            <div className="orb:mt-2 orb:flex orb:items-center orb:min-h-[32px]">
              <InlineLoader size={16} />
            </div>
          ) : error ? (
            <div className="orb:mt-2">
              <ErrorState message={error} onRetry={onRetry} />
            </div>
          ) : empty ? (
            <p className="orb:mt-2 orb:mb-0 orb:text-[13px] orb:leading-[18px] orb:text-[var(--muted)]">{emptyText}</p>
          ) : (
            <div className="orb:mt-1.5 orb:flex orb:items-baseline orb:gap-1.5 orb:flex-wrap">
              <span className="orb:text-[28px] orb:leading-[32px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)] tabular-nums">
                {value}
              </span>
              {unit && (
                <span className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--secondary)]">
                  {unit}
                </span>
              )}
            </div>
          )}
        </div>
        {renderMetricIcon(icon, tone)}
      </div>

      {!loading && !error && !empty && chartData && chartData.length > 0 && (
        <div className="orb:w-full orb:pt-1">
          <Sparkline data={chartData} tone={chartTone} variant="area" fill responsive height={40} />
        </div>
      )}

      {!loading && !error && !empty && secondaryMetrics && secondaryMetrics.length > 0 && (
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-x-4 orb:gap-y-1 orb:pt-1 orb:border-t orb:border-[var(--divider)]">
          {secondaryMetrics.map((m) => (
            <div key={m.label} className="orb:flex orb:items-baseline orb:gap-1.5 orb:text-[12px] orb:leading-[16px]">
              <span className="orb:text-[var(--muted)]">{m.label}:</span>
              <span className="orb:font-semibold orb:text-[var(--text)] tabular-nums">{m.value}</span>
            </div>
          ))}
        </div>
      )}

      {(delta || subtitle || footer) && (
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:pt-1 orb:text-[12px] orb:leading-[16px] orb:mt-auto">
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
