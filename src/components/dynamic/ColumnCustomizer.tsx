import { useState } from "react";
import { formatTableDate } from "@/lib/table-formatters";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TableHead, TableCell } from "@/components/ui/table";
import type { ColumnController, ColumnDefinition } from "@/hooks/use-column-preferences";
export function ColumnCustomizer({ controller }: { controller: ColumnController }) {
  const [query, setQuery] = useState("");
  return <Popover onOpenChange={open => { if (open && !controller.busy) void controller.refresh(); }}>
    <PopoverTrigger asChild><Button intent="outline" type="button" variant="outline" className="shrink-0 gap-2" aria-label="Customize columns"><SlidersHorizontal className="h-4 w-4" /><span>Customize</span></Button></PopoverTrigger>
    <PopoverContent align="end" className="w-72 max-w-[calc(100vw-2rem)] space-y-3">
      <div className="font-semibold text-sm">Customize columns</div><Input placeholder="Search columns..." value={query} onChange={e => setQuery(e.target.value)} />
      {controller.error && <Button variant="outline" size="sm" onClick={() => void controller.refresh()}>Retry loading columns</Button>}
      {!controller.layout && !controller.error && <p className="text-sm text-muted-foreground">Loading columns…</p>}
      <div className="max-h-64 overflow-y-auto space-y-2">{controller.layout?.columns.filter(c => c.label.toLowerCase().includes(query.toLowerCase())).map(c => <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={controller.has(c.key)} disabled={controller.busy || (controller.has(c.key) && controller.visible.length === 1)} onChange={e => void controller.save(e.target.checked ? [...controller.visible, c.key] : controller.visible.filter(k => k !== c.key))} />{c.label}</label>)}</div>
      <label className="flex gap-2 text-sm text-muted-foreground"><input type="checkbox" checked disabled /> Actions (fixed)</label>
      <Button type="button" variant="outline" size="sm" disabled={!controller.layout || controller.busy} onClick={() => void controller.save(null)}>Reset defaults</Button>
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
export function ExtraColumnCells({ controller, fixed, record }: { controller: ColumnController; fixed: string[]; record: object }) {
  return <>{extra(controller, fixed).map(c => { const raw = valueFor(controller.entity, c, record as Record<string, any>); const value = typeof raw === "string" && (["created_at", "updated_at"].includes(c.key) || ["date", "datetime", "datetime-local"].includes(c.type)) ? formatTableDate(raw, c.type === "date") : formatDynamicValue(raw); return <TableCell key={c.key} className="min-w-32 max-w-64"><span className="crm-table-text" title={value}>{value}</span></TableCell>; })}</>;
}
