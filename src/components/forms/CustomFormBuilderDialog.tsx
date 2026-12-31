import { OptionTree, parseTree, paths, type Branch } from "./OptionTree";
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowDown, ArrowUp, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { newFieldId, type CustomField, type StandardField, type FieldType, type CustomFormController } from "@/hooks/use-custom-form";

const TYPES: Array<[FieldType, string]> = [["text", "Text"], ["email", "Email"], ["phone", "Phone"], ["number", "Number"], ["date", "Date"], ["textarea", "Long text"], ["select", "Dropdown"], ["radio", "Radio buttons"], ["checkbox", "Checkbox"]];
type Draft = CustomField & { tree: Branch[]; optionsText: string };
type Props = { open: boolean; onOpenChange: (open: boolean) => void; title: string; controller: CustomFormController };

export function CustomFormBuilderDialog({ open, onOpenChange, title, controller }: Props) {
  const [draft, setDraft] = useState<Draft[]>([]);
  const [standard, setStandard] = useState<StandardField[]>([]);
  const [saving, setSaving] = useState(false);
  const [existingKeys, setExistingKeys] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!open) return;
    setStandard(controller.standardFields.map(f => ({...f})));
    setDraft(controller.fields.map(f => ({ ...f, tree: parseTree(f.options), optionsText: f.options.join("\n") })));
    setExistingKeys(new Set(controller.fields.map(f => f.key)));
  }, [open, controller.fields]);
  const change = (key: string, patch: Partial<Draft>) => setDraft(prev => prev.map(f => f.key === key ? { ...f, ...patch } : f));
  const move = (index: number, by: number) => setDraft(prev => {
    const target = index + by;
    if (target < 0 || target >= prev.length) return prev;
    const copy = [...prev]; [copy[index], copy[target]] = [copy[target], copy[index]]; return copy;
  });
  const add = () => setDraft(prev => [...prev, { key: newFieldId(), label: "", type: "text", required: false, options: [], tree: [], optionsText: "" }]);

  const save = async () => {
    let fields: CustomField[];
    try { fields = draft.map(({ optionsText, tree, ...f }) => ({ ...f, label: f.label.trim(), options: f.type === "select" ? paths(tree) : f.type === "radio" ? optionsText.split("\n").map(s => s.trim()).filter(Boolean) : [] })); }
    catch (e) { return toast.error(e instanceof Error ? e.message : "Invalid options"); }
    if (fields.some(f => !f.label || f.label.length > 120)) return toast.error("Every field needs a label (max 120 characters).");
    if (new Set(fields.map(f => f.label.toLowerCase())).size !== fields.length) return toast.error("Field labels must be unique.");
    if (fields.some(f => ["select", "radio"].includes(f.type) && (!f.options.length || f.options.length > 50 || new Set(f.options).size !== f.options.length || f.options.some(o => o.length > 120)))) return toast.error("Choice fields need 1–50 unique options (max 120 characters each).");
    setSaving(true);
    try { await controller.saveConfiguration(fields, standard.length ? standard : undefined); toast.success("Form configuration saved"); onOpenChange(false); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Unable to save configuration"); }
    finally { setSaving(false); }
  };
  return (
    <Dialog open={open && controller.canConfigure} onOpenChange={v => { if (!saving) onOpenChange(v); }}>
      <DialogContent formLayout formSize="configuration">
        <DialogHeader>
          <DialogTitle>Configure {title}</DialogTitle>
          <DialogDescription>Configure standard fields and add extra fields for this tenant. Removing a field preserves previously saved values.</DialogDescription>
        </DialogHeader>
        <div className="crm-configuration-body">
        {standard.length > 0 && <div className="space-y-2"><h4 className="font-medium text-sm">Standard fields</h4>{standard.map(f => {
          const locked = ["name", "first_name"].includes(f.key) || (title === "Lead" && f.key === "email");
          const changeStandard = (patch: Partial<StandardField>) => setStandard(old => old.map(x => x.key === f.key ? {...x, ...patch} : x));
          return <div key={f.key} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] items-center gap-2 border rounded-md p-2"><Input aria-label={`${f.key} label`} value={f.label} maxLength={120} onChange={e => changeStandard({label:e.target.value})} disabled={saving}/><label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={f.visible} disabled={saving || locked} onChange={e => changeStandard({visible:e.target.checked, required:e.target.checked && f.required})}/> Visible</label><label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={f.required} disabled={saving || locked || !f.visible || ["assigned_to","status","state"].includes(f.key)} onChange={e => changeStandard({required:e.target.checked})}/> Required</label></div>;
        })}</div>}
        <div className="space-y-3">
          {draft.map((field, i) => (
            <div key={field.key} className="rounded-lg border p-3 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium flex-1">Field {i + 1}</span>
                <Button type="button" size="icon" variant="ghost" aria-label="Move up" disabled={saving || i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
                <Button type="button" size="icon" variant="ghost" aria-label="Move down" disabled={saving || i === draft.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
                <Button type="button" size="icon" variant="ghost" aria-label="Remove field" disabled={saving} onClick={() => setDraft(prev => prev.filter(f => f.key !== field.key))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label htmlFor={`${field.key}-label`}>Label</Label><Input id={`${field.key}-label`} maxLength={120} value={field.label} disabled={saving} onChange={e => change(field.key, { label: e.target.value })} /></div>
                <div className="space-y-1"><Label htmlFor={`${field.key}-type`}>Type</Label><SearchableNativeSelect id={`${field.key}-type`} className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={field.type} disabled={saving || existingKeys.has(field.key)} onChange={e => change(field.key, { type: e.target.value as FieldType })}>{TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SearchableNativeSelect></div>
              </div>
              {field.type === "select" && <OptionTree nodes={field.tree} disabled={saving} change={tree => change(field.key, {tree})} />}
              {field.type === "radio" && <div className="space-y-1"><Label htmlFor={`${field.key}-options`}>Options (one per line)</Label><Textarea id={`${field.key}-options`} rows={3} value={field.optionsText} disabled={saving} onChange={e => change(field.key, { optionsText: e.target.value })} /></div>}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={field.required} disabled={saving} onChange={e => change(field.key, { required: e.target.checked })} /> Required field</label>
            </div>
          ))}
          <Button type="button" variant="outline" className="w-full" disabled={saving || draft.length >= 50} onClick={add}><Plus className="mr-2 h-4 w-4" /> Add field</Button>
        </div>
        </div>
        <DialogFooter>
          <Button intent="secondary" type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={saving} onClick={save}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save configuration</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
