import { ChevronsUpDown, Grip, Server } from "lucide-react";
import { createElement, ReactNode, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useOptionalTheme } from "../theme/ThemeProvider";
import { AppIcon } from "./AppIdentity";
import { Button } from "./Button";
import { BottomSheet, useIsMobileViewport } from "./Modal";
import { Popover } from "./Popover";
import {
  normalizeServiceOrigin,
  parseSafeSvg,
  PublicServiceMenuItem,
  SafeSvgNode,
} from "./serviceMenuUtils";
import { SkeletonBlock } from "./States";
import { Tooltip } from "./Tooltip";

export interface ServiceSwitcherProps {
  items?: readonly PublicServiceMenuItem[];
  isLoading?: boolean;
  isError?: boolean;
  onRefresh?: () => void;
  /**
   * @deprecated Since 0.31.0 OrbitUI does not perform direct network requests.
   * Pass `items`, `isLoading`, `isError`, and `onRefresh` from Foundation instead.
   */
  apiUrl?: string;
  currentServiceUrl?: string;
  /**
   * @deprecated Since 0.31.0 OrbitUI does not perform direct network requests.
   */
  refreshIntervalMs?: number;
  /**
   * Optional custom trigger element (e.g. Sidebar logo button).
   */
  trigger?: ReactNode;
  /**
   * Brand mode renders the application logo/name as the switcher trigger.
   */
  appName?: string;
  appLogo?: ReactNode;
  collapsed?: boolean;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  showArrow?: boolean;
}

function renderSafeSvgNode(node: SafeSvgNode, key?: number): ReactNode {
  const props: Record<string, unknown> =
    key !== undefined ? { ...node.props, key } : { ...node.props };
  return createElement(
    node.tag,
    props,
    ...node.children.map((child, idx) => renderSafeSvgNode(child, idx)),
  );
}

