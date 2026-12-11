// import { useEffect, useMemo, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@/lib/react-data-client";
// import { apiFetch } from "@/lib/api"; // apiFetchBlob: see README_integration.md
// import {
//   ArrowDown, ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, Columns3, FileSpreadsheet,
//   FileText, Filter, RefreshCw, Save, Star,
// } from "lucide-react";

// const API = "/api/v1/reports-module";

// export type ReportConfig = {
//   id?: number; // undefined = built-in report that hasn't been saved yet
//   name: string;
//   report_key: string;
//   filters: Record<string, unknown>;
//   columns?: string[] | null;
//   sort_by?: string | null;
//   sort_dir: "asc" | "desc";
// };

// type ColumnDef = { key: string; label: string; type: string; default: boolean; sortable: boolean };
// type Definition = { key: string; label: string; has_status: boolean; has_owner: boolean; columns: ColumnDef[] };
// type Point = { label: string; value: number };
// type RunResult = {
//   columns: { key: string; label: string; type: string }[];
//   rows: Record<string, unknown>[];
//   total: number; page: number; page_size: number;
//   summary: { label: string; value: number; format: "number" | "money" }[];
//   charts: { by_status: Point[]; by_month: Point[] };
// };
// type FilterState = { date_preset: string; date_from: string; date_to: string; owner: string; status: string; search: string };

// const PRESETS: [string, string][] = [
//   ["today", "Today"], ["this_week", "This week"], ["this_month", "This month"], ["last_month", "Last month"],
//   ["this_quarter", "This quarter"], ["this_year", "This year"], ["all_time", "All time"], ["custom", "Custom range"],
// ];
// const input = "mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900";
// const btn = "inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium dark:border-slate-700";
// const primary = "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

// const toFilterState = (f: Record<string, unknown>): FilterState => ({
//   date_preset: String(f.date_preset ?? "this_month"), date_from: String(f.date_from ?? ""),
//   date_to: String(f.date_to ?? ""), owner: String(f.owner ?? ""), status: String(f.status ?? ""), search: String(f.search ?? ""),
// });
// // Only send what matters; from/to only apply to the custom preset.
// const cleanFilters = (s: FilterState) => {
//   const out: Record<string, string> = { date_preset: s.date_preset };
//   if (s.date_preset === "custom") { if (s.date_from) out.date_from = s.date_from; if (s.date_to) out.date_to = s.date_to; }
//   if (s.owner.trim()) out.owner = s.owner.trim();
//   if (s.status.trim()) out.status = s.status.trim();
//   if (s.search.trim()) out.search = s.search.trim();
//   return out;
// };

// function fmt(value: unknown, type: string) {
//   if (value === null || value === undefined || value === "") return "—";
//   if (type === "money") return Number(value).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
//   if (type === "date") {
//     const d = new Date(String(value));
//     return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
//   }
//   if (type === "number") return Number(value).toLocaleString("en-IN");
//   return String(value);
// }

// export function ReportViewer({ report, canEdit, isFavorite, onToggleFavorite, onBack, onSaved }: {
//   report: ReportConfig; canEdit: boolean; isFavorite: boolean;
//   onToggleFavorite: () => void; onBack: () => void; onSaved: (saved: ReportConfig) => void;
// }) {
//   const qc = useQueryClient();
//   const [draft, setDraft] = useState<FilterState>(() => toFilterState(report.filters ?? {}));
//   const [applied, setApplied] = useState<FilterState>(draft);
//   const [columns, setColumns] = useState<string[]>(report.columns ?? []);
//   const [sortBy, setSortBy] = useState(report.sort_by ?? "");
//   const [sortDir, setSortDir] = useState<"asc" | "desc">(report.sort_dir ?? "desc");
//   const [page, setPage] = useState(1);
//   const [pageSize, setPageSize] = useState(25);
//   const [filtersOpen, setFiltersOpen] = useState(true);
//   const [colsOpen, setColsOpen] = useState(false);
//   const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
//   const flash = (kind: "ok" | "err", text: string) => { setMsg({ kind, text }); window.setTimeout(() => setMsg(null), 4000); };
//   const errText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

//   const defs = useQuery({
//     queryKey: ["reports-module", "definitions"],
//     queryFn: () => apiFetch<Definition[]>(`${API}/definitions`),
//     staleTime: 300_000, refetchOnWindowFocus: false,
//   });
//   const def = defs.data?.find((d) => d.key === report.report_key);

