// src/components/fintech/ui.tsx
import { ReactNode, useEffect, useState } from "react";
import { X, Loader2, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonIntentClass, buttonVariants } from "@/components/ui/button";
import { stageMeta, label } from "@/lib/fintech-api";

export const inputCls =
  "crm-control w-full h-[var(--crm-control-height)] rounded-[var(--crm-control-radius)] border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition";
export const btnPrimary =
  cn(buttonVariants(), buttonIntentClass("primary"));
export const btnGhost =
  cn(buttonVariants({ variant: "outline" }), buttonIntentClass("outline"));

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

const TONES: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-600",
  green: "bg-emerald-500/10 text-emerald-600",
  purple: "bg-violet-500/10 text-violet-600",
  orange: "bg-orange-500/10 text-orange-600",
  red: "bg-red-500/10 text-red-600",
  amber: "bg-amber-500/10 text-amber-600",
};

export function StatCard({
  icon, label: l, value, hint, tone = "blue",
}: { icon: ReactNode; label: string; value: ReactNode; hint?: string; tone?: keyof typeof TONES }) {
  return (
    <div className="rounded-xl border bg-card p-4 flex items-center gap-3 shadow-sm">
      <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center shrink-0", TONES[tone])}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{l}</p>
        <p className="text-xl font-bold leading-tight truncate">{value}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function Pill({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tone)}>{children}</span>;
}

export function StageBadge({ stage }: { stage: string }) {
  const m = stageMeta(stage);
  return <Pill tone={m.tone}>{m.label}</Pill>;
}

const STATUS_TONE: Record<string, string> = {
  pending: TONES.amber, verified: TONES.green, rejected: TONES.red,
  received: TONES.green, partial: TONES.blue, disputed: TONES.red,
};
export function StatusBadge({ status }: { status: string }) {
  return <Pill tone={STATUS_TONE[status] ?? TONES.blue}>{label(status)}</Pill>;
}

export function Modal({
  open, onClose, title, children, footer, width = "max-w-lg", formLayout = false,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; width?: string; formLayout?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className={formLayout ? "crm-form-overlay" : "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"} onMouseDown={onClose}>
      <div className={formLayout ? "crm-form-dialog" : cn("w-full bg-card rounded-2xl shadow-2xl border flex flex-col max-h-[90vh]", width)} data-form-size={formLayout ? (width === "max-w-lg" ? "compact" : "standard") : undefined} onMouseDown={(e) => e.stopPropagation()}>
        <div className={formLayout ? "crm-form-header flex items-center justify-between" : "flex items-center justify-between px-5 py-4 border-b"}>
          <h3 className={formLayout ? "crm-form-title font-semibold" : "font-semibold"}>{title}</h3>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        <div className={formLayout ? "crm-form-body space-y-4" : "p-5 overflow-y-auto space-y-4"}>{children}</div>
        {footer && <div className={formLayout ? "crm-form-footer" : "px-5 py-3 border-t flex justify-end gap-2"}>{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label: l, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block space-y-1", className)}>
      <span className="crm-label text-sm font-medium">{l.split(/( \*)/).map((part, index) => part === " *" ? <span key={index} className="text-destructive" aria-hidden="true"> *</span> : part)}</span>
      {children}
    </label>
  );
}

export function Loading() {
  return <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>;
}
export function Empty({ text = "Nothing here yet" }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-muted-foreground gap-2">
      <Inbox className="h-8 w-8 opacity-50" /><p className="text-sm">{text}</p>
    </div>
  );
}
export function ErrorBox({ message }: { message: string }) {
  return <div className="rounded-lg border border-red-500/30 bg-red-500/5 text-red-600 text-sm px-3 py-2">{message}</div>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border bg-card shadow-sm", className)}>{children}</div>;
}

export function Tabs<T extends string>({
  tabs, value, onChange,
}: { tabs: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex border-b overflow-x-auto shrink-0">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            "px-3 py-2 text-sm -mb-px border-b-2 transition-colors",
            value === t.key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >{t.label}</button>
      ))}
    </div>
  );
}

export const th = "text-left text-xs font-medium text-muted-foreground px-3 py-2.5 whitespace-nowrap";
export const td = "px-3 py-3 text-sm whitespace-nowrap";

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "warn"; children: ReactNode }) {
  const t = {
    info: "border-blue-500/30 bg-blue-500/5 text-blue-700",
    success: "border-emerald-500/30 bg-emerald-500/5 text-emerald-700",
    warn: "border-amber-500/30 bg-amber-500/5 text-amber-700",
  }[tone];
  return <div className={cn("rounded-lg border text-sm px-3 py-2", t)}>{children}</div>;
}

/** Small "type a reason" dialog (reject doc, dispute, resolve …). onSubmit may throw → message shown inline. */
export function PromptModal({
  open, title, label: l, hint, minLength = 1, submitLabel = "Submit", onClose, onSubmit,
}: {
  open: boolean; title: string; label: string; hint?: string; minLength?: number; submitLabel?: string;
  onClose: () => void; onSubmit: (text: string) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (open) { setText(""); setErr(""); } }, [open]);
  if (!open) return null;
  async function go() {
    if (text.trim().length < minLength) return setErr(`Please enter at least ${minLength} characters`);
    setBusy(true); setErr("");
    try { await onSubmit(text.trim()); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Modal formLayout open onClose={onClose} title={title}
      footer={<>
        <button className={btnGhost} onClick={onClose}>Cancel</button>
        <button className={btnPrimary} onClick={go} disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
      </>}>
      {err && <ErrorBox message={err} />}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <Field label={l}><textarea className={inputCls + " h-24 py-2"} value={text} onChange={(e) => setText(e.target.value)} autoFocus /></Field>
    </Modal>
  );
}
