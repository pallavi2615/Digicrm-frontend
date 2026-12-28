import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverAnchor } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type SearchOption = { value: string; label: string; disabled?: boolean; keywords?: string; customMatchText?: string; content?: React.ReactNode; className?: string };
export const normalizeSearch = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export function matchesSearch(label: string, query: string) {
  const text = normalizeSearch(label);
  return normalizeSearch(query).split(/\s+/).every(word => text.includes(word));
}

type Props = {
  options: readonly SearchOption[]; value: string; onValueChange: (value: string) => void;
  id?: string; className?: string; placeholder?: string; disabled?: boolean; required?: boolean;
  ariaLabel?: string; ariaLabelledby?: string; ariaDescribedby?: string; ariaInvalid?: React.AriaAttributes["aria-invalid"];
  style?: React.CSSProperties; allowClear?: boolean; allowCustom?: boolean; maxResults?: number; loadOnScroll?: boolean;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  popupClassName?: string; displayLabel?: string; testId?: string;
};

/** Shared searchable single-choice control. Typing filters; it does not commit a value. */
export const SearchableSelect = React.forwardRef<HTMLInputElement, Props>(function SearchableSelect({
  options, value, onValueChange, id, className, placeholder = "Select an option", disabled, required,
  ariaLabel, ariaLabelledby, ariaDescribedby, ariaInvalid, style, allowClear = false, allowCustom = false, maxResults = 150, loadOnScroll = false, onBlur, popupClassName, displayLabel, testId,
}, ref) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(-1);
  const input = React.useRef<HTMLInputElement | null>(null);
  const anchor = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const indexed = React.useMemo(() => options.map(option => ({ option, search: normalizeSearch(`${option.label} ${option.value} ${option.keywords ?? ""}`) })), [options]);
  const matched = React.useMemo(() => {
    if (!query.trim()) return options;
    const words = normalizeSearch(query).split(/\s+/);
    return indexed.filter(row => words.every(word => row.search.includes(word))).map(row => row.option);
  }, [indexed, options, query]);
  const [limit, setLimit] = React.useState(maxResults);
  React.useEffect(() => {
    setLimit(maxResults);
    if (loadOnScroll) document.getElementById(listId)?.scrollTo(0, 0);
  }, [query, open, maxResults, loadOnScroll, listId]);
  const visible = matched.slice(0, loadOnScroll ? limit : maxResults);
  function loadMore() {
    setLimit(current => Math.min(current + maxResults, matched.length));
  }
  const choices: SearchOption[] = [...(allowClear && !required && value && !query ? [{ value: "", label: "Clear selection" }] : []), ...visible];
  if (allowCustom && query.trim() && !options.some(o => normalizeSearch(o.value) === normalizeSearch(query) || normalizeSearch(o.label) === normalizeSearch(query) || (o.customMatchText != null && normalizeSearch(o.customMatchText) === normalizeSearch(query)))) {
    choices.push({ value: query.trim(), label: `Use “${query.trim()}”` });
  }
  const selected = options.find(o => o.value === value);
  const selectedLabel = displayLabel ?? selected?.label ?? value;
  function changeOpen(next: boolean) { setOpen(next); setQuery(""); setActive(-1); }
  function choose(option: SearchOption) {
    if (option.disabled) return;
    if (option.value !== value) onValueChange(option.value);
    changeOpen(false); input.current?.focus({ preventScroll: true });
  }
  function move(direction: number) {
    let next = active < 0 && direction < 0 ? 0 : active;
    for (let i = 0; i < choices.length; i++) {
      next = (next + direction + choices.length) % choices.length;
      if (loadOnScroll && direction > 0 && visible.length < matched.length &&
          next === choices.length - 1) loadMore();
      if (!choices[next].disabled) { setActive(next); return; }
    }
  }
  React.useEffect(() => { if (open && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active, open, listId]);
  React.useEffect(() => { if (disabled) { setOpen(false); setQuery(""); setActive(-1); } }, [disabled]);
  return <Popover open={open && !disabled} onOpenChange={changeOpen}>
    <PopoverAnchor asChild>
      <div ref={anchor} data-state={open ? "open" : "closed"} data-disabled={disabled || undefined} data-placeholder={!value || undefined} style={style}
        className={cn("crm-control crm-combobox inline-flex h-[var(--crm-control-height)] min-w-0 w-full items-center justify-between gap-2 rounded-[var(--crm-control-radius)] border border-input bg-background px-3 text-sm text-left shadow-sm", className)}>
        <input ref={node => { input.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }} id={id} data-testid={testId} type="text" role="combobox" aria-label={ariaLabel || (!ariaLabelledby && !id ? placeholder : undefined)} aria-labelledby={ariaLabelledby} aria-describedby={ariaDescribedby} aria-invalid={ariaInvalid} aria-required={required} aria-expanded={open && !disabled} aria-controls={open ? listId : undefined} aria-autocomplete="list" aria-activedescendant={open && active >= 0 && choices[active] ? `${listId}-${active}` : undefined}
          disabled={disabled} autoComplete="off" className="crm-combobox-input" placeholder={open ? (selectedLabel || placeholder) : placeholder} value={open ? query : selectedLabel}
          onClick={() => { if (!open) changeOpen(true); }} onFocus={e => { if (!open) e.currentTarget.select(); }}
          onChange={e => { if (!open) changeOpen(true); setQuery(e.target.value); setActive(-1); }}
          onBlur={e => { onBlur?.(e); if (e.relatedTarget && !anchor.current?.contains(e.relatedTarget) && !document.getElementById(listId)?.contains(e.relatedTarget)) changeOpen(false); }}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); if (!open) { changeOpen(true); setActive(e.key === "ArrowDown" ? choices.findIndex(o => !o.disabled) : choices.map(o => !o.disabled).lastIndexOf(true)); } else move(e.key === "ArrowDown" ? 1 : -1); }
            else if (e.key === "Enter" && open) { e.preventDefault(); e.stopPropagation(); if (choices[active]) choose(choices[active]); else if (choices.filter(o => !o.disabled).length === 1) choose(choices.find(o => !o.disabled)!); }
            else if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); changeOpen(false); }
            else if (e.key === "Tab") changeOpen(false);
          }} />
        <button type="button" tabIndex={-1} disabled={disabled} aria-label={open ? "Close options" : "Open options"} className="crm-combobox-toggle" onMouseDown={e => e.preventDefault()} onClick={() => { changeOpen(!open); input.current?.focus({ preventScroll: true }); }}><ChevronDown className="h-4 w-4 shrink-0 opacity-50" /></button>
      </div>
    </PopoverAnchor>
    <PopoverContent align="start" className={cn("crm-search-popup w-[var(--radix-popover-trigger-width)] min-w-32 max-w-[calc(100vw-1.5rem)] p-0", popupClassName)}
      onOpenAutoFocus={event => event.preventDefault()} onCloseAutoFocus={event => event.preventDefault()}
      onInteractOutside={event => { if (anchor.current?.contains(event.target as Node)) event.preventDefault(); }}
      onEscapeKeyDown={event => { event.preventDefault(); changeOpen(false); }}>
      <div id={listId} role="listbox" aria-label="Options" className="crm-search-options"
        onScroll={event => {
          const list = event.currentTarget;
          if (loadOnScroll && visible.length < matched.length &&
              list.scrollHeight - list.scrollTop - list.clientHeight < 96) loadMore();
        }}>
        {choices.map((option, index) => <div key={`${option.value}-${index}`} id={`${listId}-${index}`} role="option" aria-selected={option.value === value} aria-disabled={option.disabled || undefined} onMouseDown={e => e.preventDefault()} onClick={() => choose(option)} className={cn("flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm", active === index && "bg-accent text-accent-foreground", option.disabled ? "cursor-not-allowed opacity-50" : "hover:bg-accent hover:text-accent-foreground", option.className)}><span>{option.content ?? option.label}</span>{option.value === value && <Check className="h-4 w-4 shrink-0"/>}</div>)}
        {!choices.length && <div className="px-2 py-3 text-sm text-muted-foreground">No matching options</div>}
        {!loadOnScroll && matched.length > maxResults && <div className="px-2 py-2 text-xs text-muted-foreground">Showing {maxResults} of {matched.length}. Type to narrow results.</div>}
      </div>
    </PopoverContent>
  </Popover>;
});

