import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastInput {
  id?: string;
  tone?: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
  persistent?: boolean;
}

interface ToastItem extends ToastInput {
  id: string;
  tone: ToastTone;
}

interface ToastContextValue {
  pushToast: (toast: ToastInput) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  pushToast: () => {},
  dismissToast: () => {},
});

const TONE_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
};

const TONE_COLORS: Record<ToastTone, string> = {
  info: "text-[var(--info)]",
  success: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  danger: "text-[var(--danger)]",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id: string) => {
      const existing = timersRef.current.get(id);
      if (existing) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const pushToast = useCallback(
    (input: ToastInput) => {
      const id = input.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const tone = input.tone ?? "info";
      setToasts((prev) => {
        const deduped = prev.filter(
          (t) => t.id !== id && !(t.title === input.title && t.description === input.description),
        );
        return [...deduped.slice(-2), { ...input, id, tone }];
      });
      if (!input.persistent && !input.action && tone !== "danger") {
        scheduleDismiss(id);
      }
    },
    [scheduleDismiss],
  );

  return (
    <ToastContext.Provider value={{ pushToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed z-[var(--z-toast)] right-3 md:right-6 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] md:bottom-6 flex flex-col gap-2.5 w-[min(380px,calc(100vw-24px))] pointer-events-none"
      >
        {toasts.map((item) => {
          const Icon = TONE_ICONS[item.tone];
          return (
            <div
              key={item.id}
              role={item.tone === "danger" ? "alert" : "status"}
              onMouseEnter={() => {
                const timer = timersRef.current.get(item.id);
                if (timer) window.clearTimeout(timer);
              }}
              onMouseLeave={() => {
                if (!item.persistent && !item.action && item.tone !== "danger") {
                  scheduleDismiss(item.id);
                }
              }}
              className="orb-popover pointer-events-auto rounded-[16px] p-3.5 flex items-start gap-3"
            >
              <Icon
                className={cn("w-[22px] h-[22px] shrink-0 mt-0.5", TONE_COLORS[item.tone])}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[14px] leading-[20px] font-semibold text-[var(--text)]">
                  {item.title}
                </p>
                {item.description && (
                  <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--secondary)]">
                    {item.description}
                  </p>
                )}
                {item.action && (
                  <div className="mt-2">
                    <Button
                      variant="secondary"
                      className="min-h-[32px] px-3 text-[12px]"
                      onClick={() => {
                        item.action?.onClick();
                        dismissToast(item.id);
                      }}
                    >
                      {item.action.label}
                    </Button>
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-label="Закрыть уведомление"
                onClick={() => dismissToast(item.id)}
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--muted)] hover:bg-[var(--input)] hover:text-[var(--text)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
