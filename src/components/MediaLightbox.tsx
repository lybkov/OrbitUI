import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Download, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useScrollLock } from "../lib/scrollLock";
import { Spinner } from "./Spinner";

export type MediaLightboxKind = "image" | "video";

export interface MediaLightboxItem {
  id?: string;
  kind: MediaLightboxKind;
  src: string;
  alt?: string;
  posterSrc?: string;
  caption?: string;
  downloadUrl?: string;
  downloadFilename?: string;
  mimeType?: string;
}

export interface MediaLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly MediaLightboxItem[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  allowDownload?: boolean;
  allowZoom?: boolean;
  className?: string;
}

export function isSafeMediaUrl(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("blob:")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function MediaLightbox({
  open,
  onOpenChange,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  allowDownload = true,
  allowZoom = true,
  className,
}: MediaLightboxProps) {
  useScrollLock(open);

  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const currentIndex = index !== undefined ? index : internalIndex;
  const safeIndex = items.length > 0 ? Math.max(0, Math.min(currentIndex, items.length - 1)) : 0;
  const currentItem = items[safeIndex];

  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retryKey, setRetryKey] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const stopVideo = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      try {
        v.pause();
        v.currentTime = 0;
      } catch {
        // ignore media element errors during teardown
      }
    }
  }, []);

  const setActiveIndex = useCallback(
    (next: number) => {
      if (items.length === 0) return;
      stopVideo();
      const clamped = ((next % items.length) + items.length) % items.length;
      if (index === undefined) setInternalIndex(clamped);
      onIndexChange?.(clamped);
      setZoom(1);
      setStatus("loading");
    },
    [index, items.length, onIndexChange, stopVideo],
  );

  useEffect(() => {
    if (!open) {
      stopVideo();
      setZoom(1);
    } else {
      setStatus("loading");
    }
  }, [open, stopVideo]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && items.length > 1) {
        e.preventDefault();
        setActiveIndex(safeIndex - 1);
      } else if (e.key === "ArrowRight" && items.length > 1) {
        e.preventDefault();
        setActiveIndex(safeIndex + 1);
      } else if (allowZoom && currentItem?.kind === "image") {
        if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
        } else if (e.key === "-") {
          e.preventDefault();
          setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
        } else if (e.key === "0") {
          e.preventDefault();
          setZoom(1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, items.length, safeIndex, setActiveIndex, allowZoom, currentItem?.kind]);

  const safeSrc = currentItem && isSafeMediaUrl(currentItem.src) ? currentItem.src : "";
  const safeDownload =
    allowDownload && currentItem
      ? isSafeMediaUrl(currentItem.downloadUrl)
        ? currentItem.downloadUrl
        : safeSrc
      : "";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="orb:fixed orb:inset-0 orb:z-[310] orb:bg-[rgba(10,12,16,0.88)] orb:backdrop-blur-md" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "orb:fixed orb:inset-0 orb:z-[311] orb:flex orb:flex-col orb:text-[#f2f3f6] orb:outline-none",
            className,
          )}
        >
          <DialogPrimitive.Title className="orb:sr-only">
            {currentItem?.alt || currentItem?.caption || "Просмотр медиа"}
          </DialogPrimitive.Title>

          {/* Top Bar */}
          <div className="orb:flex orb:items-center orb:justify-between orb:gap-3 orb:px-4 orb:py-3 orb:border-b orb:border-white/10 orb:shrink-0">
            <span className="orb:text-[13px] orb:font-medium orb:tabular-nums" data-testid="lightbox-counter">
              {items.length > 0 ? `${safeIndex + 1} / ${items.length}` : "0 / 0"}
            </span>
            <div className="orb:flex orb:items-center orb:gap-1.5">
              {allowZoom && currentItem?.kind === "image" && safeSrc && (
                <>
                  <button
                    type="button"
                    aria-label="Уменьшить масштаб"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                    disabled={zoom <= 1}
                    className="orb:inline-flex orb:items-center orb:justify-center orb:min-w-[40px] orb:min-h-[40px] orb:rounded-[var(--r-sm)] orb:bg-white/10 hover:orb:bg-white/20 disabled:orb:opacity-40"
                  >
                    <ZoomOut className="orb:w-4 orb:h-4" />
                  </button>
                  <span className="orb:text-[12px] orb:min-w-[42px] orb:text-center orb:tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Увеличить масштаб"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                    disabled={zoom >= 3}
                    className="orb:inline-flex orb:items-center orb:justify-center orb:min-w-[40px] orb:min-h-[40px] orb:rounded-[var(--r-sm)] orb:bg-white/10 hover:orb:bg-white/20 disabled:orb:opacity-40"
                  >
                    <ZoomIn className="orb:w-4 orb:h-4" />
                  </button>
                </>
              )}
              {safeDownload && (
                <a
                  href={safeDownload}
                  download={currentItem?.downloadFilename || true}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Скачать медиа"
                  className="orb:inline-flex orb:items-center orb:justify-center orb:min-w-[40px] orb:min-h-[40px] orb:rounded-[var(--r-sm)] orb:bg-white/10 hover:orb:bg-white/20 orb:text-white"
                >
                  <Download className="orb:w-4 orb:h-4" />
                </a>
              )}
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  aria-label="Закрыть"
                  className="orb:inline-flex orb:items-center orb:justify-center orb:min-w-[40px] orb:min-h-[40px] orb:rounded-[var(--r-sm)] orb:bg-white/10 hover:orb:bg-white/20"
                >
                  <X className="orb:w-4 orb:h-4" />
                </button>
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Stage */}
          <div
            className="orb:relative orb:flex-1 orb:flex orb:items-center orb:justify-center orb:overflow-hidden orb:p-4 orb:touch-pan-y"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || zoom > 1 || items.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const dx = endX - touchStartX.current;
              if (Math.abs(dx) >= 48) {
                setActiveIndex(safeIndex + (dx < 0 ? 1 : -1));
              }
              touchStartX.current = null;
            }}
          >
            {items.length > 1 && (
              <button
                type="button"
                aria-label="Предыдущий элемент"
                onClick={() => setActiveIndex(safeIndex - 1)}
                className="orb:absolute orb:left-3 orb:z-10 orb:inline-flex orb:items-center orb:justify-center orb:w-11 orb:h-11 orb:rounded-full orb:bg-black/60 orb:border orb:border-white/20 hover:orb:bg-black/80"
              >
                <ChevronLeft className="orb:w-5 orb:h-5" />
              </button>
            )}

            {!currentItem || !safeSrc ? (
              <div className="orb:px-6 orb:py-5 orb:rounded-[var(--r-md)] orb:bg-white/10 orb:text-center orb:text-[14px]">
                Медиафайл недоступен или имеет небезопасный URL
              </div>
            ) : status === "error" ? (
              <div className="orb:flex orb:flex-col orb:items-center orb:gap-3 orb:px-6 orb:py-5 orb:rounded-[var(--r-md)] orb:bg-white/10">
                <span className="orb:text-[14px]">Не удалось загрузить медиа</span>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("loading");
                    setRetryKey((k) => k + 1);
                  }}
                  className="orb:inline-flex orb:items-center orb:gap-1.5 orb:px-3 orb:py-2 orb:rounded-[var(--r-sm)] orb:bg-white/15 hover:orb:bg-white/25 orb:text-[13px]"
                >
                  <RotateCcw className="orb:w-3.5 orb:h-3.5" />
                  Повторить
                </button>
              </div>
            ) : currentItem.kind === "video" ? (
              <video
                key={`${safeSrc}-${retryKey}`}
                ref={videoRef}
                src={safeSrc}
                poster={isSafeMediaUrl(currentItem.posterSrc) ? currentItem.posterSrc : undefined}
                controls
                playsInline
                onLoadedData={() => setStatus("ready")}
                onError={() => setStatus("error")}
                className="orb:max-w-full orb:max-h-[75dvh] orb:rounded-[var(--r-md)]"
              />
            ) : (
              <>
                {status === "loading" && (
                  <div className="orb:absolute orb:inset-0 orb:flex orb:items-center orb:justify-center orb:pointer-events-none">
                    <Spinner size="lg" />
                  </div>
                )}
                <img
                  key={`${safeSrc}-${retryKey}`}
                  src={safeSrc}
                  alt={currentItem.alt || currentItem.caption || ""}
                  onLoad={() => setStatus("ready")}
                  onError={() => setStatus("error")}
                  onDoubleClick={() => allowZoom && setZoom((z) => (z > 1 ? 1 : 2))}
                  style={{ transform: `scale(${zoom})` }}
                  className={cn(
                    "orb:max-w-full orb:max-h-[75dvh] orb:object-contain orb:rounded-[var(--r-md)] orb:transition-transform orb:duration-150",
                    status === "loading" && "orb:opacity-0",
                  )}
                />
              </>
            )}

            {items.length > 1 && (
              <button
                type="button"
                aria-label="Следующий элемент"
                onClick={() => setActiveIndex(safeIndex + 1)}
                className="orb:absolute orb:right-3 orb:z-10 orb:inline-flex orb:items-center orb:justify-center orb:w-11 orb:h-11 orb:rounded-full orb:bg-black/60 orb:border orb:border-white/20 hover:orb:bg-black/80"
              >
                <ChevronRight className="orb:w-5 orb:h-5" />
              </button>
            )}
          </div>

          {/* Caption */}
          {currentItem?.caption && (
            <div className="orb:px-4 orb:py-2.5 orb:text-center orb:text-[13px] orb:text-white/80 orb:border-t orb:border-white/10 orb:shrink-0">
              {currentItem.caption}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
