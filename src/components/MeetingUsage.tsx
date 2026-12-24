import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { activeTenantId } from "@/lib/tenant-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const providers: Record<string, string> = { google: "Google Meet", zoom: "Zoom", teams: "Microsoft Teams" };
const operations: Record<string, string> = { create: "Create meeting", exchange: "OAuth sign-in", refresh: "Token refresh" };
const outcomes: Record<string, string> = {
  success: "Success", failed: "Failed", rate_limited: "Rate limited", timeout: "Timeout", network_error: "Network error",
};
type Totals = { calls: number; links: number; errors: number; limited: number };
type Report = {
  summary: Record<string, Totals>;
  items: {
    id: string; time: string; tenant: string | null; tenant_id: number; actor: string | null; user_id: number;
    provider: string; operation: string; outcome: string; status: number | null; ms: number;
  }[];
};

const empty = { provider: "", operation: "", outcome: "", search: "", start: "", end: "" };

function dateBound(value: string, nextDay = false) {
  const date = new Date(value + "T00:00:00");
  if (nextDay) date.setDate(date.getDate() + 1);
  return date.toISOString();
}

export function MeetingUsage({ back }: { back: () => void }) {
  const [draft, setDraft] = useState(empty);
  const [filters, setFilters] = useState(empty);
  const [page, setPage] = useState(1);
  const [tick, refresh] = useState(0);
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");
  const tenant = activeTenantId();
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({page: String(page)});
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, key === "start" || key === "end" ? dateBound(value, key === "end") : value);
    }
    setReport(undefined);
    setError("");
    apiFetch<Report>("/api/v1/meetings/oauth/usage/logs?" + params, {signal: controller.signal})
      .then(data => { if (!controller.signal.aborted) setReport(data); })
      .catch(e => { if (!controller.signal.aborted) setError(e.message || "Could not load usage"); });
    return () => controller.abort();
  }, [page, filters, tick, tenant]);

  const total = Object.values(report?.summary ?? {}).reduce((a, b) => ({
    calls: a.calls + b.calls, links: a.links + b.links, errors: a.errors + b.errors, limited: a.limited + b.limited,
  }), {calls: 0, links: 0, errors: 0, limited: 0});
  function selector(key: "provider" | "operation" | "outcome", options: Record<string, string>, label: string) {
    return <Select value={draft[key] || "all"} onValueChange={v => setDraft({...draft, [key]: v === "all" ? "" : v})}>
      <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}</SelectItem>
        {Object.entries(options).map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}
      </SelectContent>
    </Select>;
  }
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button variant="outline" onClick={back}>← Audit Logs</Button>
      <Button variant="outline" onClick={() => refresh(t => t + 1)}>Refresh</Button>
    </div>
    <div>
      <h1 className="text-2xl font-bold">Meeting API Usage</h1>
      <p className="text-sm text-muted-foreground">{tenant ? "Selected tenant #" + tenant : "All tenants"} · Each provider request counts once. Manual links and offline meetings are excluded.</p>
    </div>
    <form className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={e => { e.preventDefault(); setPage(1); setFilters({...draft}); }}>
      <Input aria-label="Tenant or user" maxLength={120} placeholder="Search tenant or user" value={draft.search}
        onChange={e => setDraft({...draft, search: e.target.value})} />
      {selector("provider", providers, "All providers")}
      {selector("operation", operations, "All operations")}
      {selector("outcome", outcomes, "All outcomes")}
      <label className="text-xs">From<Input type="date" max={draft.end || undefined} value={draft.start}
        onChange={e => setDraft({...draft, start: e.target.value})} /></label>
      <label className="text-xs">Through<Input type="date" min={draft.start || undefined} value={draft.end}
        onChange={e => setDraft({...draft, end: e.target.value})} /></label>
      <div className="flex items-end gap-2">
        <Button type="submit">Apply</Button>
        <Button type="button" variant="outline" onClick={() => { setDraft(empty); setFilters(empty); setPage(1); }}>Reset</Button>
      </div>
    </form>
    {error ? <p role="alert" className="text-destructive">{error}</p> : !report ? <p role="status">Loading usage…</p> : <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries({"API calls": total.calls, "Links generated": total.links, "Failed calls": total.errors, "Of which rate limited": total.limited}).map(([label, count]) =>
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className="text-sm text-muted-foreground">{label}</div>
            <strong className="text-2xl">{count.toLocaleString()}</strong>
          </div>)}
      </div>
      <div className="flex flex-wrap gap-5 text-sm">
        {Object.entries(providers).filter(([id]) => !filters.provider || filters.provider === id).map(([id, label]) =>
          <span key={id}><b>{label}</b> · {(report.summary[id]?.calls ?? 0).toLocaleString()} calls</span>)}
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-muted text-muted-foreground"><tr>
            {["Local time", "Tenant", "User", "Provider", "Operation", "Outcome", "HTTP", "Latency"].map(h => <th className="p-3" key={h}>{h}</th>)}
          </tr></thead>
          <tbody>{report.items.map(r => <tr className="border-t" key={r.id}>
            <td className="p-3">{new Date(r.time).toLocaleString()}</td>
            <td className="p-3">{r.tenant} #{r.tenant_id}</td><td className="p-3">{r.actor} #{r.user_id}</td>
            <td className="p-3">{providers[r.provider]}</td><td className="p-3">{operations[r.operation]}</td>
            <td className={r.outcome === "success" ? "p-3 text-emerald-600" : "p-3 text-destructive"}>{outcomes[r.outcome]}</td>
            <td className="p-3">{r.status ?? "—"}</td><td className="p-3">{r.ms} ms</td>
          </tr>)}</tbody>
        </table>
        {!report.items.length && <p className="p-6 text-center text-sm">No provider calls found. Generate a link with a connected account or adjust the filters.</p>}
      </div>
      <div className="flex items-center justify-end gap-3 text-sm">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        Page {page} of {Math.max(1, Math.ceil(total.calls / 50))}
        <Button variant="outline" disabled={page * 50 >= total.calls} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </>}
  </section>;
}
