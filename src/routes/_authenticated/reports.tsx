// import { defineRoute } from "@/lib/router-compat";
// import { apiFetch } from "@/lib/api"; // apiFetchBlob: see README_integration.md
// import { useActiveIndustry } from "@/lib/active-industry";
// import { useMemo, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@/lib/react-data-client";
// import {
//   ChevronDown, Clock3, FileBarChart2, FileSpreadsheet, FileText, Folder, Pencil, Play, Plus,
//   RefreshCw, Search, Star, Trash2,
// } from "lucide-react";
// import { ReportViewer, type ReportConfig } from "./report-viewer"; // adjust path if you put it elsewhere

// export const Route = defineRoute("/_authenticated/reports")({
//   head: () => ({ meta: [{ title: "Reports — DigiCRM AI" }] }),
//   component: ReportsPage,
// });

// type SavedReport = {
//   id: number; tenant_id?: number | null; owner_id: number; name: string; report_key: string;
//   filters: Record<string, unknown>; columns?: string[] | null; sort_by?: string | null;
//   sort_dir: "asc" | "desc"; is_shared: boolean; shared_with_roles?: string[] | null;
//   created_at: string; updated_at?: string | null;
// };
// type ScheduledExport = {
//   id: number; saved_report_id: number; format: "csv" | "xlsx" | "pdf";
//   frequency: "daily" | "weekly" | "monthly" | "yearly"; start_date?: string | null; start_time: string;
//   recipients: string[]; max_records: number; is_active: boolean; last_run_at?: string | null; created_at: string;
// };
// type QuotaStatus = { date: string; used: number; limit: number; remaining: number; reset_at: string };
// type Definition = { key: string; label: string; default_filters?: Record<string, unknown> };
// type Favorite = { saved_report_id: number | null; report_key: string | null };

// const API = "/api/v1/reports-module";

// // Folder name -> report category key (must match report_registry.py). Picking one opens live data.
// const FOLDER_TO_KEY: Record<string, string> = {
//   "Account and contact reports": "accounts_contacts", "Deal reports": "deals", "Campaign reports": "campaigns",
//   "Product reports": "products", "Vendor reports": "vendors", "Quote reports": "quotes",
//   "Invoice reports": "invoices", "Meeting reports": "meetings",
// };
// const FOLDERS = [
//   "All Reports", "My Reports", "Favorites", "Recently Viewed", "Recently Deleted", ...Object.keys(FOLDER_TO_KEY),
// ];

// function formatDate(value?: string | null) {
//   if (!value) return "—";
//   const date = new Date(value);
//   return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// }
// function readLocal<T>(key: string, fallback: T): T {
//   try { return JSON.parse(localStorage.getItem(key) || "") as T; } catch { return fallback; }
// }

// function ReportsPage() {
//   const { activeGroup: industryGroup, activeName } = useActiveIndustry();
//   const queryClient = useQueryClient();

//   const [folder, setFolder] = useState("All Reports");
//   const [folderOpen, setFolderOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const [selectedReport, setSelectedReport] = useState<ReportConfig | null>(null);
//   const [menuFor, setMenuFor] = useState<number | null>(null);
//   const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() => readLocal("digicrm_report_recently_viewed", []));
//   const [recentlyDeleted, setRecentlyDeleted] = useState<SavedReport[]>(() => readLocal("digicrm_recently_deleted_reports", []));
//   const [notice, setNotice] = useState("");
//   const [error, setError] = useState("");

//   const [scheduleReport, setScheduleReport] = useState<ReportConfig | null>(null);
//   const [scheduleFrequency, setScheduleFrequency] = useState<ScheduledExport["frequency"]>("weekly");
//   const [scheduleDate, setScheduleDate] = useState("");
//   const [scheduleTime, setScheduleTime] = useState("08:00");
//   const [scheduleRecipients, setScheduleRecipients] = useState("");
//   const [scheduleFormat, setScheduleFormat] = useState<ScheduledExport["format"]>("xlsx");

//   const [editReport, setEditReport] = useState<SavedReport | null>(null);
//   const [editName, setEditName] = useState("");
//   const [editShared, setEditShared] = useState(false);
//   const [editRoles, setEditRoles] = useState("");

//   const notify = (message: string) => { setNotice(message); setError(""); window.setTimeout(() => setNotice(""), 3500); };
//   const fail = (err: unknown) => { setError(err instanceof Error ? err.message : "Something went wrong."); setNotice(""); };

//   // ── queries ──
//   const reportsQuery = useQuery({
//     queryKey: ["reports-module", "saved", industryGroup],
//     queryFn: () => apiFetch<SavedReport[]>(`${API}/saved?include_shared=true`),
//     staleTime: 30_000, refetchOnWindowFocus: false, retry: 1,
//   });
//   const defsQuery = useQuery({
//     queryKey: ["reports-module", "definitions"],
//     queryFn: () => apiFetch<Definition[]>(`${API}/definitions`),
//     staleTime: 300_000, refetchOnWindowFocus: false, retry: 1,
//   });
//   const favoritesQuery = useQuery({
//     queryKey: ["reports-module", "favorites"],
//     queryFn: () => apiFetch<Favorite[]>(`${API}/favorites`),
//     staleTime: 30_000, refetchOnWindowFocus: false, retry: 1,
//   });
//   const quotaQuery = useQuery({
//     queryKey: ["reports-module", "quota"],
//     queryFn: () => apiFetch<QuotaStatus>(`${API}/quota/status`),
//     staleTime: 30_000, refetchOnWindowFocus: false, retry: 1,
//   });
//   const scheduledQuery = useQuery({
//     queryKey: ["reports-module", "scheduled"],
//     queryFn: () => apiFetch<ScheduledExport[]>(`${API}/scheduled`),
//     enabled: !!selectedReport?.id,
//     staleTime: 30_000, refetchOnWindowFocus: false, retry: 1,
//   });

//   const reports = reportsQuery.data ?? [];
//   const definitions = defsQuery.data ?? [];
//   const favorites = favoritesQuery.data ?? [];
//   const schedules = scheduledQuery.data ?? [];
//   const quota = quotaQuery.data;

//   const isFavorite = (c: { id?: number; report_key: string }) =>
//     favorites.some((f) => (c.id ? f.saved_report_id === c.id : f.saved_report_id == null && f.report_key === c.report_key));

//   const visibleReports = useMemo(() => {
//     let source: SavedReport[] = reports;
//     if (folder === "My Reports") source = reports.filter((r) => !r.is_shared);
//     else if (folder === "Favorites") source = reports.filter((r) => favorites.some((f) => f.saved_report_id === r.id));
//     else if (folder === "Recently Viewed") source = recentlyViewedIds.map((id) => reports.find((r) => r.id === id)).filter(Boolean) as SavedReport[];
//     else if (folder === "Recently Deleted") source = recentlyDeleted;
//     const q = search.trim().toLowerCase();
//     return source.filter((r) => !q || `${r.name} ${r.report_key}`.toLowerCase().includes(q));
//   }, [reports, folder, search, favorites, recentlyViewedIds, recentlyDeleted]);

