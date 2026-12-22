import { useState } from "react";
import { toast } from "sonner";
import { SlidersHorizontal, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TableHead, TableCell } from "@/components/ui/table";
import type { ColumnController, ColumnDefinition } from "@/hooks/use-column-preferences";
export function ColumnCustomizer({ controller }: { controller: ColumnController }) {
  const [query, setQuery] = useState("");
  const [open,setOpen] = useState(false);
  const [draft,setDraft] = useState<string[] | null | undefined>(undefined);
  const selected = draft === null ? controller.layout?.defaults ?? [] : draft ?? controller.visible;
  return <Popover open={open} onOpenChange={next=>{
    setOpen(next); setQuery(""); setDraft(undefined);
    if(next && !controller.busy) void controller.refresh();
  }}>
    <PopoverTrigger asChild><Button intent="outline" type="button" variant="outline" className="shrink-0 gap-2" aria-label="Customize columns"><SlidersHorizontal className="h-4 w-4" /><span>Customize</span></Button></PopoverTrigger>
    <PopoverContent align="end" className="w-72 max-w-[calc(100vw-2rem)] space-y-3">
      <div className="font-semibold text-sm">Customize columns</div><Input placeholder="Search columns..." value={query} onChange={e => setQuery(e.target.value)} />
      {controller.error && <Button variant="outline" size="sm" onClick={() => void controller.refresh()}>Retry loading columns</Button>}
      {!controller.layout && !controller.error && <p className="text-sm text-muted-foreground">Loading columns…</p>}
      <div className="max-h-64 overflow-y-auto space-y-2">{controller.layout?.columns.filter(c => c.label.toLowerCase().includes(query.toLowerCase())).map(c => <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={selected.includes(c.key)} disabled={controller.busy || (selected.includes(c.key) && selected.length === 1)} onChange={e => setDraft(e.target.checked ? [...selected, c.key] : selected.filter(k => k !== c.key))} />{c.label}</label>)}</div>
      <label className="flex gap-2 text-sm text-muted-foreground"><input type="checkbox" checked disabled /> Actions (fixed)</label>
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <Button type="button" variant="outline" size="sm" disabled={!controller.layout || controller.busy} onClick={()=>setDraft(null)}>Reset defaults</Button>
        <Button type="button" size="sm" disabled={!controller.layout || controller.busy || !selected.length}
          onClick={async()=>{if(draft===undefined || await controller.save(draft)) setOpen(false)}}>Apply</Button>
      </div>
    </PopoverContent>
  </Popover>;
}
export function formatDynamicValue(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString();
  if (Array.isArray(value)) return value.map(formatDynamicValue).join(", ");
  return typeof value === "object" ? "—" : String(value);
}
function extra(controller: ColumnController, fixed: string[]) { return controller.layout?.columns.filter(c => controller.has(c.key) && !fixed.includes(c.key)) ?? []; }
export function ExtraColumnHeaders({ controller, fixed }: { controller: ColumnController; fixed: string[] }) {
  return <>{extra(controller, fixed).map(c => <TableHead key={c.key} className="min-w-32 whitespace-nowrap">{c.label}</TableHead>)}</>;
}
function valueFor(entity: string, column: ColumnDefinition, record: Record<string, any>) {
  if (column.source === "custom") return record.custom_fields?.configured_forms?.[entity]?.[column.key];
  if (column.key === "tenant") return record.tenant_name ?? record.tenant_id;
  if (column.key === "company") return record.company_name ?? record.company;
  return record[column.key] ?? record.custom_fields?.[column.key];
}
export function CopyField({value,phone=false}:{value?:string|null;phone?:boolean}) {
  if(!value) return <>—</>;
  const digits=value.replace(/[^0-9]/g,"");
  const shown=phone?"*".repeat(Math.max(0,digits.length-2))+digits.slice(-2):value;
  return <span className="inline-flex min-w-0 items-center gap-1">
    <span className="truncate">{shown}</span>
    <button type="button" className="shrink-0 rounded p-1 hover:bg-muted" aria-label={phone?"Copy phone":"Copy email"}
      onClick={async e=>{e.stopPropagation();try{
        if(navigator.clipboard) await navigator.clipboard.writeText(value);
        else {
          const input=document.createElement("textarea");
          input.value=value;input.style.position="fixed";input.style.opacity="0";
          document.body.appendChild(input);
          try {input.select();if(!document.execCommand("copy"))throw new Error()} finally {input.remove()}
        }
        toast.success("Copied");
      } catch {toast.error("Unable to copy")}}}><Copy size={13}/></button>
  </span>;
}
export function ExtraColumnCells({ controller, fixed, record }: { controller: ColumnController; fixed: string[]; record: object }) {
  return <>{extra(controller, fixed).map(c => { const value = formatDynamicValue(valueFor(controller.entity, c, record as Record<string, any>)); return <TableCell key={c.key} className="min-w-32 max-w-64">{controller.entity==="leads" && ["email","phone","alternate_phone"].includes(c.key)
    ? <CopyField value={value==="—"?null:value} phone={c.key!=="email"}/>
    : <span className="block truncate" title={value}>{value}</span>}</TableCell>; })}</>;
}
