import { createContext, ReactNode, useContext, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Alert } from "./Alert";
import { AdaptiveDialog, useIsMobileViewport } from "./Modal";
import { ConfirmDialog } from "./ConfirmDialog";
import { cn } from "../lib/cn";

export interface WizardStepDefinition {
  id: string; title: string; content: ReactNode; hidden?: boolean; validate?: () => boolean | string | Promise<boolean | string>;
  /** Scenario-selection step: no primary button, no progress indicator, not counted in "n/m". Advance with useWizardNavigation().next(). */
  choice?: boolean;
}
export interface WizardNavigation { next: () => void; back: () => void; }
const WizardNavigationContext = createContext<WizardNavigation | null>(null);
/** Navigation for step content, e.g. a ChoiceList that opens the selected scenario immediately. Call after updating state that unhides the next steps. */
export function useWizardNavigation(): WizardNavigation {
  const value = useContext(WizardNavigationContext);
  if (!value) throw new Error("useWizardNavigation must be used inside Wizard");
  return value;
}
export function WizardStep({ title, children, active = true }: { title: string; children: ReactNode; active?: boolean }) {
  return <section hidden={!active} aria-label={title} className="orb:space-y-4">{children}</section>;
}
export function OptionCard({ title, description, icon, selected, disabled, onSelect }: {
  title: string; description?: string; icon?: ReactNode; selected?: boolean; disabled?: boolean; onSelect: () => void;
}) {
  return <button type="button" aria-pressed={selected} disabled={disabled} onClick={onSelect}
    className={cn("orb-card orb:w-full orb:text-left orb:flex orb:items-start orb:gap-3 orb:cursor-pointer orb:disabled:opacity-50 orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]", selected && "orb:border-[var(--accent-ink)]")}>
    {icon}<span className="orb:min-w-0"><span className="orb:block orb:font-semibold">{title}</span>{description && <span className="orb:block orb:text-sm orb:text-[var(--secondary)]">{description}</span>}</span>
  </button>;
}
export function Wizard({ open, onOpenChange, title, steps, onComplete, dirty = false, labels }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; steps: readonly WizardStepDefinition[];
  onComplete: () => void | Promise<void>; dirty?: boolean;
  labels?: Partial<{ back: string; next: string; complete: string; cancel: string; discard: string; unsaved: string; invalid: string }>;
}) {
  const text = { back: "Назад", next: "Далее", complete: "Подтвердить", cancel: "Отмена", discard: "Отменить изменения", unsaved: "Введённые данные будут потеряны", invalid: "Проверьте данные шага", ...labels };
  const isMobile = useIsMobileViewport();
  const visible = steps.filter(step => !step.hidden);
  const [index, setIndex] = useState(0), [pending, setPending] = useState(false), [error, setError] = useState(""), [discard, setDiscard] = useState(false);
  const running = useRef(false);
  useEffect(() => { if (!open) { setIndex(0); setError(""); setDiscard(false); } }, [open]);
  const current = Math.min(index, Math.max(0, visible.length - 1));
  const step = visible[current];
  const close = () => { if (!running.current) { if (dirty) setDiscard(true); else onOpenChange(false); } };
  const back = () => { setIndex(Math.max(0, current - 1)); setError(""); };
  // The next step may be unhidden by state set in the same event; the clamp above applies it on the next render.
  const goNext = () => { setIndex(current + 1); setError(""); };
  const advance = async () => {
    if (running.current || !visible.length) return;
    running.current = true; setPending(true); setError("");
    try {
      const result = await step?.validate?.();
      if (result === false || typeof result === "string") { setError(typeof result === "string" ? result : text.invalid); return; }
      if (current < visible.length - 1) setIndex(current + 1);
      else { await onComplete(); onOpenChange(false); }
    } catch (e) { setError(e instanceof Error ? e.message : text.invalid); }
    finally { running.current = false; setPending(false); }
  };
  const counted = visible.filter(item => !item.choice);
  const position = step && !step.choice ? counted.indexOf(step) + 1 : 0;
  const description = step && !step.choice && counted.length > 1 ? `${position}/${counted.length} · ${step.title}` : step?.choice ? step.title : step && counted.length > 1 ? undefined : step?.title;
  const cancelButton = <Button variant="secondary" disabled={pending} onClick={close}>{text.cancel}</Button>;
  const backButton = current > 0 && <Button variant="secondary" disabled={pending} onClick={back}>{text.back}</Button>;
  const primary = step && !step.choice && <Button loading={pending} disabled={pending || !visible.length} onClick={() => void advance()}>{current === visible.length - 1 ? text.complete : text.next}</Button>;
  // Mobile: close is already in the sheet header, so Cancel appears only where there is nothing else to do.
  const footer = isMobile ? <>{(step?.choice || current === 0) && cancelButton}{backButton}{primary}</> : <>{cancelButton}{backButton}{primary}</>;
  return <WizardNavigationContext.Provider value={{ next: goNext, back }}><AdaptiveDialog open={open} onOpenChange={next => { if (!next) close(); }} title={title}
    description={description} preventClose={pending} footerLayout="row" footer={footer}>
    {error && <Alert tone="danger" title={text.invalid}>{error}</Alert>}
    {visible.map((item, i) => <WizardStep key={item.id} title={item.title} active={i === current}>{item.content}</WizardStep>)}
  </AdaptiveDialog><ConfirmDialog open={discard} onOpenChange={setDiscard} nested title={text.discard} description={text.unsaved}
    confirmLabel={text.discard} cancelLabel={text.back} onConfirm={() => { setDiscard(false); onOpenChange(false); }} /></WizardNavigationContext.Provider>;
}
