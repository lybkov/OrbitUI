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

export const DEFAULT_SERVICE_MENU_API_URL = "https://deploy.lybkov.ru/api/v1/public/services/menu";

export interface ServiceSwitcherProps {
  items?: readonly PublicServiceMenuItem[];
  isLoading?: boolean;
  isError?: boolean;
  onRefresh?: () => void;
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
  items,
  isLoading: externalLoading = false,
  isError: externalError = false,
  onRefresh,
  apiUrl,
  currentServiceUrl,
  refreshIntervalMs = 300_000,
}: ServiceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();
  const useNetwork = items === undefined && Boolean(apiUrl);

  const currentOrigin = useMemo(
    () =>
      normalizeServiceOrigin(
        currentServiceUrl ?? (typeof window !== "undefined" ? window.location.href : undefined),
      ),
    [currentServiceUrl],
  );

  const cachedInitial = useMemo(
    () => (useNetwork && apiUrl ? loadCachedMenu(apiUrl) : null),
    [useNetwork, apiUrl],
  );

  const {
    data: queryData,
    isLoading: queryLoading,
    isError: queryError,
    isStale,
    refetch,
  } = useQuery<PublicServiceMenuItem[]>({
    queryKey: ["public-service-menu", apiUrl ?? "none"],
    enabled: useNetwork,
    initialData: cachedInitial ?? undefined,
    initialDataUpdatedAt: 0,
    staleTime: Math.min(refreshIntervalMs, 60_000),
    refetchInterval: useNetwork ? refreshIntervalMs : false,
    refetchOnWindowFocus: useNetwork,
    retry: false,
    queryFn: async ({ signal }) => {
      if (!apiUrl) {
        return [];
      }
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

  const data = items !== undefined ? items : useNetwork ? queryData : [];
  const isLoading = items !== undefined ? externalLoading : useNetwork ? queryLoading : false;
  const isError = items !== undefined ? externalError : useNetwork ? queryError : false;

  useEffect(() => {
    if (!useNetwork) {
      return;
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && isStale) {
        void refetch();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [useNetwork, isStale, refetch]);

  function handleRefresh() {
    if (onRefresh) {
      onRefresh();
    } else if (useNetwork) {
      void refetch();
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && useNetwork && (isStale || queryData === undefined)) {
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
        className="orb:w-[44px] orb:h-[44px] orb:md:w-8 orb:md:h-8 orb:rounded-[10px] orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:active:scale-[0.98] orb:transition-[background-color,color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:motion-reduce:transition-none orb:motion-reduce:active:scale-100 orb:inline-flex orb:items-center orb:justify-center orb:cursor-pointer orb:shrink-0"
      >
        <Grip className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  );

  const body = (
    <div className="orb:space-y-3">
      {!isMobile && (
        <div className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)]">Сервисы</div>
      )}
      {isLoading && (!data || data.length === 0) ? (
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
      ) : isError && (!data || data.length === 0) ? (
        <div className="orb:py-3 orb:text-center orb:space-y-2.5">
          <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">
            Не удалось загрузить сервисы
          </p>
          <Button variant="secondary" className="orb:min-w-[44px]" onClick={handleRefresh}>
            Повторить
          </Button>
        </div>
      ) : !data || data.length === 0 ? (
        <p className="orb:py-4 orb:text-center orb:text-[13px] orb:leading-[18px] orb:text-[var(--muted)]">
          Нет добавленных сервисов
        </p>
      ) : (
        <div className="orb:grid orb:grid-cols-3 orb:gap-3 orb:max-h-[320px] orb:overflow-y-auto orb-scrollbar">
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
                className="orb:min-w-0 orb:rounded-[14px] orb:p-1.5 orb:flex orb:flex-col orb:items-center orb:justify-start orb:gap-1 orb:text-center orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-[background-color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:active:scale-[0.98] orb:motion-reduce:transition-none orb:motion-reduce:active:scale-100 orb:cursor-pointer orb:focus-visible:outline-none orb:focus-visible:ring-2 orb:focus-visible:ring-[var(--accent)]"
              >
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
                <span className="orb:h-8 orb:w-full orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--text)] orb:break-words orb:line-clamp-2">
                  {item.name}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "orb:w-1 orb:h-1 orb:rounded-full orb:shrink-0",
                    isCurrent ? "orb:bg-[var(--accent)]" : "orb:bg-transparent",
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
      className="orb:w-[min(320px,calc(100vw-24px))] orb:!rounded-[20px] orb:p-4"
    >
      {body}
    </Popover>
  );
}
