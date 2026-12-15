import { ExternalLink, LucideIcon, Server } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Card } from "./Card";
import { IconTile } from "./IconTile";
import { ProgressBar, ProgressTone } from "./ProgressCell";
import { ServiceState, ServiceStatus } from "./ServiceStatus";

export interface ResourceMetric {
  id: string;
  label: string;
  percent: number | null;
  detail?: string;
  tone?: ProgressTone;
}

export interface ResourceCardProps {
  name: string;
  subtitle?: string;
  href?: string;
  icon?: LucideIcon;
  state?: ServiceState;
  stateLabel?: string;
  metrics?: ResourceMetric[];
  tags?: ReactNode;
  actions?: ReactNode;
  description?: ReactNode;
  status?: ReactNode;
  metadata?: ReactNode;
  operation?: ReactNode;
  versions?: ReactNode;
  warnings?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  presentation?: "card" | "list";
  className?: string;
}

export function ResourceCard({
  name,
  subtitle,
  href,
  icon = Server,
  state = "healthy",
  stateLabel,
  metrics,
  tags,
  actions,
  className, description, status, metadata, operation, versions, warnings, footer, children, presentation = "card",
}: ResourceCardProps) {
  const tone = state === "error" ? "danger" : state === "degraded" ? "warning" : "accent";

  return (
    <Card className={cn("orb:flex orb:flex-col orb:gap-3 orb:min-w-0", presentation === "card" && "orb:h-full", presentation === "list" && "orb:md:grid orb:md:grid-cols-2 orb:md:items-center", className)}>
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0">
          <IconTile icon={icon} size="md" tone={tone} />
          <div className="orb:min-w-0">
            <div className="orb:flex orb:items-center orb:gap-1.5 orb:min-w-0">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:hover:text-[var(--accent-ink)] orb:truncate orb:inline-flex orb:items-center orb:gap-1"
                >
                  <span className="orb:truncate">{name}</span>
                  <ExternalLink className="orb:w-3.5 orb:h-3.5 orb:shrink-0 orb:opacity-70" aria-hidden="true" />
                </a>
              ) : (
                <h3 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
                  {name}
                </h3>
              )}
            </div>
            {subtitle && (
              <p className="orb:text-[12px] orb:leading-[17px] orb:text-[var(--muted)] orb:truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="orb:flex orb:items-center orb:gap-2 orb:shrink-0">
          {status ?? <ServiceStatus state={state} serviceName={stateLabel} />}
          {actions}
        </div>
      </div>

      {description && <div className="orb:text-xs orb:text-[var(--secondary)] orb:break-words">{description}</div>}
      {metadata && <div className="orb:flex orb:flex-wrap orb:gap-2 orb:text-xs">{metadata}</div>}
      {operation}
      {versions}
      {warnings}
      {children}
      {footer && (
        <div className={cn(presentation === "card" && "orb:mt-auto orb:pt-1")}>
          {footer}
        </div>
      )}
      {metrics && metrics.length > 0 && (
        <div className="orb:space-y-2.5">
          {metrics.map((m) => (
            <div key={m.id} className="orb:space-y-1">
              <div className="orb:flex orb:items-center orb:justify-between orb:text-[12px] orb:leading-[16px]">
                <span className="orb:text-[var(--secondary)] orb:font-medium">{m.label}</span>
                <span className="orb:text-[var(--muted)] tabular-nums">
                  {m.detail ?? (m.percent !== null ? `${Math.round(m.percent)}%` : "—")}
                </span>
              </div>
              <ProgressBar
                percent={m.percent}
                tone={
                  m.tone ??
                  (m.percent !== null && m.percent >= 85
                    ? "danger"
                    : m.percent !== null && m.percent >= 70
                      ? "warning"
                      : "accent")
                }
              />
            </div>
          ))}
        </div>
      )}

      {tags && <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-1.5 orb:pt-1">{tags}</div>}
    </Card>
  );
}