//   useEffect(() => {
//     if (def && columns.length === 0) setColumns(def.columns.filter((c) => c.default).map((c) => c.key));
//   }, [def]); // eslint-disable-line react-hooks/exhaustive-deps

//   const body = useMemo(() => ({
//     report_key: report.report_key, filters: cleanFilters(applied), columns,
//     sort_by: sortBy || null, sort_dir: sortDir, page, page_size: pageSize,
//   }), [report.report_key, applied, columns, sortBy, sortDir, page, pageSize]);

//   const run = useQuery({
//     queryKey: ["reports-module", "run", body],
//     queryFn: () => apiFetch<RunResult>(`${API}/run`, { method: "POST", body: JSON.stringify(body) }),
//     enabled: !!def && columns.length > 0,
//     staleTime: 15_000, refetchOnWindowFocus: false, retry: 0,
//   });
//   const data = run.data;
//   const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

//   const apply = () => { setApplied(draft); setPage(1); };
//   const clear = () => { const d = toFilterState({}); setDraft(d); setApplied(d); setPage(1); };
//   const sortOn = (key: string) => {
//     if (sortBy === key) setSortDir(sortDir === "asc" ? "desc" : "asc"); else { setSortBy(key); setSortDir("asc"); }
//     setPage(1);
//   };
//   const toggleCol = (key: string) =>
//     setColumns((cur) => cur.includes(key) ? (cur.length > 1 ? cur.filter((k) => k !== key) : cur) : [...cur, key]);
//   const moveCol = (key: string, dir: -1 | 1) => setColumns((cur) => {
//     const i = cur.indexOf(key), j = i + dir;
//     if (i < 0 || j < 0 || j >= cur.length) return cur;
//     const next = [...cur]; [next[i], next[j]] = [next[j], next[i]]; return next;
//   });

//   const saveMut = useMutation({
//     mutationFn: async (mode: "update" | "new") => {
//       const config = { filters: cleanFilters(applied), columns, sort_by: sortBy || null, sort_dir: sortDir };
//       if (mode === "update" && report.id) {
//         return apiFetch<ReportConfig>(`${API}/saved/${report.id}`, { method: "PUT", body: JSON.stringify(config) });
//       }
//       const name = window.prompt("Name this report", report.name);
//       if (!name || name.trim().length < 2) return null;
//       return apiFetch<ReportConfig>(`${API}/saved`, {
//         method: "POST", body: JSON.stringify({ name: name.trim(), report_key: report.report_key, ...config }),
//       });
//     },
//     onSuccess: async (saved) => {
//       if (!saved) return;
//       await qc.invalidateQueries({ queryKey: ["reports-module", "saved"] });
//       onSaved(saved); flash("ok", "Report saved.");
//     },
//     onError: (e) => flash("err", errText(e)),
//   });

//   const exportAs = async (format: "csv" | "xlsx" | "pdf") => {
//     try {
//       const { blob, filename } = await apiFetch(`${API}/export`, {
//         method: "POST", body: JSON.stringify({ ...body, format, max_records: 5000 }),
//       });
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url; a.download = filename || `${report.report_key}.${format}`; a.click();
//       URL.revokeObjectURL(url);
//       qc.invalidateQueries({ queryKey: ["reports-module", "quota"] });
//       flash("ok", `${format.toUpperCase()} downloaded.`);
//     } catch (e) { flash("err", errText(e)); }
//   };

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div className="flex min-w-0 items-center gap-3">
//           <button aria-label="Back to reports" onClick={onBack} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><ArrowLeft className="h-5 w-5" /></button>
//           <div className="min-w-0">
//             <h1 className="truncate text-2xl font-bold text-slate-900 dark:text-white">{report.name}</h1>
//             <p className="mt-0.5 text-sm text-muted-foreground">{def?.label ?? report.report_key}{report.id ? "" : " · not saved yet"}</p>
//           </div>
//           <button aria-pressed={isFavorite} aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"} onClick={onToggleFavorite} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><Star className={`h-5 w-5 ${isFavorite ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} /></button>
//         </div>
//         <div className="flex flex-wrap items-center gap-2">
//           <button onClick={() => run.refetch()} className={btn}><RefreshCw className={`h-4 w-4 ${run.isFetching ? "animate-spin" : ""}`} />Regenerate</button>
//           <button onClick={() => setColsOpen((v) => !v)} className={btn}><Columns3 className="h-4 w-4" />Columns</button>
//           {report.id && canEdit && <button onClick={() => saveMut.mutate("update")} disabled={saveMut.isPending} className={btn}><Save className="h-4 w-4" />Save changes</button>}
//           <button onClick={() => saveMut.mutate("new")} disabled={saveMut.isPending} className={report.id ? btn : primary}><Save className="h-4 w-4" />{report.id ? "Save as new" : "Save report"}</button>
//           <button onClick={() => exportAs("csv")} className={btn}><FileText className="h-4 w-4" />CSV</button>
//           <button onClick={() => exportAs("pdf")} className={primary}><FileText className="h-4 w-4" />PDF</button>
//           <button onClick={() => exportAs("xlsx")} className={btn}><FileSpreadsheet className="h-4 w-4" />Excel</button>
//         </div>
//       </div>

