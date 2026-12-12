import { type LucideIcon, MoreHorizontal } from "lucide-react";
import { ActionMenu, type ActionMenuItem } from "./ActionMenu";
import { Button } from "./Button";
import { Tooltip } from "./Tooltip";
import { IconTile } from "./IconTile";
import { Badge } from "./Badge";
import { Alert } from "./Alert";
import { SkeletonBlock } from "./States";
import { ProgressBar, type ProgressTone } from "./ProgressCell";
import { Sparkline } from "./Sparkline";
import { formatBytes, formatPercent, formatUptime } from "../lib/metrics";
export type InfrastructureState =
  "running" | "stopped" | "unavailable" | "loading" | "error";
export interface ResourceUsage {
  usedBytes: number | null;
  totalBytes?: number | null;
}
export interface InfrastructureAction {
  id: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  disabled?: boolean;
  loading?: boolean;
}
export interface InfrastructureCardProps {
  title: string;
  icon: LucideIcon;
  description?: string;
  state: InfrastructureState;
  uptimeSeconds?: number | null;
  cpu?: {
    value: number | null;
    unit: "ratio" | "percent";
    history?: readonly (number | null)[];
  };
  memory?: ResourceUsage;
  storage?: ResourceUsage;
  thresholds?: { warning: number; critical: number };
  dataState?: "partial" | "stale";
  error?: string;
  warnings?: readonly string[];
  statuses?: readonly { id: string; label: string }[];
  metrics?: readonly { id: string; label: string; value: string }[];
  actions?: readonly InfrastructureAction[];
  menuActions?: readonly InfrastructureAction[];
}
const names: Record<InfrastructureState, string> = {
  running: "Работает",
  stopped: "Остановлен",
  unavailable: "Недоступен",
  loading: "Загрузка",
  error: "Ошибка",
};
export function InfrastructureCard({
  title,
  icon,
  description,
  state,
  uptimeSeconds,
  cpu,
  memory,
  storage,
  thresholds = { warning: 80, critical: 95 },
  dataState,
  error,
  warnings = [],
  statuses = [],
  metrics = [],
  actions = [],
  menuActions = [],
}: InfrastructureCardProps) {
  const tone = (percent: number): ProgressTone =>
    percent >= thresholds.critical
      ? "danger"
      : percent >= thresholds.warning
        ? "warning"
        : "accent";
  const active = state === "running";
  const number = (v: unknown): v is number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0;
  const cpuPercent =
    cpu && number(cpu.value)
      ? cpu.value * (cpu.unit === "ratio" ? 100 : 1)
      : null;
  const history =
    cpu?.history &&
    cpu.history.filter((v) => v !== null && Number.isFinite(v)).length >= 2
      ? cpu.history
      : undefined;
  const menu: ActionMenuItem[] = [...actions, ...menuActions]
    .filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)
    .map((a) => ({ ...a, icon: a.icon }));
  const usage = (label: string, value: ResourceUsage | undefined) =>
    value && number(value.usedBytes) ? (
      <div className="orb:space-y-2 orb:min-w-0">
        <div className="orb:text-[12px] orb:text-[var(--muted)]">{label}</div>
        <div
          className="orb:tabular-nums orb:text-[14px] orb:font-medium orb:truncate"
          title={
            formatBytes(value.usedBytes) +
            (number(value.totalBytes)
              ? " / " + formatBytes(value.totalBytes)
              : "")
          }
        >
          {formatBytes(value.usedBytes)}
          {number(value.totalBytes)
            ? " / " + formatBytes(value.totalBytes)
            : ""}
        </div>
        {number(value.totalBytes) && value.totalBytes > 0 && (
          <ProgressBar
            label={label}
            percent={(value.usedBytes / value.totalBytes) * 100}
            tone={tone((value.usedBytes / value.totalBytes) * 100)}
          />
        )}
      </div>
    ) : null;
  return (
    <article
      aria-label={title}
      className="orb-card orb:flex orb:flex-col orb:gap-4 orb:w-full orb:h-[560px] orb:sm:h-[440px] orb:min-w-0"
    >
      <header className="orb:flex orb:items-start orb:gap-3 orb:min-w-0">
        <IconTile icon={icon} size="lg" />
        <div className="orb:flex-1 orb:min-w-0">
          <h2
            className="orb:text-[20px] orb:leading-[26px] orb:font-semibold orb:truncate"
            title={title}
          >
            {title}
          </h2>
          {description && (
            <p className="orb:text-[12px] orb:text-[var(--muted)] orb:break-words">
              {description}
            </p>
          )}
        </div>
        {menu.length > 0 && (
          <ActionMenu
            ariaLabel={"Действия: " + title}
            trigger={
              <Button
                variant="ghost"
                aria-label={"Действия: " + title}
                title="Действия"
              >
                <MoreHorizontal aria-hidden="true" />
              </Button>
            }
            actions={menu}
          />
        )}
      </header>
      <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
        <Badge
          tone={
            state === "running"
              ? "success"
              : state === "error"
                ? "danger"
                : "neutral"
          }
        >
          {names[state]}
        </Badge>
        {active && number(uptimeSeconds) && (
          <span className="orb:text-[12px] orb:text-[var(--muted)] orb:tabular-nums">
            {formatUptime(uptimeSeconds)}
          </span>
        )}
        {dataState && (
          <Badge tone="warning">
            {dataState === "partial" ? "Частичные данные" : "Устаревшие данные"}
          </Badge>
        )}
      </div>
      {state === "loading" ? (
        <div aria-busy="true" aria-label="Загрузка показателей" className="orb:space-y-4"><SkeletonBlock className="orb:h-12 orb:w-1/2" /><SkeletonBlock className="orb:h-16 orb:w-full" /></div>
      ) : (
        <>
          {error && (
            <Alert tone="danger" title="Ошибка ресурса">
              {error}
            </Alert>
          )}
          {active && cpuPercent !== null && (
            <div className="orb:flex orb:items-end orb:justify-between orb:gap-3 orb:min-w-0">
              <div>
                <div className="orb:text-[12px] orb:text-[var(--muted)]">
                  Процессор
                </div>
                <div className="orb:text-[32px] orb:leading-[40px] orb:font-semibold orb:tabular-nums orb:min-w-[5ch]">
                  {formatPercent(cpuPercent, "percent")}
                </div>
              </div>
              {history && (
                <div className="orb:flex-1 orb:min-w-0 orb:max-w-[180px]">
                  <Sparkline
                    data={history}
                    domain={[0, cpu?.unit === "ratio" ? 1 : 100]}
                    variant="bar"
                    height={44}
                    responsive
                    tone={tone(cpuPercent) as "accent" | "warning" | "danger"}
                    ariaLabel="История загрузки CPU"
                  />
                </div>
              )}
            </div>
          )}
          {active &&
            (number(memory?.usedBytes) || number(storage?.usedBytes)) && (
              <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-4">
                {usage("Оперативная память", memory)}
                {usage("Хранилище", storage)}
              </div>
            )}
          {metrics.length > 0 && (
            <dl className="orb:grid orb:grid-cols-2 orb:gap-3">
              {metrics.map((m) => (
                <div key={m.id} className="orb:min-w-0">
                  <dt className="orb:text-[12px] orb:text-[var(--muted)]">
                    {m.label}
                  </dt>
                  <dd className="orb:tabular-nums orb:truncate orb:text-[14px]">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
      {(warnings.length > 0 || statuses.length > 0 || actions.length > 0) && (
        <div className="orb:mt-auto orb:space-y-3 orb:min-w-0">
          {warnings.length > 0 && (
            <div
              role="status"
              className="orb:text-[12px] orb:text-[var(--warning)] orb:max-h-[48px] orb:overflow-y-auto"
            >
              {warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          )}
          {statuses.length > 0 && (
            <div className="orb:flex orb:flex-wrap orb:gap-2">
              {statuses.map((s) => (
                <Badge key={s.id}>{s.label}</Badge>
              ))}
            </div>
          )}
          {actions.length > 0 && (
            <div className="orb:flex orb:flex-wrap orb:gap-2">
              {actions.map((a) => (
                <Tooltip key={a.id} content={a.label}>
                  <Button
                    variant="quick"
                    disabled={a.disabled || state === "loading"}
                    loading={a.loading}
                    onClick={a.onSelect}
                    title={a.label}
                    aria-label={a.label}
                  >
                    {a.icon ? <a.icon aria-hidden="true" /> : a.label}
                  </Button>
                </Tooltip>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
