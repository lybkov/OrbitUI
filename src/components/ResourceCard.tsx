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
  className,
}: ResourceCardProps) {
  const tone = state === "error" ? "danger" : state === "degraded" ? "warning" : "accent";

  return (
    <Card className={cn("flex flex-col justify-between gap-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconTile icon={icon} size="md" tone={tone} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] hover:text-[var(--accent-ink)] truncate inline-flex items-center gap-1"
                >
                  <span className="truncate">{name}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                </a>
              ) : (
                <h3 className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] truncate">
                  {name}
                </h3>
              )}
            </div>
            {subtitle && (
              <p className="text-[12px] leading-[17px] text-[var(--muted)] truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ServiceStatus state={state} serviceName={stateLabel} />
          {actions}
        </div>
      </div>

      {metrics && metrics.length > 0 && (
        <div className="space-y-2.5">
          {metrics.map((m) => (
            <div key={m.id} className="space-y-1">
              <div className="flex items-center justify-between text-[12px] leading-[16px]">
                <span className="text-[var(--secondary)] font-medium">{m.label}</span>
                <span className="text-[var(--muted)] tabular-nums">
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

      {tags && <div className="flex flex-wrap items-center gap-1.5 pt-1">{tags}</div>}
    </Card>
  );
}