//       {/* Filters */}
//       <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Filter className="h-4 w-4 text-blue-600" />Filters</div>
//           <button onClick={() => setFiltersOpen((v) => !v)} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700">{filtersOpen ? "Hide" : "Show"}</button>
//         </div>
//         {filtersOpen && (
//           <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-5">
//             <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Date range
//               <select value={draft.date_preset} onChange={(e) => setDraft({ ...draft, date_preset: e.target.value })} className={input}>
//                 {PRESETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
//               </select></label>
//             {draft.date_preset === "custom" && <>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">From<input type="date" value={draft.date_from} onChange={(e) => setDraft({ ...draft, date_from: e.target.value })} className={input} /></label>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">To<input type="date" value={draft.date_to} onChange={(e) => setDraft({ ...draft, date_to: e.target.value })} className={input} /></label>
//             </>}
//             {def?.has_status !== false && <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Status / stage<input value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} placeholder="e.g. won" className={input} /></label>}
//             {def?.has_owner && <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Owner (user ID)<input inputMode="numeric" value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })} placeholder="e.g. 12" className={input} /></label>}
//             <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Search<input value={draft.search} onChange={(e) => setDraft({ ...draft, search: e.target.value })} onKeyDown={(e) => e.key === "Enter" && apply()} placeholder="Name, email, number…" className={input} /></label>
//             <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
//               <button onClick={apply} className={primary}>Apply filters</button>
//               <button onClick={clear} className={btn}>Clear</button>
//             </div>
//           </div>
//         )}
//       </section>

//       {/* Column picker */}
//       {colsOpen && def && (
//         <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
//           <h2 className="font-semibold">Columns</h2>
//           <p className="mt-1 text-xs text-muted-foreground">Tick to show or hide. Use the arrows to change the order of visible columns.</p>
//           <div className="mt-3 grid gap-4 md:grid-cols-2">
//             <div>
//               <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Shown, in order</p>
//               <ul className="space-y-1.5">
//                 {columns.map((k, i) => {
//                   const c = def.columns.find((x) => x.key === k); if (!c) return null;
//                   return <li key={k} className="flex items-center justify-between rounded-lg border px-3 py-1.5 text-sm dark:border-slate-700">
//                     <span>{c.label}</span>
//                     <span className="flex gap-1">
//                       <button aria-label={`Move ${c.label} up`} disabled={i === 0} onClick={() => moveCol(k, -1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowUp className="h-4 w-4" /></button>
//                       <button aria-label={`Move ${c.label} down`} disabled={i === columns.length - 1} onClick={() => moveCol(k, 1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowDown className="h-4 w-4" /></button>
//                     </span></li>;
//                 })}
//               </ul>
//             </div>
//             <div>
//               <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Available</p>
//               <ul className="space-y-1.5">
//                 {def.columns.map((c) => <li key={c.key}><label className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm dark:border-slate-700"><input type="checkbox" checked={columns.includes(c.key)} onChange={() => toggleCol(c.key)} />{c.label}</label></li>)}
//               </ul>
//             </div>
//           </div>
//         </section>
//       )}

//       {run.isError && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{errText(run.error)} <button onClick={() => run.refetch()} className="ml-2 font-semibold underline">Try again</button></div>}