//   const showTiles = folder === "All Reports" || folder === "Favorites";
//   const tiles = folder === "Favorites" ? definitions.filter((d) => isFavorite({ report_key: d.key })) : definitions;
//   const readOnly = folder === "Recently Deleted";

//   const invalidate = async () => {
//     await Promise.all(["saved", "scheduled", "quota", "favorites"].map((k) =>
//       queryClient.invalidateQueries({ queryKey: ["reports-module", k] })));
//   };

//   // ── mutations ──
//   const toggleFavoriteMutation = useMutation({
//     mutationFn: (c: { id?: number; report_key: string }) =>
//       apiFetch<{ favorite: boolean }>(`${API}/favorites/toggle`, {
//         method: "POST", body: JSON.stringify(c.id ? { saved_report_id: c.id } : { report_key: c.report_key }),
//       }),
//     onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reports-module", "favorites"] }),
//     onError: fail,
//   });
//   const updateMutation = useMutation({
//     mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
//       apiFetch<SavedReport>(`${API}/saved/${id}`, { method: "PUT", body: JSON.stringify(body) }),
//     onSuccess: async () => { setEditReport(null); await invalidate(); notify("Report settings updated."); },
//     onError: fail,
//   });
//   const deleteMutation = useMutation({
//     mutationFn: (id: number) => apiFetch<{ message: string; id: number }>(`${API}/saved/${id}`, { method: "DELETE" }),
//     onSuccess: async (_r, id) => {
//       const deleted = reports.find((r) => r.id === id);
//       if (deleted) {
//         const next = [deleted, ...recentlyDeleted.filter((r) => r.id !== id)].slice(0, 30);
//         setRecentlyDeleted(next);
//         localStorage.setItem("digicrm_recently_deleted_reports", JSON.stringify(next));
//       }
//       if (selectedReport?.id === id) setSelectedReport(null);
//       await invalidate(); notify("Saved report deleted.");
//     },
//     onError: fail,
//   });
//   const scheduleMutation = useMutation({
//     mutationFn: (body: Record<string, unknown>) => apiFetch<ScheduledExport>(`${API}/scheduled`, { method: "POST", body: JSON.stringify(body) }),
//     onSuccess: async () => { setScheduleReport(null); setScheduleRecipients(""); await invalidate(); notify("Scheduled export created."); },
//     onError: fail,
//   });
//   const updateScheduleMutation = useMutation({
//     mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
//       apiFetch<ScheduledExport>(`${API}/scheduled/${id}`, { method: "PUT", body: JSON.stringify(body) }),
//     onSuccess: async () => { await invalidate(); notify("Scheduled export updated."); },
//     onError: fail,
//   });
//   const runScheduleMutation = useMutation({
//     mutationFn: (id: number) => apiFetch<{ status: string }>(`${API}/scheduled/${id}/run-now`, { method: "POST" }),
//     onSuccess: async (result) => { await invalidate(); notify(`Export ${result.status}.`); },
//     onError: fail,
//   });
//   const deleteScheduleMutation = useMutation({
//     mutationFn: (id: number) => apiFetch<{ message: string; id: number }>(`${API}/scheduled/${id}`, { method: "DELETE" }),
//     onSuccess: async () => { await invalidate(); notify("Scheduled export deleted."); },
//     onError: fail,
//   });

//   // ── actions ──
//   const openCategory = (key: string) => {
//     const d = definitions.find((x) => x.key === key);
//     if (!d) { setError("Report definitions have not loaded. Check that GET /api/v1/reports-module/definitions returns 200."); return; }
//     setSelectedReport({ name: d.label, report_key: d.key, filters: d.default_filters ?? {}, sort_dir: "desc" });
//   };
//   const openSaved = (r: SavedReport) => {
//     const next = [r.id, ...recentlyViewedIds.filter((id) => id !== r.id)].slice(0, 30);
//     setRecentlyViewedIds(next);
//     localStorage.setItem("digicrm_report_recently_viewed", JSON.stringify(next));
//     setSelectedReport(r);
//   };
//   const pickFolder = (item: string) => {
//     setFolderOpen(false);
//     const key = FOLDER_TO_KEY[item];
//     if (key) openCategory(key); else setFolder(item);
//   };
//   const exportSaved = async (r: SavedReport, format: "csv" | "xlsx" | "pdf") => {
//     try {
//       const { blob, filename } = await apiFetch(`${API}/export`, {
//         method: "POST",
//         body: JSON.stringify({
//           report_key: r.report_key, filters: r.filters ?? {}, columns: r.columns ?? null,
//           sort_by: r.sort_by ?? null, sort_dir: r.sort_dir, format, max_records: 5000,
//         }),
//       });
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url; a.download = filename || `${r.report_key}.${format}`; a.click();
//       URL.revokeObjectURL(url);
//       quotaQuery.refetch();
//       notify(`${format.toUpperCase()} downloaded.`);
//     } catch (e) { fail(e); }
//   };
//   const openEdit = (r: SavedReport) => {
//     setEditReport(r); setEditName(r.name); setEditShared(r.is_shared); setEditRoles((r.shared_with_roles ?? []).join(", "));
//   };
//   const saveEdit = () => {
//     if (!editReport) return;
//     updateMutation.mutate({
//       id: editReport.id,
//       body: {
//         name: editName.trim(), is_shared: editShared,
//         shared_with_roles: editShared ? editRoles.split(",").map((x) => x.trim()).filter(Boolean) : [],
//       },
//     });
//   };
//   const openSchedule = (r: ReportConfig) => {
//     setScheduleReport(r); setScheduleRecipients(""); setScheduleFrequency("weekly"); setScheduleFormat("xlsx");
//   };
//   const createSchedule = () => {
//     if (!scheduleReport?.id) return;
//     const recipients = scheduleRecipients.split(",").map((x) => x.trim()).filter(Boolean);
//     if (!recipients.length) { setError("Enter at least one recipient email."); return; }
//     scheduleMutation.mutate({
//       saved_report_id: scheduleReport.id, format: scheduleFormat, frequency: scheduleFrequency,
//       start_date: scheduleDate || null, start_time: scheduleTime, recipients, max_records: 2000, is_active: true,
//     });
//   };

//   const toasts = <>
//     {notice && <div role="status" className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
//     {error && <div role="alert" className="fixed bottom-5 right-5 z-50 max-w-md rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 shadow-xl dark:bg-red-950 dark:text-red-200">{error}</div>}
//   </>;

