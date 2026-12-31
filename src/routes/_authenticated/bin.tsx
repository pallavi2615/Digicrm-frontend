import { useState } from "react";
import { ArchiveRestore, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { defineRoute } from "@/lib/router-compat";
import { apiFetch } from "@/lib/api";
import { useQuery, useQueryClient } from "@/lib/react-data-client";
import { activeTenantId, isStoredSuperAdmin } from "@/lib/tenant-context";

export const Route = defineRoute("/_authenticated/bin")({ component: Bin });

type Entry = {
  id: number;
  source: string;
  record_id: number;
  label: string;
  actor: string;
  deleted_at: string;
  expires_at: string;
};
type Listing = { tabs: Record<string, string>; items: Entry[]; can_restore: boolean };

function Bin() {
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState(new Set<number>());
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const tenant = activeTenantId();
  const needsTenant = isStoredSuperAdmin() && !tenant;
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const { data, error, refetch } = useQuery({
    queryKey: ["bin", tenant ?? user?.tenant_id, user?.id],
    queryFn: () => apiFetch<Listing>("/api/v1/bin"),
    enabled: !needsTenant,
    refetchInterval: 60000,
  });

  if (needsTenant) return <p className="p-6">Select a tenant to view its Bin.</p>;
  if (error) return <div className="space-y-3 p-6"><p>{error.message}</p>
    <Button variant="outline" onClick={() => void refetch().catch(() => undefined)}>Retry</Button></div>;
  if (!data) return <p className="p-6">Loading Bin…</p>;

  const { items, tabs, can_restore: writable } = data;
  const rows = items.filter(item => tab === "all" || item.source === tab);
  const checked = rows.filter(item => selected.has(item.id));
  const counts: Record<string, number> = { all: items.length };
  for (const item of items) counts[item.source] = (counts[item.source] || 0) + 1;

  const expired = (entry: Entry) => Date.parse(entry.expires_at) <= Date.now();
  async function purge(entries: Entry[]) {
    if (busy || !entries.length || !writable) return;
    const target = entries.length === 1 ? entries[0].label : entries.length + " selected records";
    if (!window.confirm("Permanently delete " + target + "? This cannot be undone.")) return;
    setBusy(true);
    try {
      await apiFetch("/api/v1/bin/purge", {
        method: "POST", body: JSON.stringify({ ids: entries.map(item => item.id) }),
      });
      setSelected(new Set());
      toast.success("Deleted permanently");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      await refetch().catch(() => undefined);
      setBusy(false);
    }
  }

  async function restore(entries: Entry[]) {
    if (busy || !entries.length || !writable) return;
    setBusy(true);
    try {
      const result = await apiFetch<{ restored: number }>("/api/v1/bin/restore", {
        method: "POST", body: JSON.stringify({ ids: entries.map(item => item.id) }),
      });
      toast.success(result.restored === 1 ? "Record restored" : result.restored + " records restored");
      setSelected(new Set());
      await client.invalidateQueries();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Restore failed");
      await refetch().catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-w-0 space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold"><Trash2 size={22} /> Bin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {writable ? "Restore records within 30 days. Expired entries are automatically deleted." : "Read-only view for the selected tenant."}
          </p>
        </div>
        {writable && <Button variant="destructive" disabled={busy || !checked.length} onClick={() => void purge(checked)}>
          <Trash2 size={16} /> Delete permanently ({checked.length})
        </Button>}
        {writable && <Button disabled={busy || !checked.length || checked.some(expired)} onClick={() => void restore(checked)}>
          <ArchiveRestore size={16} /> {"Restore selected (" + checked.length + ")"}
        </Button>}
      </div>
      <nav aria-label="Bin modules" className="flex gap-5 overflow-x-auto border-b">
        {Object.entries({ all: "All", ...tabs }).map(([key, title]) => (
          <button key={key} type="button" aria-pressed={tab === key} disabled={busy}
            onClick={() => { setTab(key); setSelected(new Set()); }}
            className={"flex shrink-0 items-center gap-2 border-b-2 py-3 text-sm font-medium " +
              (tab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {title}<span className="rounded-full bg-muted px-2 text-xs text-muted-foreground">{counts[key] || 0}</span>
          </button>
        ))}
      </nav>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              {writable && <th className="w-10 p-3"><Checkbox aria-label="Select all in this tab"
                disabled={busy || !rows.length}
                checked={!checked.length ? false : checked.length === rows.length ? true : "indeterminate"}
                onCheckedChange={value => setSelected(new Set(value === true ? rows.map(row => row.id) : []))} /></th>}
              {["Record", "Module", "Deleted by", "Deleted on", "Days remaining", ...(writable ? ["Actions"] : [])].map(title =>
                <th className="p-3 font-medium" key={title}>{title}</th>)}
            </tr>
          </thead>
          <tbody>{rows.map(row => (
            <tr key={row.id} className={"border-t " + (selected.has(row.id) ? "bg-primary/5" : "hover:bg-muted/30")}>
              {writable && <td className="p-3"><Checkbox aria-label={"Select " + row.label} disabled={busy}
                checked={selected.has(row.id)} onCheckedChange={value => setSelected(prev => {
                  const next = new Set(prev);
                  if (value === true) next.add(row.id);
                  else next.delete(row.id);
                  return next;
                })} /></td>}
              <td className="max-w-xs truncate p-3 font-medium" title={row.label}>{row.label}
                <span className="ml-2 text-xs text-muted-foreground">#{row.record_id}</span></td>
              <td className="p-3">{tabs[row.source]}</td>
              <td className="p-3">{row.actor}</td>
              <td className="p-3">{new Date(row.deleted_at).toLocaleString()}</td>
              <td className="p-3" title={new Date(row.expires_at).toLocaleString()}>
                {expired(row) ? "Expired" : Math.ceil((Date.parse(row.expires_at) - Date.now()) / 86400000)}
              </td>
              {writable && <td className="w-24 p-3"><Button size="icon" variant="ghost"
                aria-label={"Restore " + row.label} title={"Restore to " + tabs[row.source]}
                disabled={busy || expired(row)} onClick={() => void restore([row])}><ArchiveRestore size={17} /></Button>
                <Button size="icon" variant="ghost" className="text-destructive" disabled={busy}
                  aria-label={"Permanently delete " + row.label} title="Delete permanently"
                  onClick={() => void purge([row])}><Trash2 size={17} /></Button></td>}
            </tr>
          ))}</tbody>
        </table>
        {!rows.length && <p className="p-12 text-center text-sm text-muted-foreground">No deleted records in this tab.</p>}
      </div>
    </section>
  );
}
