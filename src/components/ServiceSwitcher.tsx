import { useQuery } from "@tanstack/react-query";
import { Grip, Server } from "lucide-react";
import { createElement, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { BottomSheet, useIsMobileViewport } from "./Modal";
import { Popover } from "./Popover";
import {
  clearCachedMenu,
  loadCachedMenu,
  normalizeServiceOrigin,
  parseMenuResponse,
  parseSafeSvg,
  PublicServiceMenuItem,
  SafeSvgNode,
  saveCachedMenu,
} from "./serviceMenuUtils";
import { SkeletonBlock } from "./States";
import { Tooltip } from "./Tooltip";

export const DEFAULT_SERVICE_MENU_API_URL = "https://my.lybkov.ru/api/v1/public/services/menu";

export interface ServiceSwitcherProps {
  apiUrl?: string;
  currentServiceUrl?: string;
  refreshIntervalMs?: number;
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
  apiUrl = DEFAULT_SERVICE_MENU_API_URL,
  currentServiceUrl,
  refreshIntervalMs = 300_000,
}: ServiceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();

  const currentOrigin = useMemo(
    () =>
      normalizeServiceOrigin(
        currentServiceUrl ?? (typeof window !== "undefined" ? window.location.href : undefined),
      ),
    [currentServiceUrl],
  );

  const cachedInitial = useMemo(() => loadCachedMenu(apiUrl), [apiUrl]);

  const { data, isLoading, isError, isStale, refetch } = useQuery<PublicServiceMenuItem[]>({
    queryKey: ["public-service-menu", apiUrl],
    initialData: cachedInitial ?? undefined,
    initialDataUpdatedAt: 0,
    staleTime: Math.min(refreshIntervalMs, 60_000),
    refetchInterval: refreshIntervalMs,
    refetchOnWindowFocus: true,
    retry: false,
    queryFn: async ({ signal }) => {
      const response = await fetch(apiUrl, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json: unknown = await response.json();
      const parsed = parseMenuResponse(json);
      if (parsed === null) {
        throw new Error("Invalid service menu payload");
      }
      if (parsed.length === 0) {
        clearCachedMenu(apiUrl);
        return [];
      }
      saveCachedMenu(apiUrl, parsed);
      return parsed;
    },
  });

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && isStale) {
        void refetch();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [isStale, refetch]);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && (isStale || data === undefined)) {
      void refetch();
    }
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

  const triggerButton = (
    <Tooltip content="Сервисы">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Сервисы"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => isMobile && handleOpenChange(!open)}
        className="w-[44px] h-[44px] md:w-8 md:h-8 rounded-[10px] text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] active:scale-[0.98] transition-[background-color,color,transform] duration-[120ms] ease-[var(--ease)] motion-reduce:transition-none motion-reduce:active:scale-100 inline-flex items-center justify-center cursor-pointer shrink-0"
      >
        <Grip className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  );

  const body = (
    <div className="space-y-3">
      {!isMobile && (
        <div className="text-[14px] leading-[20px] font-semibold text-[var(--text)]">Сервисы</div>
      )}
      {isLoading && !data ? (
        <div className="grid grid-cols-3 gap-3" aria-label="Загрузка меню сервисов">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[14px] p-1.5 flex flex-col items-center gap-1"
            >
              <SkeletonBlock className="w-[44px] h-[44px] rounded-[12px]" />
              <span className="h-8 flex items-start justify-center w-full">
                <SkeletonBlock className="w-12 h-3 rounded mt-0.5" />
              </span>
              <span className="w-1 h-1" aria-hidden="true" />
            </div>
          ))}
        </div>
      ) : isError && !data ? (
        <div className="py-3 text-center space-y-2.5">
          <p className="text-[13px] leading-[18px] text-[var(--secondary)]">
            Не удалось загрузить сервисы
          </p>
          <Button variant="secondary" className="min-w-[44px]" onClick={() => void refetch()}>
            Повторить
          </Button>
        </div>
      ) : !data || data.length === 0 ? (
        <p className="py-4 text-center text-[13px] leading-[18px] text-[var(--muted)]">
          Нет добавленных сервисов
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3 max-h-[320px] overflow-y-auto">
          {data.map((item) => {
            const itemOrigin = normalizeServiceOrigin(item.url);
            const isCurrent = Boolean(currentOrigin && itemOrigin && itemOrigin === currentOrigin);
            return (
              <button
                key={`${item.name}:${item.url}`}
                type="button"
                title={item.name}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => handleSelectItem(item)}
                className="min-w-0 rounded-[14px] p-1.5 flex flex-col items-center justify-start gap-1 text-center text-[var(--text)] hover:bg-[var(--input)] transition-[background-color,transform] duration-[120ms] ease-[var(--ease)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span
                  className={cn(
                    "w-[44px] h-[44px] rounded-[12px] inline-grid place-items-center shrink-0 transition-colors duration-[120ms] ease-[var(--ease)] motion-reduce:transition-none",
                    isCurrent
                      ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                      : "bg-[var(--input)] text-[var(--secondary)]",
                  )}
                >
                  <SafeSvgIcon svg={item.icon_svg} className="w-[22px] h-[22px]" />
                </span>
                <span className="h-8 w-full text-[12px] leading-[16px] font-medium text-[var(--text)] break-words line-clamp-2">
                  {item.name}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-1 h-1 rounded-full shrink-0",
                    isCurrent ? "bg-[var(--accent)]" : "bg-transparent",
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
        {triggerButton}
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
      trigger={triggerButton}
      align="start"
      className="w-[min(320px,calc(100vw-24px))] !rounded-[20px] p-4"
    >
      {body}
    </Popover>
  );
}