function SafeSvgIcon({ svg, className }: { svg: string; className?: string }) {
  const ast = useMemo(() => parseSafeSvg(svg), [svg]);
  if (!ast) {
    return <Server className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
  return createElement(
    "svg",
    {
      ...ast.props,
      strokeWidth: "1.75",
      className,
      "aria-hidden": "true",
    },
    ...ast.children.map((child, idx) => renderSafeSvgNode(child, idx)),
  );
}

export function ServiceSwitcher({
  items,
  isLoading = false,
  isError = false,
  onRefresh,
  currentServiceUrl,
  trigger,
  appName,
  appLogo,
  collapsed = false,
  side = "bottom",
  align = "start",
  showArrow = true,
}: ServiceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();
  const theme = useOptionalTheme();
  const resolvedTheme =
    theme?.resolvedTheme ??
    (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark"
      ? "dark"
      : "light");

  const currentOrigin = useMemo(
    () =>
      normalizeServiceOrigin(
        currentServiceUrl ?? (typeof window !== "undefined" ? window.location.href : undefined),
      ),
    [currentServiceUrl],
  );

  const data = items ?? [];

  function handleRefresh() {
    onRefresh?.();
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
  }

  function handleSelectItem(item: PublicServiceMenuItem) {
    const itemOrigin = normalizeServiceOrigin(item.url);
    setOpen(false);
    if (currentOrigin && itemOrigin && itemOrigin === currentOrigin) {
      requestAnimationFrame(() => triggerRef.current?.focus());
      return;
    }
    window.location.assign(item.url);
  }

  const brandButton = appName !== undefined ? (
    collapsed ? (
      <Tooltip content={appName} side="right">
        <button
          ref={triggerRef}
          type="button"
          aria-label={`${appName} — сервисы`}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => isMobile && handleOpenChange(!open)}
          className="orb:relative orb:flex orb:items-center orb:justify-center orb:w-[52px] orb:h-[44px] orb:mx-auto orb:rounded-[14px] orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
        >
          {appLogo ?? (
            <span className="orb:w-7 orb:h-7 orb:rounded-[9px] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:inline-flex orb:items-center orb:justify-center orb:text-[13px] orb:font-bold">
              {appName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <ChevronsUpDown
            className="orb:w-3 orb:h-3 orb:text-[var(--muted)] orb:absolute orb:right-1 orb:bottom-1"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </Tooltip>
    ) : (
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${appName} — сервисы`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => isMobile && handleOpenChange(!open)}
        className="orb:w-full orb:min-h-[44px] orb:px-2.5 orb:rounded-[14px] orb:flex orb:items-center orb:gap-2.5 orb:text-left orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
      >
        {appLogo}
        <span className="orb:flex-1 orb:min-w-0 orb:text-[18px] orb:leading-[22px] orb:font-bold orb:tracking-tight orb:truncate">
          {appName}
        </span>
        <ChevronsUpDown
          className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>
    )
  ) : null;

  const defaultButton = (
    <Tooltip content="Сервисы">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Сервисы"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => isMobile && handleOpenChange(!open)}
        className="orb:w-[44px] orb:h-[44px] orb:md:w-8 orb:md:h-8 orb:rounded-[10px] orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:active:scale-[0.98] orb:transition-[background-color,color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:motion-reduce:transition-none orb:motion-reduce:active:scale-100 orb:inline-flex orb:items-center orb:justify-center orb:cursor-pointer orb:shrink-0"
      >
        <Grip className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  );

  const triggerNode = trigger ?? brandButton ?? defaultButton;

  const body = (
    <div className="orb:space-y-3">
      {!isMobile && (
        <div className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)]">Сервисы</div>
      )}
      {isLoading && data.length === 0 ? (
        <div className="orb:grid orb:grid-cols-3 orb:gap-3" aria-label="Загрузка меню сервисов">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="orb:rounded-[14px] orb:p-1.5 orb:flex orb:flex-col orb:items-center orb:gap-1"
            >
              <SkeletonBlock className="orb:w-[44px] orb:h-[44px] orb:rounded-[12px]" />
              <span className="orb:h-8 orb:flex orb:items-start orb:justify-center orb:w-full">
                <SkeletonBlock className="orb:w-12 orb:h-3 orb:rounded orb:mt-0.5" />
              </span>
              <span className="orb:w-1 orb:h-1" aria-hidden="true" />
            </div>
          ))}
        </div>
      ) : isError && data.length === 0 ? (
        <div className="orb:py-3 orb:text-center orb:space-y-2.5">
          <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">
            Не удалось загрузить сервисы
          </p>
          {onRefresh && (
            <Button variant="secondary" className="orb:min-w-[44px]" onClick={handleRefresh}>
              Повторить
            </Button>
          )}
        </div>
      ) : data.length === 0 ? (
        <p className="orb:py-4 orb:text-center orb:text-[13px] orb:leading-[18px] orb:text-[var(--muted)]">
          Нет добавленных сервисов
        </p>
      ) : (
        <div className="orb:grid orb:grid-cols-3 orb:gap-3 orb:max-h-[320px] orb:overflow-y-auto orb-scrollbar">
          {data.map((item) => {
            const itemOrigin = normalizeServiceOrigin(item.url);
            const isCurrent = Boolean(currentOrigin && itemOrigin && itemOrigin === currentOrigin);
            const iconSrc =
              resolvedTheme === "dark"
                ? (item.icon_dark_url ?? item.icon_light_url ?? null)
                : (item.icon_light_url ?? item.icon_dark_url ?? null);
            const hasIdentity = Boolean(iconSrc || item.accent_color || item.app_id);
            return (
              <button
                key={`${item.name}:${item.url}`}
                type="button"
                title={item.name}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => handleSelectItem(item)}
                className="orb:min-w-0 orb:rounded-[14px] orb:p-1.5 orb:flex orb:flex-col orb:items-center orb:justify-start orb:gap-1 orb:text-center orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-[background-color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:active:scale-[0.98] orb:motion-reduce:transition-none orb:motion-reduce:active:scale-100 orb:cursor-pointer orb:focus-visible:outline-none orb:focus-visible:ring-2 orb:focus-visible:ring-[var(--accent-ink)]"
              >
                {hasIdentity ? (
                  <AppIcon
                    appId={item.app_id ?? item.name.toLowerCase()}
                    name={item.name}
                    src={iconSrc}
                    svg={item.icon_svg}
                    icon={item.icon}
                    color={item.accent_color ?? undefined}
                    variant={item.accent_color ? "gradient" : "monochrome"}
                    size={44}
                    shape="rounded"
                    appearance={resolvedTheme}
                    decorative
                  />
                ) : (
                  <span
                    className={cn(
                      "orb:w-[44px] orb:h-[44px] orb:rounded-[12px] orb:inline-grid orb:place-items-center orb:shrink-0 orb:transition-colors orb:duration-[120ms] orb:ease-[var(--ease)] orb:motion-reduce:transition-none",
                      isCurrent
                        ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                        : "orb:bg-[var(--input)] orb:text-[var(--secondary)]",
                    )}
                  >
                    <SafeSvgIcon svg={item.icon_svg} className="orb:w-[22px] orb:h-[22px]" />
                  </span>
                )}
                <span className="orb:h-8 orb:w-full orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--text)] orb:break-words orb:line-clamp-2">
                  {item.name}
                </span>
                <span
                  aria-hidden="true"
                  style={isCurrent && item.accent_color ? { backgroundColor: item.accent_color } : undefined}
                  className={cn(
                    "orb:w-1 orb:h-1 orb:rounded-full orb:shrink-0",
                    isCurrent ? (!item.accent_color ? "orb:bg-[var(--accent-ink)]" : "") : "orb:bg-transparent",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <>
        {triggerNode}
        <BottomSheet open={open} onOpenChange={handleOpenChange} title="Сервисы">
          {body}
        </BottomSheet>
      </>
    );
  }

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
      trigger={triggerNode}
      side={side}
      align={align}
      showArrow={showArrow}
      className="orb:w-[min(320px,calc(100vw-24px))] orb:!rounded-[20px] orb:p-4"
    >
      {body}
    </Popover>
  );
}