//   // ── loading / error for the saved list (only blocks the list view) ──
//   if (!selectedReport && reportsQuery.isLoading && !reportsQuery.data) {
//     return <div className="space-y-4">
//       <div className="flex items-center gap-2 text-sm text-muted-foreground"><RefreshCw className="h-4 w-4 animate-spin" />Loading reports…</div>
//       <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
//         {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-14 animate-pulse border-b border-slate-100 bg-slate-50/70 last:border-0 dark:border-slate-800 dark:bg-slate-900/50" />)}
//       </div>
//     </div>;
//   }
//   if (!selectedReport && reportsQuery.isError && !reportsQuery.data) {
//     return <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/60 dark:bg-red-950/20">
//       <p className="font-semibold text-red-700 dark:text-red-300">Unable to load reports</p>
//       <p className="mt-1 text-sm text-red-600 dark:text-red-200">{reportsQuery.error instanceof Error ? reportsQuery.error.message : "Please check your connection and try again."}</p>
//       <button onClick={() => reportsQuery.refetch()} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Retry</button>
//     </div>;
//   }

//   // ── detail view: live report ──
//   if (selectedReport) {
//     const reportSchedules = schedules.filter((s) => s.saved_report_id === selectedReport.id);
//     const saved = selectedReport.id ? reports.find((r) => r.id === selectedReport.id) : undefined;
//     return (
//       <div className="space-y-5">
//         <ReportViewer
//           key={selectedReport.id ?? selectedReport.report_key}
//           report={selectedReport}
//           canEdit={!!saved && !saved.is_shared /* private reports in the list are always yours */}
//           isFavorite={isFavorite(selectedReport)}
//           onToggleFavorite={() => toggleFavoriteMutation.mutate({ id: selectedReport.id, report_key: selectedReport.report_key })}
//           onBack={() => setSelectedReport(null)}
//           onSaved={(r) => setSelectedReport(r)}
//         />

//         <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]">
//           <div className="mb-3 flex items-center justify-between">
//             <h2 className="font-semibold">Scheduled exports</h2>
//             {selectedReport.id && <button onClick={() => openSchedule(selectedReport)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Schedule export</button>}
//           </div>
//           {!selectedReport.id ? <p className="py-3 text-sm text-muted-foreground">Save this report to schedule automatic delivery.</p>
//             : reportSchedules.length === 0 ? <p className="py-3 text-sm text-muted-foreground">No scheduled exports for this report.</p>
//             : <div className="space-y-2">{reportSchedules.map((s) => (
//               <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 dark:border-slate-700">
//                 <div>
//                   <p className="text-sm font-medium">{s.frequency} · {s.format.toUpperCase()}</p>
//                   <p className="text-xs text-muted-foreground">{s.recipients.join(", ")} · {s.is_active ? "Active" : "Paused"} · Last run {formatDate(s.last_run_at)}</p>
//                 </div>
//                 <div className="flex gap-2">
//                   <button onClick={() => runScheduleMutation.mutate(s.id)} disabled={runScheduleMutation.isPending} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700">Send now</button>
//                   <button onClick={() => updateScheduleMutation.mutate({ id: s.id, body: { is_active: !s.is_active } })} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700">{s.is_active ? "Pause" : "Resume"}</button>
//                   <button onClick={() => deleteScheduleMutation.mutate(s.id)} className="rounded-lg border px-3 py-1.5 text-xs text-red-600 dark:border-slate-700">Delete</button>
//                 </div>
//               </div>))}</div>}
//         </section>

//         <ScheduleDialog open={!!scheduleReport} report={scheduleReport} frequency={scheduleFrequency} setFrequency={setScheduleFrequency}
//           date={scheduleDate} setDate={setScheduleDate} time={scheduleTime} setTime={setScheduleTime}
//           recipients={scheduleRecipients} setRecipients={setScheduleRecipients} format={scheduleFormat} setFormat={setScheduleFormat}
//           pending={scheduleMutation.isPending} onClose={() => setScheduleReport(null)} onSubmit={createSchedule} />
//         {toasts}
//       </div>
//     );
//   }

//   // ── list view ──
//   return (
//     <div className="space-y-5">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div className="flex items-center gap-3">
//           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"><FileBarChart2 className="h-6 w-6" /></div>
//           <div>
//             <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Reports</h1>
//             <p className="mt-0.5 text-sm text-muted-foreground">Live reports and saved reports{industryGroup ? ` · ${activeName}` : ""}.</p>
//           </div>
//         </div>
//         <div className="flex items-center gap-3">
//           <div className="rounded-lg border px-3 py-2 text-xs text-muted-foreground dark:border-slate-700">Export quota: {quota ? `${quota.remaining}/${quota.limit} remaining today` : "—"}</div>
//           <button onClick={() => { reportsQuery.refetch(); defsQuery.refetch(); favoritesQuery.refetch(); quotaQuery.refetch(); }} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm dark:border-slate-700"><RefreshCw className="h-4 w-4" />Refresh</button>
//         </div>
//       </div>

//       <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-[#0b1226] sm:flex-row sm:items-center sm:justify-between sm:p-4">
//         <div className="relative w-full sm:w-[245px]">
//           <button onClick={() => setFolderOpen((v) => !v)} className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
//             <span className="flex min-w-0 items-center gap-2"><Folder className="h-4 w-4 text-blue-600" /><span className="truncate">{folder}</span></span><ChevronDown className="h-4 w-4" />
//           </button>
//           {folderOpen && <>
//             <button aria-label="Close folder menu" className="fixed inset-0 z-20 cursor-default" onClick={() => setFolderOpen(false)} />
//             <div className="absolute left-0 top-full z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
//               {FOLDERS.map((item) => <button key={item} onClick={() => pickFolder(item)} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800">{item}</button>)}
//             </div>
//           </>}
//         </div>
//         <div className="relative w-full sm:max-w-sm">
//           <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//           <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search saved reports…" className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
//         </div>
//       </div>

//       {/* Live report categories */}
//       {showTiles && (
//         <section>
//           <h2 className="mb-2 font-semibold text-slate-900 dark:text-white">{folder === "Favorites" ? "Favorite reports" : "Start a report"}</h2>
//           {defsQuery.isError ? (
//             <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
//               Report types could not be loaded: {defsQuery.error instanceof Error ? defsQuery.error.message : "unknown error"}. Check that <code>GET {API}/definitions</code> returns 200.
//               <button onClick={() => defsQuery.refetch()} className="ml-2 font-semibold underline">Retry</button>
//             </div>
//           ) : tiles.length === 0 ? (
//             <p className="text-sm text-muted-foreground">{defsQuery.isLoading ? "Loading report types…" : "No favorite report types yet. Click the star on a report to add it here."}</p>
//           ) : (
//             <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
//               {tiles.map((d) => (
//                 <div key={d.key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-blue-300 dark:border-slate-800 dark:bg-[#0b1226]">
//                   <button onClick={() => openCategory(d.key)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
//                     <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"><FileBarChart2 className="h-4 w-4" /></span>
//                     <span className="truncate text-sm font-semibold">{d.label}</span>
//                   </button>
//                   <button aria-pressed={isFavorite({ report_key: d.key })} aria-label={`Favorite ${d.label}`} onClick={() => toggleFavoriteMutation.mutate({ report_key: d.key })} className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
//                     <Star className={`h-4 w-4 ${isFavorite({ report_key: d.key }) ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           )}
//         </section>
//       )}