/** Native-select compatibility adapter. Retains the original select as the actual
 * form control, including required/disabled, option values, and change events. */
export function SearchableNativeSelect(props: React.ComponentPropsWithoutRef<"select">) {
  const { children, className, style, id, disabled, required, multiple, size, onChange, onInvalid, ...rest } = props;
  const select = React.useRef<HTMLSelectElement>(null);
  const trigger = React.useRef<HTMLInputElement>(null);
  const [validationMessage, setValidationMessage] = React.useState("");
  const [snapshot, setSnapshot] = React.useState<{value: string; options: SearchOption[]}>({ value: "", options: [] });
  const sync = React.useCallback(() => {
    const node = select.current;
    if (!node) return;
    const next = { value: node.value, options: Array.from(node.options).map(o => ({ value: o.value, label: o.label, disabled: o.disabled || (o.parentElement instanceof HTMLOptGroupElement && o.parentElement.disabled), keywords: o.parentElement instanceof HTMLOptGroupElement ? o.parentElement.label : undefined })) };
    setSnapshot(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
    if (node.validity.valid) setValidationMessage("");
  }, []);
  React.useLayoutEffect(sync);
  React.useEffect(() => { const form = select.current?.form; const reset = () => requestAnimationFrame(sync); form?.addEventListener("reset", reset); return () => form?.removeEventListener("reset", reset); }, [sync]);
  // Preserve true native listboxes if a future caller explicitly requests one.
  if (multiple || (size != null && size > 1)) return <select {...props}>{children}</select>;
  return <>
    <select {...rest} ref={select} disabled={disabled} required={required} aria-hidden="true" tabIndex={-1} className="sr-only" style={{ position: "absolute", width: 1, height: 1, clipPath: "inset(50%)", pointerEvents: "none" }} onInvalid={e => { onInvalid?.(e); if (!e.defaultPrevented) { e.preventDefault(); setValidationMessage(e.currentTarget.validationMessage); trigger.current?.focus(); } }} onChange={e => { onChange?.(e); sync(); }}>{children}</select>
    <SearchableSelect ref={trigger} id={id} className={className} style={style} disabled={disabled} required={required} ariaLabel={props["aria-label"]} ariaLabelledby={props["aria-labelledby"]} ariaDescribedby={props["aria-describedby"]} ariaInvalid={validationMessage ? true : props["aria-invalid"]} options={snapshot.options} value={snapshot.value} onValueChange={value => { const node = select.current; if (!node || node.value === value) return; node.value = value; node.dispatchEvent(new Event("change", { bubbles: true })); sync(); }} />
    {validationMessage && <span role="alert" className="text-xs text-destructive">{validationMessage}</span>}
  </>;
}
