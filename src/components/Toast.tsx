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
  info: "orb:text-[var(--info)]",
  success: "orb:text-[var(--success)]",
  warning: "orb:text-[var(--warning)]",
  danger: "orb:text-[var(--danger)]",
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
        className="orb:fixed orb:z-[var(--z-toast)] orb:right-3 orb:md:right-6 orb:bottom-[calc(84px+env(safe-area-inset-bottom,0px))] orb:md:bottom-6 orb:flex orb:flex-col orb:gap-2.5 orb:w-[min(380px,calc(100vw-24px))] orb:pointer-events-none"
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
              className="orb-popover orb:pointer-events-auto orb:rounded-[16px] orb:p-3.5 orb:flex orb:items-start orb:gap-3"
            >
              <Icon
                className={cn("orb:w-[22px] orb:h-[22px] orb:shrink-0 orb:mt-0.5", TONE_COLORS[item.tone])}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <div className="orb:flex-1 orb:min-w-0">
                <p className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)]">
                  {item.title}
                </p>
                {item.description && (
                  <p className="orb:mt-0.5 orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">
                    {item.description}
                  </p>
                )}
                {item.action && (
                  <div className="orb:mt-2">
                    <Button
                      variant="secondary"
                      className="orb:min-h-[32px] orb:px-3 orb:text-[12px]"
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
                className="orb:w-7 orb:h-7 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:cursor-pointer orb:shrink-0"
              >
                <X className="orb:w-4 orb:h-4" aria-hidden="true" />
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
