import { ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Alert } from "./Alert";
import { Modal } from "./Modal";
import { ConfirmDialog } from "./ConfirmDialog";
import { cn } from "../lib/cn";

export interface WizardStepDefinition { id: string; title: string; content: ReactNode; hidden?: boolean; validate?: () => boolean | string | Promise<boolean | string> }
export function WizardStep({ title, children, active = true }: { title: string; children: ReactNode; active?: boolean }) {
  return <section hidden={!active} aria-label={title} className="orb:space-y-4">{children}</section>;
}
export function OptionCard({ title, description, icon, selected, disabled, onSelect }: {
  title: string; description?: string; icon?: ReactNode; selected?: boolean; disabled?: boolean; onSelect: () => void;
}) {
  return <button type="button" aria-pressed={selected} disabled={disabled} onClick={onSelect}
    className={cn("orb-card orb:w-full orb:text-left orb:flex orb:items-start orb:gap-3 orb:cursor-pointer orb:disabled:opacity-50 orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent)]", selected && "orb:border-[var(--accent)]")}>
    {icon}<span className="orb:min-w-0"><span className="orb:block orb:font-semibold">{title}</span>{description && <span className="orb:block orb:text-sm orb:text-[var(--secondary)]">{description}</span>}</span>
  </button>;
}
export function Wizard({ open, onOpenChange, title, steps, onComplete, dirty = false, labels }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; steps: readonly WizardStepDefinition[];
  onComplete: () => void | Promise<void>; dirty?: boolean;
  labels?: Partial<{ back: string; next: string; complete: string; cancel: string; discard: string; unsaved: string; invalid: string }>;
}) {
  const text = { back: "Назад", next: "Далее", complete: "Подтвердить", cancel: "Отмена", discard: "Отменить изменения", unsaved: "Введённые данные будут потеряны", invalid: "Проверьте данные шага", ...labels };
  const visible = steps.filter(step => !step.hidden);
  const [index, setIndex] = useState(0), [pending, setPending] = useState(false), [error, setError] = useState(""), [discard, setDiscard] = useState(false);
  const running = useRef(false);
  useEffect(() => { if (!open) { setIndex(0); setError(""); setDiscard(false); } }, [open]);
  const current = Math.min(index, Math.max(0, visible.length - 1));
  const close = () => { if (!running.current) { if (dirty) setDiscard(true); else onOpenChange(false); } };
  const advance = async () => {
    if (running.current || !visible.length) return;
    running.current = true; setPending(true); setError("");
    try {
      const result = await visible[current]?.validate?.();
      if (result === false || typeof result === "string") { setError(typeof result === "string" ? result : text.invalid); return; }
      if (current < visible.length - 1) setIndex(current + 1);
      else { await onComplete(); onOpenChange(false); }
    } catch (e) { setError(e instanceof Error ? e.message : text.invalid); }
    finally { running.current = false; setPending(false); }
  };
  return <><Modal open={open} onOpenChange={next => { if (!next) close(); }} title={title}
    description={visible[current] ? `${current + 1}/${visible.length} · ${visible[current].title}` : undefined} preventClose={pending}
    footer={<><Button variant="secondary" disabled={pending} onClick={close}>{text.cancel}</Button>
      {current > 0 && <Button variant="secondary" disabled={pending} onClick={() => { setIndex(current - 1); setError(""); }}>{text.back}</Button>}
      <Button loading={pending} disabled={pending || !visible.length} onClick={() => void advance()}>{current === visible.length - 1 ? text.complete : text.next}</Button></>}>
    {error && <Alert tone="danger" title={text.invalid}>{error}</Alert>}
    {visible.map((step, i) => <WizardStep key={step.id} title={step.title} active={i === current}>{step.content}</WizardStep>)}
  </Modal><ConfirmDialog open={discard} onOpenChange={setDiscard} title={text.discard} description={text.unsaved}
    confirmLabel={text.discard} cancelLabel={text.back} onConfirm={() => { setDiscard(false); onOpenChange(false); }} /></>;
}