//       {/* Saved reports */}
//       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
//         <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 dark:border-slate-800">
//           <div><h2 className="font-semibold text-slate-900 dark:text-white">Saved reports{folder !== "All Reports" ? ` · ${folder}` : ""}</h2><p className="mt-0.5 text-xs text-muted-foreground">{visibleReports.length} saved reports</p></div>
//           {readOnly && <span className="text-xs text-muted-foreground">Read-only. Restoring needs soft-delete on the backend.</span>}
//         </div>
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[1000px] text-left text-sm">
//             <thead><tr className="bg-slate-50 text-xs font-bold text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
//               <th className="px-5 py-3.5">Report name</th><th className="px-5 py-3.5">Type</th><th className="px-5 py-3.5">Created</th>
//               <th className="px-5 py-3.5">Updated</th><th className="px-5 py-3.5">Visibility</th>{!readOnly && <th className="px-5 py-3.5 text-right">Actions</th>}
//             </tr></thead>
//             <tbody>
//               {visibleReports.map((r) => (
//                 <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50">
//                   <td className="px-5 py-4">
//                     <div className="flex items-center gap-2">
//                       {!readOnly && <button aria-pressed={isFavorite(r)} aria-label={`Favorite ${r.name}`} onClick={() => toggleFavoriteMutation.mutate({ id: r.id, report_key: r.report_key })}><Star className={`h-4 w-4 ${isFavorite(r) ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} /></button>}
//                       {readOnly ? <span className="font-semibold">{r.name}</span> : <button onClick={() => openSaved(r)} className="font-semibold text-blue-600 hover:underline dark:text-blue-400">{r.name}</button>}
//                     </div>
//                   </td>
//                   <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{definitions.find((d) => d.key === r.report_key)?.label ?? r.report_key}</td>
//                   <td className="px-5 py-4 text-muted-foreground">{formatDate(r.created_at)}</td>
//                   <td className="px-5 py-4 text-muted-foreground">{formatDate(r.updated_at)}</td>
//                   <td className="px-5 py-4">{r.is_shared ? "Shared" : "Private"}</td>
//                   {!readOnly && (
//                     <td className="px-5 py-4 text-right">
//                       <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
//                         <button title="Run report" onClick={() => openSaved(r)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-slate-800"><Play className="h-3.5 w-3.5" />Run</button>
//                         {!r.is_shared && <button title="Rename or share" onClick={() => openEdit(r)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"><Pencil className="h-3.5 w-3.5" />Edit</button>}
//                         <div className="relative">
//                           <button title="Export" onClick={() => setMenuFor(menuFor === r.id ? null : r.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"><FileText className="h-3.5 w-3.5" />Export<ChevronDown className="h-3.5 w-3.5" /></button>
//                           {menuFor === r.id && <>
//                             <button aria-label="Close export menu" className="fixed inset-0 z-20 cursor-default" onClick={() => setMenuFor(null)} />
//                             <div className="absolute right-0 top-full z-30 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl dark:border-slate-700 dark:bg-slate-900">
//                               <button onClick={() => { setMenuFor(null); void exportSaved(r, "pdf"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><FileText className="h-4 w-4 text-red-500" />Export as PDF</button>
//                               <button onClick={() => { setMenuFor(null); void exportSaved(r, "csv"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><FileText className="h-4 w-4 text-emerald-600" />Export as CSV</button>
//                               <button onClick={() => { setMenuFor(null); void exportSaved(r, "xlsx"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><FileSpreadsheet className="h-4 w-4 text-emerald-600" />Export as Excel</button>
//                             </div>
//                           </>}
//                         </div>
//                         <button title="Schedule" onClick={() => { openSaved(r); openSchedule(r); }} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"><Clock3 className="h-3.5 w-3.5" />Schedule</button>
//                         {!r.is_shared && <button title="Delete report" onClick={() => { if (window.confirm(`Delete saved report "${r.name}"?`)) deleteMutation.mutate(r.id); }} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/30"><Trash2 className="h-3.5 w-3.5" />Delete</button>}
//                       </div>
//                     </td>
//                   )}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//         {visibleReports.length === 0 && (
//           <div className="flex min-h-40 flex-col items-center justify-center px-4 py-8 text-center">
//             <FileBarChart2 className="h-8 w-8 text-slate-300" />
//             <h3 className="mt-3 font-semibold">No saved reports here yet</h3>
//             <p className="mt-1 text-sm text-muted-foreground">{reports.length === 0 ? "Open a report above, set your filters and click Save report." : "Try another folder or search term."}</p>
//           </div>
//         )}
//         <div className="border-t px-4 py-3 text-xs text-muted-foreground dark:border-slate-800">Showing {visibleReports.length} of {reports.length} saved reports.</div>
//       </section>

//       {editReport && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
//           <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
//             <h2 className="text-lg font-bold">Edit saved report</h2>
//             <label className="block space-y-1 text-sm">Report name<input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
//             <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editShared} onChange={(e) => setEditShared(e.target.checked)} /> Share this report</label>
//             {editShared && <label className="block space-y-1 text-sm">Shared with roles (comma separated)<input value={editRoles} onChange={(e) => setEditRoles(e.target.value)} placeholder="admin, manager" className="w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>}
//             <div className="flex justify-end gap-2">
//               <button onClick={() => setEditReport(null)} className="rounded-lg border px-4 py-2 text-sm dark:border-slate-700">Cancel</button>
//               <button disabled={editName.trim().length < 2 || updateMutation.isPending} onClick={saveEdit} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Save changes</button>
//             </div>
//           </div>
//         </div>
//       )}

//       <ScheduleDialog open={!!scheduleReport} report={scheduleReport} frequency={scheduleFrequency} setFrequency={setScheduleFrequency}
//         date={scheduleDate} setDate={setScheduleDate} time={scheduleTime} setTime={setScheduleTime}
//         recipients={scheduleRecipients} setRecipients={setScheduleRecipients} format={scheduleFormat} setFormat={setScheduleFormat}
//         pending={scheduleMutation.isPending} onClose={() => setScheduleReport(null)} onSubmit={createSchedule} />
//       {toasts}
//     </div>
//   );
// }