//       {/* Summary + charts */}
//       {data && <>
//         <div className="grid gap-3 sm:grid-cols-3">
//           {data.summary.map((m) => (
//             <div key={m.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]">
//               <p className="text-xs text-muted-foreground">{m.label}</p>
//               <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{fmt(m.value, m.format)}</p>
//             </div>
//           ))}
//         </div>
//         {(data.charts.by_status.length > 0 || data.charts.by_month.length > 0) && (
//           <div className="grid gap-4 lg:grid-cols-2">
//             <BarChart title="By status" points={data.charts.by_status} horizontal />
//             <BarChart title="By month" points={data.charts.by_month} />
//           </div>
//         )}
//       </>}

//       {/* Table */}
//       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
//         <div className="overflow-x-auto">
//           <table className={`w-full min-w-[720px] text-left text-sm ${run.isFetching ? "opacity-60" : ""}`}>
//             <thead><tr className="bg-slate-50 text-xs font-bold text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
//               {(data?.columns ?? []).map((c) => {
//                 const sortable = def?.columns.find((x) => x.key === c.key)?.sortable;
//                 return <th key={c.key} className="px-4 py-3" aria-sort={sortBy === c.key ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
//                   {sortable ? <button onClick={() => sortOn(c.key)} className="inline-flex items-center gap-1 hover:text-blue-600">{c.label}{sortBy === c.key && (sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}</button> : c.label}
//                 </th>;
//               })}
//             </tr></thead>
//             <tbody>
//               {(data?.rows ?? []).map((r, i) => (
//                 <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50">
//                   {data!.columns.map((c) => <td key={c.key} className={`px-4 py-3 ${c.type === "money" || c.type === "number" ? "text-right tabular-nums" : ""}`}>{fmt(r[c.key], c.type)}</td>)}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//         {run.isLoading && <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><RefreshCw className="h-4 w-4 animate-spin" />Generating report…</div>}
//         {data && data.rows.length === 0 && <div className="p-10 text-center"><p className="font-semibold">No records match these filters</p><p className="mt-1 text-sm text-muted-foreground">Widen the date range or clear the filters.</p></div>}
//         {data && (
//           <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground dark:border-slate-800">
//             <span>{data.total === 0 ? "0 records" : `${(data.page - 1) * data.page_size + 1}–${Math.min(data.page * data.page_size, data.total)} of ${data.total.toLocaleString("en-IN")}`}</span>
//             <div className="flex items-center gap-2">
//               <label className="flex items-center gap-1">Rows
//                 <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="rounded border px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900">
//                   {[10, 25, 50, 100, 200].map((n) => <option key={n} value={n}>{n}</option>)}
//                 </select></label>
//               <button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border p-1.5 disabled:opacity-40 dark:border-slate-700"><ChevronLeft className="h-4 w-4" /></button>
//               <span>Page {page} of {pages}</span>
//               <button aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded border p-1.5 disabled:opacity-40 dark:border-slate-700"><ChevronRight className="h-4 w-4" /></button>
//             </div>
//           </div>
//         )}
//       </section>

//       {msg && <div role={msg.kind === "err" ? "alert" : "status"} className={`fixed bottom-5 right-5 z-50 max-w-md rounded-lg px-4 py-3 text-sm shadow-xl ${msg.kind === "err" ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200" : "bg-slate-900 text-white"}`}>{msg.text}</div>}
//     </div>
//   );
// }

// function BarChart({ title, points, horizontal = false }: { title: string; points: Point[]; horizontal?: boolean }) {
//   const max = Math.max(1, ...points.map((p) => p.value));
//   return (
//     <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]">
//       <h3 className="mb-3 text-sm font-semibold">{title}</h3>
//       {points.length === 0 ? <p className="text-sm text-muted-foreground">No data for this period.</p> : horizontal ? (
//         <ul className="space-y-2">
//           {points.map((p) => <li key={p.label} className="text-xs">
//             <div className="mb-1 flex justify-between"><span>{p.label}</span><span className="tabular-nums">{p.value.toLocaleString("en-IN")}</span></div>
//             <div className="h-2 rounded bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded bg-blue-600" style={{ width: `${(p.value / max) * 100}%` }} /></div>
//           </li>)}
//         </ul>
//       ) : (
//         <div className="flex h-40 items-end gap-1.5" role="img" aria-label={`${title} chart`}>
//           {points.map((p) => <div key={p.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${p.label}: ${p.value}`}>
//             <span className="text-[10px] tabular-nums text-muted-foreground">{p.value}</span>
//             <div className="w-full rounded-t bg-blue-600" style={{ height: `${Math.max(3, (p.value / max) * 100)}%` }} />
//             <span className="w-full truncate text-center text-[10px] text-muted-foreground">{p.label.slice(2)}</span>
//           </div>)}
//         </div>
//       )}
//     </div>
//   );
// }







