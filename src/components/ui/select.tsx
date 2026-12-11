"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { SearchableSelect, type SearchOption } from "@/components/ui/searchable-select";

// Preserve the existing Select JSX API. The parts describe options; the shared
// combobox renders the editable field and a menu containing only choices.
const SelectTrigger = SelectPrimitive.Trigger;
const SelectContent = SelectPrimitive.Content;
const SelectValue = SelectPrimitive.Value;
const SelectItem = SelectPrimitive.Item;
const SelectGroup = SelectPrimitive.Group;
const SelectLabel = SelectPrimitive.Label;
const SelectSeparator = SelectPrimitive.Separator;
const SelectScrollUpButton = SelectPrimitive.ScrollUpButton;
const SelectScrollDownButton = SelectPrimitive.ScrollDownButton;

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}
function findPart<P>(children: React.ReactNode, type: React.ElementType): React.ReactElement<P> | undefined {
  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) continue;
    if (child.type === type) return child as React.ReactElement<P>;
    const nested = findPart<P>(child.props.children, type);
    if (nested) return nested;
  }
}
function collectOptions(children: React.ReactNode): SearchOption[] {
  return React.Children.toArray(children).flatMap(child => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return [];
    if (child.type === SelectItem) {
      const p = child.props as React.ComponentPropsWithoutRef<typeof SelectItem>;
      const label = p.textValue ?? (textOf(p.children).trim() || p.value);
      return [{ value: p.value, label, disabled: p.disabled, content: p.children, className: p.className }];
    }
    return collectOptions(child.props.children);
  });
}

type SelectProps = React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root>;
function Select({ children, value, defaultValue, onValueChange, disabled, required, name }: SelectProps) {
  const [localValue, setLocalValue] = React.useState(defaultValue ?? "");
  const selected = value ?? localValue;
  const trigger = findPart<React.ComponentPropsWithoutRef<typeof SelectTrigger> & { "data-testid"?: string }>(children, SelectTrigger)?.props;
  const content = findPart<React.ComponentPropsWithoutRef<typeof SelectContent>>(children, SelectContent)?.props;
  const display = findPart<React.ComponentPropsWithoutRef<typeof SelectValue>>(trigger?.children, SelectValue)?.props;
  const options = collectOptions(content?.children);
  function choose(next: string) { if (value === undefined) setLocalValue(next); onValueChange?.(next); }
  return <>
    <SearchableSelect options={options} value={selected} onValueChange={choose} disabled={disabled || trigger?.disabled} required={required}
      id={trigger?.id} className={trigger?.className} style={trigger?.style} testId={trigger?.["data-testid"]}
      ariaLabel={trigger?.["aria-label"]} ariaLabelledby={trigger?.["aria-labelledby"]} ariaDescribedby={trigger?.["aria-describedby"]} ariaInvalid={trigger?.["aria-invalid"]}
      placeholder={textOf(display?.placeholder) || "Select an option"} displayLabel={display?.children != null ? textOf(display.children) : undefined}
      popupClassName={content?.className} maxResults={Number.POSITIVE_INFINITY} />
    {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
  </>;
}
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton };
