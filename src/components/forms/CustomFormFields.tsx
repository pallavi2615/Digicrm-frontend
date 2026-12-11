import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Settings2, Loader2 } from "lucide-react";
import type { CustomFormController, CustomField } from "@/hooks/use-custom-form";
import { CustomFormBuilderDialog } from "@/components/forms/CustomFormBuilderDialog";

type Props = { controller: CustomFormController; title: string; disabled?: boolean; className?: string };

export function CustomFormFields({ controller, title, disabled = false, className = "" }: Props) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const uid = useId();
  if (controller.loading) return <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading additional fields…</div>;
  if (controller.error) return <div className="flex items-center gap-2 text-sm text-destructive">{controller.error}<Button type="button" variant="outline" size="sm" onClick={controller.retry}>Retry</Button></div>;
  if (!controller.ready || (!controller.fields.length && !controller.canConfigure)) return null;

  const renderField = (field: CustomField) => {
    const id = `${uid}-${field.key}`;
    const value = controller.values[field.key];
    const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
    const invalidOption = text && !field.options.includes(text);
    return <div key={field.key} className={`space-y-1.5 min-w-0 ${field.type === "textarea" ? "crm-form-field-wide" : ""}`}>
      <Label htmlFor={id}>{field.label}{field.required && <span className="text-destructive"> *</span>}</Label>
      {field.type === "textarea" ? <Textarea id={id} value={text} rows={2} maxLength={5000} disabled={disabled} required={field.required} onChange={e => controller.setValue(field.key, e.target.value)} />
        : field.type === "checkbox" ? <label className="flex gap-2 items-center text-sm"><input id={id} type="checkbox" disabled={disabled} required={field.required} checked={value === true} onChange={e => controller.setValue(field.key, e.target.checked)} /> Yes</label>
        : field.type === "select" ? <SearchableNativeSelect id={id} className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={text} disabled={disabled} required={field.required} onChange={e => controller.setValue(field.key, e.target.value)}><option value="">Select an option</option>{invalidOption && <option value={text} disabled>{text} (previous option)</option>}{field.options.map(o => <option key={o} value={o}>{o}</option>)}</SearchableNativeSelect>
        : field.type === "radio" ? <div id={id} role="group" aria-label={field.label} className="flex flex-wrap gap-3">{field.options.map(o => <label key={o} className="flex items-center gap-1.5 text-sm"><input type="radio" name={id} value={o} disabled={disabled} required={field.required} checked={text === o} onChange={() => controller.setValue(field.key, o)} />{o}</label>)}{invalidOption && <span className="text-xs text-muted-foreground">Previous value: {text}</span>}{!field.required && text && <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => controller.setValue(field.key, null)}>Clear</Button>}</div>
        : <Input id={id} type={field.type === "phone" ? "tel" : field.type} step={field.type === "number" ? "any" : undefined} maxLength={500} value={text} disabled={disabled} required={field.required} onChange={e => controller.setValue(field.key, e.target.value)} />}
    </div>;
  };
  return <section className={`space-y-3 ${className}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      {controller.fields.length > 0 ? <h4 className="text-sm font-medium">Additional fields</h4> : <span />}
      {controller.canConfigure && <Button intent="outline" type="button" variant="outline" size="sm" disabled={disabled} onClick={() => setBuilderOpen(true)}><Settings2 className="mr-2 h-4 w-4" /> Configure fields</Button>}
    </div>
    {controller.fields.length > 0 && <div className="crm-form-grid">{controller.fields.map(renderField)}</div>}
    {controller.canConfigure && <CustomFormBuilderDialog title={title} controller={controller} open={builderOpen} onOpenChange={setBuilderOpen} />}
  </section>;
}