import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@/lib/react-data-client";
import { apiFetch, apiDownloadPost } from "@/lib/api";
import { useCurrency } from "@/hooks/use-currency";
import {
  ArrowDown, ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, Columns3, FileSpreadsheet,
  FileText, Filter, RefreshCw, Save, Star,
} from "lucide-react";

const API = "/api/v1/reports-module";

export type ReportConfig = {
  id?: number;
  name: string;
  report_key: string;
  filters: Record<string, unknown>;
  columns?: string[] | null;
  sort_by?: string | null;
  sort_dir: "asc" | "desc";
};

type ColumnDef = { key: string; label: string; type: string; default: boolean; sortable: boolean };
type Definition = { key: string; label: string; has_status: boolean; has_owner: boolean; columns: ColumnDef[] };
type Point = { label: string; value: number };
type RunResult = {
  columns: { key: string; label: string; type: string }[];
  rows: Record<string, unknown>[];
  total: number;
  page: number;
  page_size: number;
  summary: { label: string; value: number; format: "number" | "money" }[];
  charts: { by_status: Point[]; by_month: Point[] };
};
type FilterState = {
  date_preset: string;
  date_from: string;
  date_to: string;
  owner: string;
  status: string;
  search: string;
};

const PRESETS: [string, string][] = [
  ["today", "Today"],
  ["this_week", "This week"],
  ["this_month", "This month"],
  ["last_month", "Last month"],
  ["this_quarter", "This quarter"],
  ["this_year", "This year"],
  ["all_time", "All time"],
  ["custom", "Custom range"],
];

const input =
  "mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900";

const btn =
  "inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium dark:border-slate-700";

const primary =
  "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

const toFilterState = (f: Record<string, unknown>): FilterState => ({
  date_preset: String(f.date_preset ?? "this_month"),
  date_from: String(f.date_from ?? ""),
  date_to: String(f.date_to ?? ""),
  owner: String(f.owner ?? ""),
  status: String(f.status ?? ""),
  search: String(f.search ?? ""),
});

const cleanFilters = (s: FilterState) => {
  const out: Record<string, string> = { date_preset: s.date_preset };

  if (s.date_preset === "custom") {
    if (s.date_from) out.date_from = s.date_from;
    if (s.date_to) out.date_to = s.date_to;
  }

  if (s.owner.trim()) out.owner = s.owner.trim();
  if (s.status.trim()) out.status = s.status.trim();
  if (s.search.trim()) out.search = s.search.trim();

  return out;
};

function fmt(
  value: unknown,
  type: string,
  formatCurrency: (amount: number | string | null | undefined) => string
) {
  if (value === null || value === undefined || value === "") return "—";

  if (type === "money") {
    return formatCurrency(value as number | string);
  }

  if (type === "date") {
    const d = new Date(String(value));
    return Number.isNaN(d.getTime())
      ? String(value)
      : d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  }

  if (type === "number") {
    return Number(value).toLocaleString("en-IN");
  }

  return String(value);
}