// function ScheduleDialog({ open, report, frequency, setFrequency, date, setDate, time, setTime, recipients, setRecipients, format, setFormat, pending, onClose, onSubmit }: {
//   open: boolean; report: ReportConfig | null; frequency: ScheduledExport["frequency"]; setFrequency: (v: ScheduledExport["frequency"]) => void;
//   date: string; setDate: (v: string) => void; time: string; setTime: (v: string) => void; recipients: string; setRecipients: (v: string) => void;
//   format: ScheduledExport["format"]; setFormat: (v: ScheduledExport["format"]) => void; pending: boolean; onClose: () => void; onSubmit: () => void;
// }) {
//   if (!open || !report) return null;
//   const field = "w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950";
//   return (
//     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
//       <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
//         <h2 className="flex items-center gap-2 text-lg font-bold"><Clock3 className="h-5 w-5 text-blue-600" />Schedule report export</h2>
//         <p className="text-sm text-muted-foreground">{report.name}</p>
//         <label className="block space-y-1 text-sm">Frequency
//           <select value={frequency} onChange={(e) => setFrequency(e.target.value as ScheduledExport["frequency"])} className={field}>
//             <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option>
//           </select></label>
//         <div className="grid grid-cols-2 gap-3">
//           <label className="block space-y-1 text-sm">Start date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} /></label>
//           <label className="block space-y-1 text-sm">Start time<input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} /></label>
//         </div>
//         <label className="block space-y-1 text-sm">Recipients (comma separated)
//           <textarea rows={2} value={recipients} onChange={(e) => setRecipients(e.target.value)} placeholder="person@example.com, team@example.com" className={field} /></label>
//         <label className="block space-y-1 text-sm">Export format
//           <select value={format} onChange={(e) => setFormat(e.target.value as ScheduledExport["format"])} className={field}>
//             <option value="csv">CSV</option><option value="xlsx">Excel (.xlsx)</option><option value="pdf">PDF</option>
//           </select></label>
//         <div className="flex justify-end gap-2">
//           <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm dark:border-slate-700">Cancel</button>
//           <button disabled={pending || !recipients.trim()} onClick={onSubmit} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : "Create schedule"}</button>
//         </div>
//       </div>
//     </div>
//   );
// }











import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { defineRoute } from "@/lib/router-compat";
import { apiFetch, apiDownloadPost } from "@/lib/api";
import { useActiveIndustry } from "@/lib/active-industry";
import { useMemo, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/contexts/PermissionsContext";
import { useQuery, useMutation, useQueryClient } from "@/lib/react-data-client";
import {
  ChevronDown, Clock3, FileBarChart2, FileSpreadsheet, FileText, Folder, Pencil, Play, Plus,
  RefreshCw, Search, Star, Trash2,
} from "lucide-react";
import { ReportViewer, type ReportConfig } from "./report-viewer";

export const Route = defineRoute("/_authenticated/reports")({
  head: () => ({ meta: [{ title: "Reports — DigiCRM AI" }] }),
  component: ReportsPage,
});

type SavedReport = {
  id: number;
  tenant_id?: number | null;
  owner_id: number;
  name: string;
  report_key: string;
  filters: Record<string, unknown>;
  columns?: string[] | null;
  sort_by?: string | null;
  sort_dir: "asc" | "desc";
  is_shared: boolean;
  shared_with_roles?: string[] | null;
  created_at: string;
  updated_at?: string | null;
};

type ScheduledExport = {
  id: number;
  saved_report_id: number;
  format: "csv" | "xlsx" | "pdf";
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  start_date?: string | null;
  start_time: string;
  recipients: string[];
  max_records: number;
  is_active: boolean;
  last_run_at?: string | null;
  created_at: string;
};

type QuotaStatus = {
  date: string;
  used: number;
  limit: number;
  remaining: number;
  reset_at: string;
};

type Definition = {
  key: string;
  label: string;
  default_filters?: Record<string, unknown>;
};

type Favorite = {
  saved_report_id: number | null;
  report_key: string | null;
};

const API = "/api/v1/reports-module";

const FOLDER_TO_KEY: Record<string, string> = {
  "Account and contact reports": "accounts_contacts",
  "Deal reports": "deals",
  "Quote reports": "quotes",
  "Invoice reports": "invoices",
  "Meeting reports": "meetings",
};

const FOLDERS = [
  "All Reports",
  "My Reports",
  "Favorites",
  "Recently Viewed",
  ...Object.keys(FOLDER_TO_KEY),
];

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "") as T;
  } catch {
    return fallback;
  }
}