export function ReportViewer({
  report,
  canEdit,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSaved,
}: {
  report: ReportConfig;
  canEdit: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  onSaved: (saved: ReportConfig) => void;
}) {
  const qc = useQueryClient();
    const { format } = useCurrency();

  const [draft, setDraft] = useState<FilterState>(() =>
    toFilterState(report.filters ?? {})
  );

  const [applied, setApplied] = useState<FilterState>(() =>
    toFilterState(report.filters ?? {})
  );

  const [columns, setColumns] = useState<string[]>(report.columns ?? []);
  const [sortBy, setSortBy] = useState(report.sort_by ?? "");
  const [sortDir, setSortDir] = useState<"asc" | "desc">(
    report.sort_dir ?? "desc"
  );

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [colsOpen, setColsOpen] = useState(false);

  const [msg, setMsg] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const flash = (kind: "ok" | "err", text: string) => {
    setMsg({ kind, text });
    window.setTimeout(() => setMsg(null), 4000);
  };

  const errText = (e: unknown) =>
    e instanceof Error ? e.message : "Something went wrong.";

  // Reset the viewer when a different report is opened.
  useEffect(() => {
    const nextFilters = toFilterState(report.filters ?? {});

    setDraft(nextFilters);
    setApplied(nextFilters);
    setColumns(report.columns ?? []);
    setSortBy(report.sort_by ?? "");
    setSortDir(report.sort_dir ?? "desc");
    setPage(1);
    setPageSize(25);
    setFiltersOpen(true);
    setColsOpen(false);
    setMsg(null);
  }, [report.id, report.report_key]);

  const defs = useQuery({
    queryKey: ["reports-module", "definitions"],
    queryFn: () => apiFetch<Definition[]>(`${API}/definitions`),
    staleTime: 300_000,
    refetchOnWindowFocus: false,
  });

  const def = defs.data?.find((d) => d.key === report.report_key);

  useEffect(() => {
    if (!def) return;

    setColumns((current) => {
      if (current.length > 0) return current;

      return def.columns
        .filter((c) => c.default)
        .map((c) => c.key);
    });
  }, [def]);

  const body = useMemo(
    () => ({
      report_key: report.report_key,
      filters: cleanFilters(applied),
      columns,
      sort_by: sortBy || null,
      sort_dir: sortDir,
      page,
      page_size: pageSize,
    }),
    [report.report_key, applied, columns, sortBy, sortDir, page, pageSize]
  );

  const run = useQuery({
    queryKey: ["reports-module", "run", body],
    queryFn: () =>
      apiFetch<RunResult>(`${API}/run`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    enabled: !!def && columns.length > 0,
    staleTime: 15_000,
    refetchOnWindowFocus: false,
    retry: 0,
  });

  const data = run.data;
  const pages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  const apply = () => {
    setApplied(draft);
    setPage(1);
  };

  const clear = () => {
    const d = toFilterState({});
    setDraft(d);
    setApplied(d);
    setPage(1);
  };

  const sortOn = (key: string) => {
    if (sortBy === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortDir("asc");
    }

    setPage(1);
  };

  const toggleCol = (key: string) =>
    setColumns((cur) =>
      cur.includes(key)
        ? cur.length > 1
          ? cur.filter((k) => k !== key)
          : cur
        : [...cur, key]
    );

  const moveCol = (key: string, dir: -1 | 1) =>
    setColumns((cur) => {
      const i = cur.indexOf(key);
      const j = i + dir;

      if (i < 0 || j < 0 || j >= cur.length) return cur;

      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];

      return next;
    });

  const saveMut = useMutation({
    mutationFn: async (mode: "update" | "new") => {
      const config = {
        filters: cleanFilters(applied),
        columns,
        sort_by: sortBy || null,
        sort_dir: sortDir,
      };

      if (mode === "update" && report.id) {
        return apiFetch<ReportConfig>(`${API}/saved/${report.id}`, {
          method: "PUT",
          body: JSON.stringify(config),
        });
      }

      const name = window.prompt("Name this report", report.name);

      if (!name || name.trim().length < 2) return null;

      return apiFetch<ReportConfig>(`${API}/saved`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          report_key: report.report_key,
          ...config,
        }),
      });
    },

    onSuccess: async (saved) => {
      if (!saved) return;

      await qc.invalidateQueries({
        queryKey: ["reports-module", "saved"],
      });

      onSaved(saved);
      flash("ok", "Report saved.");
    },

    onError: (e) => flash("err", errText(e)),
  });

  const exportAs = async (format: "csv" | "xlsx" | "pdf") => {
    try {
      await apiDownloadPost(
        `${API}/export`,
        {
          ...body,
          format,
          max_records: 5000,
        },
        `${report.report_key}.${format}`
      );

      await qc.invalidateQueries({
        queryKey: ["reports-module", "quota"],
      });

      flash("ok", `${format.toUpperCase()} downloaded.`);
    } catch (e) {
      flash("err", errText(e));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="Back to reports"
            onClick={onBack}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-slate-900 dark:text-white">
              {report.name}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {def?.label ?? report.report_key}
              {report.id ? "" : " · not saved yet"}
            </p>
          </div>

          <button
            aria-pressed={isFavorite}
            aria-label={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            onClick={onToggleFavorite}
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Star
              className={`h-5 w-5 ${
                isFavorite
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-400"
              }`}
            />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => run.refetch()} className={btn}>
            <RefreshCw
              className={`h-4 w-4 ${
                run.isFetching ? "animate-spin" : ""
              }`}
            />
            Regenerate
          </button>

          <button
            onClick={() => setColsOpen((v) => !v)}
            className={btn}
          >
            <Columns3 className="h-4 w-4" />
            Columns
          </button>

          {report.id && canEdit && (
            <button
              onClick={() => saveMut.mutate("update")}
              disabled={saveMut.isPending}
              className={btn}
            >
              <Save className="h-4 w-4" />
              Save changes
            </button>
          )}

          <button
            onClick={() => saveMut.mutate("new")}
            disabled={saveMut.isPending}
            className={report.id ? btn : primary}
          >
            <Save className="h-4 w-4" />
            {report.id ? "Save as new" : "Save report"}
          </button>

          <button onClick={() => exportAs("csv")} className={btn}>
            <FileText className="h-4 w-4" />
            CSV
          </button>

          <button onClick={() => exportAs("pdf")} className={primary}>
            <FileText className="h-4 w-4" />
            PDF
          </button>

          <button onClick={() => exportAs("xlsx")} className={btn}>
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Filter className="h-4 w-4 text-blue-600" />
            Filters
          </div>

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700"
          >
            {filtersOpen ? "Hide" : "Show"}
          </button>
        </div>

        {filtersOpen && (
          <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Date range
              <SearchableNativeSelect
                value={draft.date_preset}
                onChange={(e) =>
                  setDraft({ ...draft, date_preset: e.target.value })
                }
                className={input}
              >
                {PRESETS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </SearchableNativeSelect>
            </label>

            {draft.date_preset === "custom" && (
              <>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  From
                  <input
                    type="date"
                    value={draft.date_from}
                    onChange={(e) =>
                      setDraft({ ...draft, date_from: e.target.value })
                    }
                    className={input}
                  />
                </label>

                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  To
                  <input
                    type="date"
                    value={draft.date_to}
                    onChange={(e) =>
                      setDraft({ ...draft, date_to: e.target.value })
                    }
                    className={input}
                  />
                </label>
              </>
            )}

            {def?.has_status !== false && (
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Status / stage
                <input
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value })
                  }
                  placeholder="e.g. won"
                  className={input}
                />
              </label>
            )}

            {def?.has_owner && (
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Owner (user ID)
                <input
                  inputMode="numeric"
                  value={draft.owner}
                  onChange={(e) =>
                    setDraft({ ...draft, owner: e.target.value })
                  }
                  placeholder="e.g. 12"
                  className={input}
                />
              </label>
            )}

            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Search
              <input
                value={draft.search}
                onChange={(e) =>
                  setDraft({ ...draft, search: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && apply()}
                placeholder="Name, email, number…"
                className={input}
              />
            </label>

            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
              <button onClick={apply} className={primary}>
                Apply filters
              </button>
              <button onClick={clear} className={btn}>
                Clear
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Column picker */}
      {colsOpen && def && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
          <h2 className="font-semibold">Columns</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Tick to show or hide. Use the arrows to change the order of visible columns.
          </p>

          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Shown, in order
              </p>

              <ul className="space-y-1.5">
                {columns.map((k, i) => {
                  const c = def.columns.find((x) => x.key === k);
                  if (!c) return null;

                  return (
                    <li
                      key={k}
                      className="flex items-center justify-between rounded-lg border px-3 py-1.5 text-sm dark:border-slate-700"
                    >
                      <span>{c.label}</span>

                      <span className="flex gap-1">
                        <button
                          aria-label={`Move ${c.label} up`}
                          disabled={i === 0}
                          onClick={() => moveCol(k, -1)}
                          className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>

                        <button
                          aria-label={`Move ${c.label} down`}
                          disabled={i === columns.length - 1}
                          onClick={() => moveCol(k, 1)}
                          className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Available
              </p>

              <ul className="space-y-1.5">
                {def.columns.map((c) => (
                  <li key={c.key}>
                    <label className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm dark:border-slate-700">
                      <input
                        type="checkbox"
                        checked={columns.includes(c.key)}
                        onChange={() => toggleCol(c.key)}
                      />
                      {c.label}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {run.isError && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
        >
          {errText(run.error)}
          <button
            onClick={() => run.refetch()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary + charts */}
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {data.summary.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]"
              >
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
  {fmt(m.value, m.format, format)}
</p>
              </div>
            ))}
          </div>

          {(data.charts.by_status.length > 0 ||
            data.charts.by_month.length > 0) && (
            <div className="grid gap-4 lg:grid-cols-2">
              <BarChart
                title="By status"
                points={data.charts.by_status}
                horizontal
              />
              <BarChart title="By month" points={data.charts.by_month} />
            </div>
          )}
        </>
      )}

      {/* Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
        <div className="overflow-x-auto">
          <table
            className={`w-full min-w-[720px] text-left text-sm ${
              run.isFetching ? "opacity-60" : ""
            }`}
          >
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                {(data?.columns ?? []).map((c) => {
                  const sortable = def?.columns.find(
                    (x) => x.key === c.key
                  )?.sortable;

                  return (
                    <th
                      key={c.key}
                      className="px-4 py-3"
                      aria-sort={
                        sortBy === c.key
                          ? sortDir === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                    >
                      {sortable ? (
                        <button
                          onClick={() => sortOn(c.key)}
                          className="inline-flex items-center gap-1 hover:text-blue-600"
                        >
                          {c.label}
                          {sortBy === c.key &&
                            (sortDir === "asc" ? (
                              <ArrowUp className="h-3 w-3" />
                            ) : (
                              <ArrowDown className="h-3 w-3" />
                            ))}
                        </button>
                      ) : (
                        c.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {(data?.rows ?? []).map((r, i) => (
                <tr
                  key={i}
                  className="border-t border-slate-100 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50"
                >
                  {data!.columns.map((c) => (
  <td
    key={c.key}
    className={`px-4 py-3 ${c.type === "money" || c.type === "number" ? "text-right tabular-nums" : ""}`}
  >
    {fmt(r[c.key], c.type, format)}
  </td>
))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {run.isLoading && (
          <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin" />
            Generating report…
          </div>
        )}

        {data && data.rows.length === 0 && (
          <div className="p-10 text-center">
            <p className="font-semibold">No records match these filters</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Widen the date range or clear the filters.
            </p>
          </div>
        )}

        {data && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground dark:border-slate-800">
            <span>
              {data.total === 0
                ? "0 records"
                : `${(data.page - 1) * data.page_size + 1}–${Math.min(
                    data.page * data.page_size,
                    data.total
                  )} of ${data.total.toLocaleString("en-IN")}`}
            </span>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1">
                Rows
                <SearchableNativeSelect
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded border px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900"
                >
                  {[10, 25, 50, 100, 200].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </SearchableNativeSelect>
              </label>

              <button
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="rounded border p-1.5 disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span>
                Page {page} of {pages}
              </span>

              <button
                aria-label="Next page"
                disabled={page >= pages}
                onClick={() => setPage(page + 1)}
                className="rounded border p-1.5 disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {msg && (
        <div
          role={msg.kind === "err" ? "alert" : "status"}
          className={`fixed bottom-5 right-5 z-50 max-w-md rounded-lg px-4 py-3 text-sm shadow-xl ${
            msg.kind === "err"
              ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200"
              : "bg-slate-900 text-white"
          }`}
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}

function BarChart({
  title,
  points,
  horizontal = false,
}: {
  title: string;
  points: Point[];
  horizontal?: boolean;
}) {
  const max = Math.max(1, ...points.map((p) => p.value));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>

      {points.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No data for this period.
        </p>
      ) : horizontal ? (
        <ul className="space-y-2">
          {points.map((p) => (
            <li key={p.label} className="text-xs">
              <div className="mb-1 flex justify-between">
                <span>{p.label}</span>
                <span className="tabular-nums">
                  {p.value.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="h-2 rounded bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-2 rounded bg-blue-600"
                  style={{ width: `${(p.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div
          className="flex h-40 items-end gap-1.5"
          role="img"
          aria-label={`${title} chart`}
        >
          {points.map((p) => (
            <div
              key={p.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              title={`${p.label}: ${p.value}`}
            >
              <span className="text-[10px] tabular-nums text-muted-foreground">
                {p.value}
              </span>

              <div
                className="w-full rounded-t bg-blue-600"
                style={{
                  height: `${Math.max(3, (p.value / max) * 100)}%`,
                }}
              />

              <span className="w-full truncate text-center text-[10px] text-muted-foreground">
                {p.label.slice(2)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