function ReportsPage() {
  const { activeGroup: industryGroup, activeName } = useActiveIndustry();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { role: permissionsRole } = usePermissions();

  const normalizeRole = (value: unknown) =>
    String(value ?? "")
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");

  const role =
    normalizeRole(permissionsRole) ||
    normalizeRole((user as any)?.role);

  const canSeeInvoices =
    role === "admin" || role === "super_admin";

  const isReportOwner = (report: SavedReport) =>
    Number((user as any)?.id) === report.owner_id;

  const [folder, setFolder] = useState("All Reports");
  const [folderOpen, setFolderOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] =
    useState<ReportConfig | null>(null);
  const [menuFor, setMenuFor] = useState<number | null>(null);

  const [recentlyViewedIds, setRecentlyViewedIds] =
    useState<number[]>(() =>
      readLocal("digicrm_report_recently_viewed", [])
    );

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [scheduleReport, setScheduleReport] =
    useState<ReportConfig | null>(null);
  const [scheduleFrequency, setScheduleFrequency] =
    useState<ScheduledExport["frequency"]>("weekly");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("08:00");
  const [scheduleRecipients, setScheduleRecipients] = useState("");
  const [scheduleFormat, setScheduleFormat] =
    useState<ScheduledExport["format"]>("xlsx");

  const [editReport, setEditReport] =
    useState<SavedReport | null>(null);
  const [editName, setEditName] = useState("");
  const [editShared, setEditShared] = useState(false);
  const [editRoles, setEditRoles] = useState("");

  const notify = (message: string) => {
    setNotice(message);
    setError("");
    window.setTimeout(() => setNotice(""), 3500);
  };

  const fail = (err: unknown) => {
    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong."
    );
    setNotice("");
  };

  // ── queries ──

  const reportsQuery = useQuery({
    queryKey: ["reports-module", "saved", industryGroup],
    queryFn: () =>
      apiFetch<SavedReport[]>(
        `${API}/saved?include_shared=true`
      ),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const defsQuery = useQuery({
    queryKey: ["reports-module", "definitions"],
    queryFn: () =>
      apiFetch<Definition[]>(`${API}/definitions`),
    staleTime: 300_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const favoritesQuery = useQuery({
    queryKey: ["reports-module", "favorites"],
    queryFn: () =>
      apiFetch<Favorite[]>(`${API}/favorites`),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const quotaQuery = useQuery({
    queryKey: ["reports-module", "quota"],
    queryFn: () =>
      apiFetch<QuotaStatus>(`${API}/quota/status`),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const scheduledQuery = useQuery({
    queryKey: ["reports-module", "scheduled"],
    queryFn: () =>
      apiFetch<ScheduledExport[]>(`${API}/scheduled`),
    enabled: !!selectedReport?.id,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const reports = reportsQuery.data ?? [];
  const definitions = defsQuery.data ?? [];
  const favorites = favoritesQuery.data ?? [];
  const schedules = scheduledQuery.data ?? [];
  const quota = quotaQuery.data;

  const isFavorite = (c: {
    id?: number;
    report_key: string;
  }) =>
    favorites.some((f) =>
      c.id
        ? f.saved_report_id === c.id
        : f.saved_report_id == null &&
          f.report_key === c.report_key
    );

  const availableDefinitions = definitions.filter(
    (d) =>
      d.key !== "campaigns" &&
      d.key !== "products" &&
      d.key !== "vendors" &&
      (d.key !== "invoices" || canSeeInvoices)
  );

  const folderItems = FOLDERS.filter(
    (item) =>
      item !== "Invoice reports" || canSeeInvoices
  );

  const tiles =
    folder === "Favorites"
      ? availableDefinitions.filter((d) =>
          isFavorite({ report_key: d.key })
        )
      : availableDefinitions;

  const visibleReports = useMemo(() => {
    const allowed = reports.filter(
      (r) =>
        r.report_key !== "invoices" || canSeeInvoices
    );

    let source: SavedReport[] = allowed;

    if (folder === "My Reports") {
      source = allowed.filter(
        (r) => r.owner_id === Number((user as any)?.id)
      );
    } else if (folder === "Favorites") {
      source = allowed.filter((r) =>
        favorites.some(
          (f) => f.saved_report_id === r.id
        )
      );
    } else if (folder === "Recently Viewed") {
      source = recentlyViewedIds
        .map((id) =>
          allowed.find((r) => r.id === id)
        )
        .filter(Boolean) as SavedReport[];
    }

    const q = search.trim().toLowerCase();

    return source.filter(
      (r) =>
        !q ||
        `${r.name} ${r.report_key}`
          .toLowerCase()
          .includes(q)
    );
  }, [
    reports,
    canSeeInvoices,
    user,
    folder,
    search,
    favorites,
    recentlyViewedIds,
  ]);

  const showTiles =
    folder === "All Reports" ||
    folder === "Favorites";

  const invalidate = async () => {
    await Promise.all(
      ["saved", "scheduled", "quota", "favorites"].map(
        (k) =>
          queryClient.invalidateQueries({
            queryKey: ["reports-module", k],
          })
      )
    );
  };

  // ── mutations ──

  const toggleFavoriteMutation = useMutation({
    mutationFn: (c: {
      id?: number;
      report_key: string;
    }) =>
      apiFetch<{ favorite: boolean }>(
        `${API}/favorites/toggle`,
        {
          method: "POST",
          body: JSON.stringify(
            c.id
              ? { saved_report_id: c.id }
              : { report_key: c.report_key }
          ),
        }
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["reports-module", "favorites"],
      }),
    onError: fail,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: Record<string, unknown>;
    }) =>
      apiFetch<SavedReport>(`${API}/saved/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    onSuccess: async () => {
      setEditReport(null);
      await invalidate();
      notify("Report settings updated.");
    },
    onError: fail,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ message: string; id: number }>(
        `${API}/saved/${id}`,
        { method: "DELETE" }
      ),
    onSuccess: async (_r, id) => {
      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }

      setRecentlyViewedIds((current) => {
        const next = current.filter(
          (item) => item !== id
        );

        localStorage.setItem(
          "digicrm_report_recently_viewed",
          JSON.stringify(next)
        );

        return next;
      });

      await invalidate();
      notify("Saved report deleted.");
    },
    onError: fail,
  });

  const scheduleMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiFetch<ScheduledExport>(`${API}/scheduled`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: async () => {
      setScheduleReport(null);
      setScheduleRecipients("");
      await invalidate();
      notify("Scheduled export created.");
    },
    onError: fail,
  });

  const updateScheduleMutation = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: Record<string, unknown>;
    }) =>
      apiFetch<ScheduledExport>(
        `${API}/scheduled/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      ),
    onSuccess: async () => {
      await invalidate();
      notify("Scheduled export updated.");
    },
    onError: fail,
  });

  const runScheduleMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ status: string }>(
        `${API}/scheduled/${id}/run-now`,
        { method: "POST" }
      ),
    onSuccess: async (result) => {
      await invalidate();
      notify(`Export ${result.status}.`);
    },
    onError: fail,
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ message: string; id: number }>(
        `${API}/scheduled/${id}`,
        { method: "DELETE" }
      ),
    onSuccess: async () => {
      await invalidate();
      notify("Scheduled export deleted.");
    },
    onError: fail,
  });

  // ── actions ──

  const openCategory = (key: string) => {
    if (key === "invoices" && !canSeeInvoices) {
      setError(
        "Only Admin and Super Admin can access invoice reports."
      );
      return;
    }

    const d = availableDefinitions.find(
      (x) => x.key === key
    );

    if (!d) {
      setError(
        "Report definitions have not loaded. Check that GET /api/v1/reports-module/definitions returns 200."
      );
      return;
    }

    setSelectedReport({
      name: d.label,
      report_key: d.key,
      filters: d.default_filters ?? {},
      sort_dir: "desc",
    });
  };

  const openSaved = (r: SavedReport) => {
    const next = [
      r.id,
      ...recentlyViewedIds.filter(
        (id) => id !== r.id
      ),
    ].slice(0, 30);

    setRecentlyViewedIds(next);

    localStorage.setItem(
      "digicrm_report_recently_viewed",
      JSON.stringify(next)
    );

    setSelectedReport(r);
  };

  const pickFolder = (item: string) => {
    setFolderOpen(false);

    const key = FOLDER_TO_KEY[item];

    if (key) {
      openCategory(key);
    } else {
      setFolder(item);
    }
  };

  const exportSaved = async (
    r: SavedReport,
    format: "csv" | "xlsx" | "pdf"
  ) => {
    try {
      await apiDownloadPost(
        `${API}/export`,
        {
          report_key: r.report_key,
          filters: r.filters ?? {},
          columns: r.columns ?? null,
          sort_by: r.sort_by ?? null,
          sort_dir: r.sort_dir,
          page: 1,
          page_size: 25,
          format,
          max_records: 5000,
        },
        `${r.report_key}.${format}`
      );

      await quotaQuery.refetch();
      notify(`${format.toUpperCase()} downloaded.`);
    } catch (e) {
      fail(e);
    }
  };

  const openEdit = (r: SavedReport) => {
    setEditReport(r);
    setEditName(r.name);
    setEditShared(r.is_shared);
    setEditRoles(
      (r.shared_with_roles ?? []).join(", ")
    );
  };

  const saveEdit = () => {
    if (!editReport) return;

    updateMutation.mutate({
      id: editReport.id,
      body: {
        name: editName.trim(),
        is_shared: editShared,
        shared_with_roles: editShared
          ? editRoles
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
          : [],
      },
    });
  };

  const openSchedule = (r: ReportConfig) => {
    setScheduleReport(r);
    setScheduleRecipients("");
    setScheduleFrequency("weekly");
    setScheduleFormat("xlsx");
    setScheduleDate("");
    setScheduleTime("08:00");
  };

  const createSchedule = () => {
    if (!scheduleReport?.id) return;

    const recipients = scheduleRecipients
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    if (!recipients.length) {
      setError("Enter at least one recipient email.");
      return;
    }

    scheduleMutation.mutate({
      saved_report_id: scheduleReport.id,
      format: scheduleFormat,
      frequency: scheduleFrequency,
      start_date: scheduleDate || null,
      start_time: scheduleTime,
      recipients,
      max_records: 2000,
      is_active: true,
    });
  };

  const toasts = (
    <>
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="fixed bottom-5 right-5 z-50 max-w-md rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 shadow-xl dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </div>
      )}
    </>
  );

  // ── loading / error for the saved list ──

  if (
    !selectedReport &&
    reportsQuery.isLoading &&
    !reportsQuery.data
  ) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <RefreshCw className="h-4 w-4 animate-spin" />
          Loading reports…
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse border-b border-slate-100 bg-slate-50/70 last:border-0 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      </div>
    );
  }

  if (
    !selectedReport &&
    reportsQuery.isError &&
    !reportsQuery.data
  ) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/60 dark:bg-red-950/20">
        <p className="font-semibold text-red-700 dark:text-red-300">
          Unable to load reports
        </p>

        <p className="mt-1 text-sm text-red-600 dark:text-red-200">
          {reportsQuery.error instanceof Error
            ? reportsQuery.error.message
            : "Please check your connection and try again."}
        </p>

        <button
          onClick={() => reportsQuery.refetch()}
          className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  // ── detail view: live report ──

  if (selectedReport) {
    const reportSchedules = schedules.filter(
      (s) => s.saved_report_id === selectedReport.id
    );

    const saved = selectedReport.id
      ? reports.find((r) => r.id === selectedReport.id)
      : undefined;

    return (
      <div className="space-y-5">
        <ReportViewer
          key={selectedReport.id ?? selectedReport.report_key}
          report={selectedReport}
          canEdit={!!saved && isReportOwner(saved)}
          isFavorite={isFavorite(selectedReport)}
          onToggleFavorite={() =>
            toggleFavoriteMutation.mutate({
              id: selectedReport.id,
              report_key: selectedReport.report_key,
            })
          }
          onBack={() => setSelectedReport(null)}
          onSaved={(r) => setSelectedReport(r)}
        />

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1226]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">
              Scheduled exports
            </h2>

            {selectedReport.id && (
              <button
                onClick={() => openSchedule(selectedReport)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                Schedule export
              </button>
            )}
          </div>

          {!selectedReport.id ? (
            <p className="py-3 text-sm text-muted-foreground">
              Save this report to schedule automatic delivery.
            </p>
          ) : reportSchedules.length === 0 ? (
            <p className="py-3 text-sm text-muted-foreground">
              No scheduled exports for this report.
            </p>
          ) : (
            <div className="space-y-2">
              {reportSchedules.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 dark:border-slate-700"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {s.frequency} · {s.format.toUpperCase()}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {s.recipients.join(", ")} ·{" "}
                      {s.is_active ? "Active" : "Paused"} · Last run{" "}
                      {formatDate(s.last_run_at)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        runScheduleMutation.mutate(s.id)
                      }
                      disabled={runScheduleMutation.isPending}
                      className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700"
                    >
                      Send now
                    </button>

                    <button
                      onClick={() =>
                        updateScheduleMutation.mutate({
                          id: s.id,
                          body: { is_active: !s.is_active },
                        })
                      }
                      className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700"
                    >
                      {s.is_active ? "Pause" : "Resume"}
                    </button>

                    <button
                      onClick={() =>
                        deleteScheduleMutation.mutate(s.id)
                      }
                      className="rounded-lg border px-3 py-1.5 text-xs text-red-600 dark:border-slate-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <ScheduleDialog
          open={!!scheduleReport}
          report={scheduleReport}
          frequency={scheduleFrequency}
          setFrequency={setScheduleFrequency}
          date={scheduleDate}
          setDate={setScheduleDate}
          time={scheduleTime}
          setTime={setScheduleTime}
          recipients={scheduleRecipients}
          setRecipients={setScheduleRecipients}
          format={scheduleFormat}
          setFormat={setScheduleFormat}
          pending={scheduleMutation.isPending}
          onClose={() => setScheduleReport(null)}
          onSubmit={createSchedule}
        />

        {toasts}
      </div>
    );
  }

  // ── list view ──

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <FileBarChart2 className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Reports
            </h1>

            <p className="mt-0.5 text-sm text-muted-foreground">
              Live reports and saved reports
              {industryGroup ? ` · ${activeName}` : ""}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border px-3 py-2 text-xs text-muted-foreground dark:border-slate-700">
            Export quota:{" "}
            {quota
              ? `${quota.remaining}/${quota.limit} remaining today`
              : "—"}
          </div>

          <button
            onClick={() => {
              reportsQuery.refetch();
              defsQuery.refetch();
              favoritesQuery.refetch();
              quotaQuery.refetch();
            }}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm dark:border-slate-700"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-[#0b1226] sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="relative w-full sm:w-[245px]">
          <button
            onClick={() => setFolderOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Folder className="h-4 w-4 text-blue-600" />
              <span className="truncate">{folder}</span>
            </span>

            <ChevronDown className="h-4 w-4" />
          </button>

          {folderOpen && (
            <>
              <button
                aria-label="Close folder menu"
                className="fixed inset-0 z-20 cursor-default"
                onClick={() => setFolderOpen(false)}
              />

              <div className="absolute left-0 top-full z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {folderItems.map((item) => (
                  <button
                    key={item}
                    onClick={() => pickFolder(item)}
                    className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved reports…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Live report categories */}

      {showTiles && (
        <section>
          <h2 className="mb-2 font-semibold text-slate-900 dark:text-white">
            {folder === "Favorites"
              ? "Favorite reports"
              : "Start a report"}
          </h2>

          {defsQuery.isError ? (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
            >
              Report types could not be loaded:{" "}
              {defsQuery.error instanceof Error
                ? defsQuery.error.message
                : "unknown error"}
              . Check that{" "}
              <code>GET {API}/definitions</code> returns 200.

              <button
                onClick={() => defsQuery.refetch()}
                className="ml-2 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : tiles.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {defsQuery.isLoading
                ? "Loading report types…"
                : "No favorite report types yet. Click the star on a report to add it here."}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {tiles.map((d) => (
                <div
                  key={d.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-blue-300 dark:border-slate-800 dark:bg-[#0b1226]"
                >
                  <button
                    onClick={() => openCategory(d.key)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <FileBarChart2 className="h-4 w-4" />
                    </span>

                    <span className="truncate text-sm font-semibold">
                      {d.label}
                    </span>
                  </button>

                  <button
                    aria-pressed={isFavorite({
                      report_key: d.key,
                    })}
                    aria-label={`Favorite ${d.label}`}
                    onClick={() =>
                      toggleFavoriteMutation.mutate({
                        report_key: d.key,
                      })
                    }
                    className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        isFavorite({ report_key: d.key })
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-400"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved reports */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Saved reports
              {folder !== "All Reports" ? ` · ${folder}` : ""}
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {visibleReports.length} saved reports
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="crm-table w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                <th className="px-5 py-3.5">Report name</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Created</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleReports.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-slate-100 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        aria-pressed={isFavorite(r)}
                        aria-label={`Favorite ${r.name}`}
                        onClick={() =>
                          toggleFavoriteMutation.mutate({
                            id: r.id,
                            report_key: r.report_key,
                          })
                        }
                      >
                        <Star
                          className={`h-4 w-4 ${
                            isFavorite(r)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-400"
                          }`}
                        />
                      </button>

                      <button
                        onClick={() => openSaved(r)}
                        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {r.name}
                      </button>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {definitions.find(
                      (d) => d.key === r.report_key
                    )?.label ?? r.report_key}
                  </td>

                  <td className="px-5 py-4 text-muted-foreground">
                    {formatDate(r.created_at)}
                  </td>

                  <td className="px-5 py-4 text-muted-foreground">
                    {formatDate(r.updated_at)}
                  </td>

                  <td className="px-5 py-4">
                    {r.is_shared ? "Shared" : "Private"}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        title="Run report"
                        onClick={() => openSaved(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Run
                      </button>

                      {isReportOwner(r) && (
                        <button
                          title="Rename or share"
                          onClick={() => openEdit(r)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      )}

                      <div className="relative">
                        <button
                          title="Export"
                          onClick={() =>
                            setMenuFor(
                              menuFor === r.id ? null : r.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Export
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>

                        {menuFor === r.id && (
                          <>
                            <button
                              aria-label="Close export menu"
                              className="fixed inset-0 z-20 cursor-default"
                              onClick={() => setMenuFor(null)}
                            />

                            <div className="absolute right-0 top-full z-30 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl dark:border-slate-700 dark:bg-slate-900">
                              <button
                                onClick={() => {
                                  setMenuFor(null);
                                  void exportSaved(r, "pdf");
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <FileText className="h-4 w-4 text-red-500" />
                                Export as PDF
                              </button>

                              <button
                                onClick={() => {
                                  setMenuFor(null);
                                  void exportSaved(r, "csv");
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <FileText className="h-4 w-4 text-emerald-600" />
                                Export as CSV
                              </button>

                              <button
                                onClick={() => {
                                  setMenuFor(null);
                                  void exportSaved(r, "xlsx");
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                                Export as Excel
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      <button
                        title="Schedule"
                        onClick={() => {
                          openSaved(r);
                          openSchedule(r);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Clock3 className="h-3.5 w-3.5" />
                        Schedule
                      </button>

                      {isReportOwner(r) && (
                        <button
                          title="Delete report"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete saved report "${r.name}"?`
                              )
                            ) {
                              deleteMutation.mutate(r.id);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {visibleReports.length === 0 && (
          <div className="flex min-h-40 flex-col items-center justify-center px-4 py-8 text-center">
            <FileBarChart2 className="h-8 w-8 text-slate-300" />

            <h3 className="mt-3 font-semibold">
              No saved reports here yet
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {reports.length === 0
                ? "Open a report above, set your filters and click Save report."
                : "Try another folder or search term."}
            </p>
          </div>
        )}

        <div className="border-t px-4 py-3 text-xs text-muted-foreground dark:border-slate-800">
          Showing {visibleReports.length} of {reports.length} saved reports.
        </div>
      </section>

      {editReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <h2 className="text-lg font-bold">
              Edit saved report
            </h2>

            <label className="block space-y-1 text-sm">
              Report name
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editShared}
                onChange={(e) => setEditShared(e.target.checked)}
              />
              Share this report
            </label>

            {editShared && (
              <label className="block space-y-1 text-sm">
                Shared with roles (comma separated)
                <input
                  value={editRoles}
                  onChange={(e) => setEditRoles(e.target.value)}
                  placeholder="admin, manager"
                  className="w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditReport(null)}
                className="rounded-lg border px-4 py-2 text-sm dark:border-slate-700"
              >
                Cancel
              </button>

              <button
                disabled={
                  editName.trim().length < 2 ||
                  updateMutation.isPending
                }
                onClick={saveEdit}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      <ScheduleDialog
        open={!!scheduleReport}
        report={scheduleReport}
        frequency={scheduleFrequency}
        setFrequency={setScheduleFrequency}
        date={scheduleDate}
        setDate={setScheduleDate}
        time={scheduleTime}
        setTime={setScheduleTime}
        recipients={scheduleRecipients}
        setRecipients={setScheduleRecipients}
        format={scheduleFormat}
        setFormat={setScheduleFormat}
        pending={scheduleMutation.isPending}
        onClose={() => setScheduleReport(null)}
        onSubmit={createSchedule}
      />

      {toasts}
    </div>
  );
}

function ScheduleDialog({
  open,
  report,
  frequency,
  setFrequency,
  date,
  setDate,
  time,
  setTime,
  recipients,
  setRecipients,
  format,
  setFormat,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  report: ReportConfig | null;
  frequency: ScheduledExport["frequency"];
  setFrequency: (v: ScheduledExport["frequency"]) => void;
  date: string;
  setDate: (v: string) => void;
  time: string;
  setTime: (v: string) => void;
  recipients: string;
  setRecipients: (v: string) => void;
  format: ScheduledExport["format"];
  setFormat: (v: ScheduledExport["format"]) => void;
  pending: boolean;
  onClose: () => void;
  onSubmit: () => void;
}) {
  if (!open || !report) return null;

  const field =
    "w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-950";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Clock3 className="h-5 w-5 text-blue-600" />
          Schedule report export
        </h2>

        <p className="text-sm text-muted-foreground">
          {report.name}
        </p>

        <label className="block space-y-1 text-sm">
          Frequency
          <SearchableNativeSelect
            value={frequency}
            onChange={(e) =>
              setFrequency(
                e.target.value as ScheduledExport["frequency"]
              )
            }
            className={field}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </SearchableNativeSelect>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-sm">
            Start date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={field}
            />
          </label>

          <label className="block space-y-1 text-sm">
            Start time
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={field}
            />
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          Recipients (comma separated)
          <textarea
            rows={2}
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            placeholder="person@example.com, team@example.com"
            className={field}
          />
        </label>

        <label className="block space-y-1 text-sm">
          Export format
          <SearchableNativeSelect
            value={format}
            onChange={(e) =>
              setFormat(
                e.target.value as ScheduledExport["format"]
              )
            }
            className={field}
          >
            <option value="csv">CSV</option>
            <option value="xlsx">Excel (.xlsx)</option>
            <option value="pdf">PDF</option>
          </SearchableNativeSelect>
        </label>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm dark:border-slate-700"
          >
            Cancel
          </button>

          <button
            disabled={pending || !recipients.trim()}
            onClick={onSubmit}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Saving…" : "Create schedule"}
          </button>
        </div>
      </div>
    </div>
  );
}
