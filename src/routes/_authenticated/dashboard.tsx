
// // src/routes/_authenticated/dashboard.tsx
// import { defineRoute } from "@/lib/router-compat";
// import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
// import { useAuth } from "@/hooks/use-auth";
// import { activeTenantId } from "@/lib/tenant-context";
// import { Input } from "@/components/ui/input";
// import { apiFetch } from "@/lib/api";

// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";

// import {
//   Users, TrendingUp, Target, FileText, CheckCircle2, Coins, Award,
//   ArrowUpRight, ArrowDownRight, GripVertical, EyeOff, Eye, RotateCcw,
//   Settings2, Handshake, PieChart as PieChartIcon, Filter, Landmark,
//   Sparkles, CheckSquare, ChevronRight, CalendarDays, Lightbulb, Pencil, Check, X,
// } from "lucide-react";

// import {
//   PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
// } from "recharts";

// import { useEffect, useMemo, useState } from "react";

// import { useRealtimeTable } from "@/lib/use-realtime-table";
// import { useCurrency } from "@/hooks/use-currency";

// import {
//   DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent,
// } from "@dnd-kit/core";

// import {
//   SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, horizontalListSortingStrategy,
// } from "@dnd-kit/sortable";

// import { CSS } from "@dnd-kit/utilities";
// import { Link } from "@/lib/router-compat";
// import { toast } from "sonner";

// export const Route = defineRoute("/_authenticated/dashboard")({
//   head: () => ({
//     meta: [{ title: "Dashboard — DigiCRM AI" }],
//   }),
//   component: Dashboard,
// });

// /* =========================================================
//    TYPES
// ========================================================= */

// type KpiData = {
//   totalLeads: number;
//   qualified: number;
//   openDeals: number;
//   won: number;
//   lost: number;
//   revenue: number;
//   pipelineValue: number;
//   avgDealSize: number;
//   conversionRate: number;
//   tasksToday: number;
//   upcomingMeetings: number;
//   applications: number;
//   approvalRate: number;
//   disbursed: number;
//   commission: number;
//   leadsChange?: number;
//   applicationsChange?: number;
//   approvedChange?: number;
//   disbursedChange?: number;
//   commissionChange?: number;
// };

// type RevenueItem = { label: string; revenue: number; deals?: number; };
// type SourceItem = { name: string; value: number; };
// type FunnelItem = { stage: string; value: number; };
// type LenderItem = { name: string; value: number; percent?: number; };
// type LoanTypeItem = { name: string; value: number; };
// type PerformerItem = { name: string; revenue: number; deals?: number; source?: string; lead_count?: number; commission?: number; };
// type ApplicationItem = { id: string; applicant: string; loanType: string; amount: number; lender: string; status: string; agent: string; updated?: string; };
// type TaskItem = { id: string | number; title: string; badge?: string; due?: string; done: boolean; };

// type DashboardStatsResponse = {
//   total_leads?: number;
//   qualified?: number;
//   open_deals?: number;
//   won?: number;
//   lost?: number;
//   revenue?: number;
//   pipeline_value?: number;
//   avg_deal_size?: number;
//   conversion_rate?: number;
//   tasks_today?: number;
//   applications?: number;
//   disbursed?: number;
//   commission_earned?: number;
//   commission?: number;
//   leads_change?: number;
//   applications_change?: number;
//   approved_change?: number;
//   disbursed_change?: number;
//   commission_change?: number;
// };

// type Filters = {
//   days: string;
// };

// /* =========================================================
//    API HELPERS
// ========================================================= */

// function numberValue(value: unknown): number {
//   const n = Number(value);
//   return Number.isFinite(n) ? n : 0;
// }

// function optNumber(value: unknown): number | undefined {
//   if (value === null || value === undefined || value === "") return undefined;
//   const n = Number(value);
//   return Number.isFinite(n) ? n : undefined;
// }

// function stringValue(value: unknown, fallback = ""): string {
//   if (value === null || value === undefined) return fallback;
//   return String(value);
// }

// function extractArray<T = any>(response: any): T[] {
//   if (Array.isArray(response)) return response;
//   if (Array.isArray(response?.data)) return response.data;
//   if (Array.isArray(response?.results)) return response.results;
//   if (Array.isArray(response?.items)) return response.items;
//   return [];
// }

// function withParams(path: string, f: Filters) {
//   const p = new URLSearchParams();
//   if (f.days) p.set("days", f.days);
//   const q = p.toString();
//   return q ? `${path}?${q}` : path;
// }

// /* =========================================================
//    FETCHERS
// ========================================================= */

// async function fetchKpis(f: Filters): Promise<KpiData> {
//   const data = await apiFetch<DashboardStatsResponse>(withParams("/api/v1/dashboard/stats", f));
//   const won = numberValue(data.won);
//   const openDeals = numberValue(data.open_deals);
//   const lost = numberValue(data.lost);
//   const conversionRate = numberValue(data.conversion_rate);
//   const applications = data.applications !== undefined ? numberValue(data.applications) : openDeals + won + lost;

//   return {
//     totalLeads: numberValue(data.total_leads),
//     qualified: numberValue(data.qualified),
//     openDeals,
//     won,
//     lost,
//     revenue: numberValue(data.revenue),
//     pipelineValue: numberValue(data.pipeline_value),
//     avgDealSize: numberValue(data.avg_deal_size),
//     conversionRate,
//     tasksToday: numberValue(data.tasks_today),
//     upcomingMeetings: 0,
//     applications,
//     approvalRate: applications > 0 ? (won / applications) * 100 : conversionRate,
//     disbursed: data.disbursed !== undefined ? numberValue(data.disbursed) : numberValue(data.revenue),
//     commission: numberValue(data.commission_earned ?? data.commission),
//     leadsChange: optNumber(data.leads_change),
//     applicationsChange: optNumber(data.applications_change),
//     approvedChange: optNumber(data.approved_change),
//     disbursedChange: optNumber(data.disbursed_change),
//     commissionChange: optNumber(data.commission_change),
//   };
// }

// async function fetchMonthlyRevenue(f: Filters): Promise<RevenueItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/revenue-chart", f));
//   const rows = extractArray<any>(response);
//   return rows.map((item, index) => ({
//     label: stringValue(item.label ?? item.month ?? item.month_name ?? item.period ?? item.name, `Month ${index + 1}`),
//     revenue: numberValue(item.revenue ?? item.amount ?? item.value ?? item.total_revenue),
//     deals: item.deals !== undefined ? numberValue(item.deals) : item.deal_count !== undefined ? numberValue(item.deal_count) : undefined,
//   }));
// }

// async function fetchSources(f: Filters): Promise<SourceItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/lead-sources", f));
//   const rows = extractArray<any>(response);
//   return rows.map((item) => ({
//     name: stringValue(item.name ?? item.source ?? item.label, "Unknown"),
//     value: numberValue(item.value ?? item.count ?? item.lead_count ?? item.total),
//   }));
// }

// async function fetchFunnel(f: Filters): Promise<FunnelItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/funnel", f));
//   const rows: any[] = Array.isArray(response?.stages) ? response.stages : extractArray<any>(response);
//   return rows.map((item) => ({
//     stage: stringValue(item.label ?? item.stage ?? item.name, "Unknown"),
//     value: numberValue(item.count ?? item.value ?? item.lead_count ?? item.total),
//   }));
// }

// async function fetchTopPerformers(f: Filters): Promise<PerformerItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/top-performers", f));
//   let rows: any[] = [];
//   if (Array.isArray(response)) rows = response;
//   else if (Array.isArray(response?.top_owners)) rows = response.top_owners;
//   else if (Array.isArray(response?.performers)) rows = response.performers;
//   else if (Array.isArray(response?.top_performers)) rows = response.top_performers;
//   else if (Array.isArray(response?.owners)) rows = response.owners;
//   else rows = extractArray(response);

//   return rows.map((item, index) => ({
//     name: stringValue(item.owner ?? item.name ?? item.owner_name ?? item.user_name ?? item.full_name ?? item.source, `Performer ${index + 1}`),
//     revenue: numberValue(item.revenue ?? item.total_revenue ?? item.amount ?? item.value),
//     deals: item.deals !== undefined ? numberValue(item.deals) : item.deal_count !== undefined ? numberValue(item.deal_count) : undefined,
//     source: item.source ?? item.source_name,
//     lead_count: item.lead_count !== undefined ? numberValue(item.lead_count) : item.leads !== undefined ? numberValue(item.leads) : item.count !== undefined ? numberValue(item.count) : undefined,
//     commission: optNumber(item.commission ?? item.commission_earned),
//   }));
// }

// async function fetchLenders(f: Filters): Promise<LenderItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/top-lenders", f));
//   return extractArray<any>(response).map((item) => ({
//     name: stringValue(item.name ?? item.lender ?? item.label, "Unknown"),
//     value: numberValue(item.value ?? item.disbursed ?? item.amount ?? item.revenue ?? item.total),
//     percent: optNumber(item.percent ?? item.share),
//   }));
// }

// async function fetchLoanTypes(f: Filters): Promise<LoanTypeItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/loan-types", f));
//   return extractArray<any>(response).map((item) => ({
//     name: stringValue(item.name ?? item.loan_type ?? item.type ?? item.label, "Other"),
//     value: numberValue(item.value ?? item.disbursed ?? item.amount ?? item.count ?? item.total),
//   }));
// }

// async function fetchRecentApplications(f: Filters): Promise<ApplicationItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/recent-applications", f));
//   return extractArray<any>(response).map((item, index) => ({
//     id: stringValue(item.app_id ?? item.reference ?? item.id, `APP-${index + 1}`),
//     applicant: stringValue(item.applicant ?? item.applicant_name ?? item.customer ?? item.name, "—"),
//     loanType: stringValue(item.loan_type ?? item.type, "—"),
//     amount: numberValue(item.amount ?? item.loan_amount ?? item.value),
//     lender: stringValue(item.lender ?? item.lender_name, "—"),
//     status: stringValue(item.status, "—"),
//     agent: stringValue(item.dsa ?? item.agent ?? item.owner ?? item.owner_name, "—"),
//     updated: item.updated_at ?? item.created_at ?? item.updated,
//   }));
// }

// async function fetchTasks(f: Filters): Promise<TaskItem[]> {
//   const response = await apiFetch<any>(withParams("/api/v1/dashboard/tasks", f));
//   return extractArray<any>(response).map((item, index) => ({
//     id: item.id ?? index,
//     title: stringValue(item.title ?? item.name ?? item.description, "Task"),
//     badge: item.badge ?? item.label,
//     due: item.due ?? item.due_date ?? item.due_at,
//     done: Boolean(item.done ?? item.completed),
//   }));
// }

// /* =========================================================
//    DESIGN TOKENS
// ========================================================= */

// const CHART_RAW = ["#3b82f6", "#10b981", "#f97316", "#8b5cf6", "#ef4444"];
// const FUNNEL_COLORS = ["#2563eb", "#14b8a6", "#8b5cf6", "#f97316", "#22c55e", "#ef4444"];
// const DONUT_COLORS = ["#3b82f6", "#14b8a6", "#8b5cf6", "#f97316", "#94a3b8"];

// type Tone = "blue" | "green" | "orange" | "purple" | "red" | "amber" | "cyan";

// const TONES: Record<Tone, { card: string; soft: string; solid: string; text: string }> = {
//   blue: { card: "border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-blue-500/[0.03] to-transparent", soft: "bg-blue-500/15 text-blue-500", solid: "bg-blue-500 text-white", text: "text-blue-500" },
//   green: { card: "border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-emerald-500/[0.03] to-transparent", soft: "bg-emerald-500/15 text-emerald-500", solid: "bg-emerald-500 text-white", text: "text-emerald-500" },
//   orange: { card: "border-orange-500/20 bg-gradient-to-br from-orange-500/10 via-orange-500/[0.03] to-transparent", soft: "bg-orange-500/15 text-orange-500", solid: "bg-orange-500 text-white", text: "text-orange-500" },
//   purple: { card: "border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-violet-500/[0.03] to-transparent", soft: "bg-violet-500/15 text-violet-500", solid: "bg-violet-500 text-white", text: "text-violet-500" },
//   red: { card: "border-red-500/20 bg-gradient-to-br from-red-500/10 via-red-500/[0.03] to-transparent", soft: "bg-red-500/15 text-red-500", solid: "bg-red-500 text-white", text: "text-red-500" },
//   amber: { card: "border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-amber-500/[0.03] to-transparent", soft: "bg-amber-500/15 text-amber-500", solid: "bg-amber-500 text-white", text: "text-amber-500" },
//   cyan: { card: "border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-cyan-500/[0.03] to-transparent", soft: "bg-cyan-500/15 text-cyan-500", solid: "bg-cyan-500 text-white", text: "text-cyan-500" },
// };

// const PANEL = "rounded-2xl border border-border/60 bg-card shadow-sm";
// const AVATAR_TONES = ["bg-blue-500/15 text-blue-600 dark:text-blue-400", "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", "bg-orange-500/15 text-orange-600 dark:text-orange-400", "bg-violet-500/15 text-violet-600 dark:text-violet-400", "bg-rose-500/15 text-rose-600 dark:text-rose-400", "bg-amber-500/15 text-amber-600 dark:text-amber-400"];

// function avatarTone(name: string) {
//   let h = 0;
//   for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
//   return AVATAR_TONES[h % AVATAR_TONES.length];
// }

// function initials(name: string) {
//   const parts = name.trim().split(/\s+/).filter(Boolean);
//   if (parts.length === 0) return "?";
//   if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
//   return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
// }

// const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)", boxShadow: "0 8px 24px -8px rgb(0 0 0 / 0.25)" };
// const SELECT_CLASS = "h-10 rounded-xl border border-border/60 bg-card px-3 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// /* =========================================================
//    FORMATTERS
// ========================================================= */

// type Money = { format: (n: number | string | null | undefined) => string; compact: (n: number | string | null | undefined) => string; };

// function formatStage(stage: string) { return stage.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()); }

// function timeAgo(value?: string) {
//   if (!value) return "—";
//   const t = new Date(value).getTime();
//   if (!Number.isFinite(t)) return "—";
//   const m = Math.floor((Date.now() - t) / 60000);
//   if (m < 1) return "just now";
//   if (m < 60) return `${m} min ago`;
//   const h = Math.floor(m / 60);
//   if (h < 24) return `${h} hrs ago`;
//   return `${Math.floor(h / 24)} days ago`;
// }

// function statusClass(status: string) {
//   const s = status.toLowerCase();
//   if (s.includes("approv") || s.includes("disburs")) return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400";
//   if (s.includes("review")) return "bg-blue-500/15 text-blue-600 dark:text-blue-400";
//   if (s.includes("document")) return "bg-amber-500/15 text-amber-600 dark:text-amber-400";
//   if (s.includes("progress")) return "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400";
//   if (s.includes("reject") || s.includes("declin") || s.includes("lost")) return "bg-red-500/15 text-red-600 dark:text-red-400";
//   return "bg-muted text-muted-foreground";
// }

// /* =========================================================
//    SECTION HEADER
// ========================================================= */

// function SectionTitle({ icon: Icon, title, subtitle, tone = "blue" }: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle?: string; tone?: Tone; }) {
//   return (
//     <div className="flex items-center gap-3">
//       <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${TONES[tone].soft}`}><Icon className="h-4 w-4" /></div>
//       <CardTitle className="text-base font-semibold">{title}{subtitle && <span className="ml-1.5 text-sm font-normal text-muted-foreground">{subtitle}</span>}</CardTitle>
//     </div>
//   );
// }

// function ViewAll({ to }: { to: string }) { return <Link to={to} className="text-xs font-medium text-blue-500 hover:underline">View All</Link>; }
// function EmptyState({ text }: { text: string }) { return <div className="h-full min-h-32 flex items-center justify-center text-sm text-muted-foreground text-center py-8">{text}</div>; }

// /* =========================================================
//    KPI CARD
// ========================================================= */

// function KpiCard({ title, value, hint, icon: Icon, change, tone = "blue", solid = false }: { title: string; value: string; hint?: string; icon: React.ComponentType<{ className?: string }>; change?: number; tone?: Tone; solid?: boolean; }) {
//   const t = TONES[tone];
//   const up = (change ?? 0) >= 0;
//   return (
//     <div className={`rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg ${t.card}`}>
//       <div className="flex items-center gap-3">
//         <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${solid ? t.solid : t.soft}`}><Icon className="h-5 w-5" /></div>
//         <div className="min-w-0 flex-1">
//           <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">{title}</p>
//           <div className="mt-0.5 flex items-center justify-between gap-2">
//             <p className="text-2xl font-bold truncate" style={{ fontFamily: "var(--font-display)" }}>{value}</p>
//             {change !== undefined && (
//               <span className={`flex items-center gap-0.5 text-xs font-medium shrink-0 ${up ? "text-emerald-500" : "text-red-500"}`}>
//                 {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
//                 {Math.abs(change).toFixed(1)}%
//               </span>
//             )}
//           </div>
//           {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
//         </div>
//       </div>
//     </div>
//   );
// }

// /* =========================================================
//    KPI WIDGETS
// ========================================================= */

// type KpiSpec = { id: string; title: string; get: (k: KpiData | undefined, m: Money) => string; hint?: (k: KpiData | undefined) => string; change?: (k: KpiData | undefined) => number | undefined; icon: any; tone: Tone; solid?: boolean; to?: string; search?: Record<string, string>; };

// const KPI_WIDGETS: KpiSpec[] = [
//   { id: "totalLeads", title: "Total Leads", get: (k) => String(k?.totalLeads ?? 0), change: (k) => k?.leadsChange, icon: Users, tone: "blue", to: "/leads" },
//   { id: "applications", title: "Applications", get: (k) => String(k?.applications ?? 0), change: (k) => k?.applicationsChange, icon: FileText, tone: "cyan", to: "/pipeline" },
//   { id: "approved", title: "Approved", get: (k) => String(k?.won ?? 0), hint: (k) => `Approval Rate: ${(k?.approvalRate ?? 0).toFixed(1)}%`, change: (k) => k?.approvedChange, icon: CheckCircle2, tone: "green", to: "/leads", search: { status: "won" } },
//   { id: "disbursed", title: "Disbursed", get: (k, m) => m.compact(k?.disbursed ?? 0), change: (k) => k?.disbursedChange, icon: Coins, tone: "orange", solid: true },
//   { id: "commission", title: "Commission Earned", get: (k, m) => m.format(k?.commission ?? 0), change: (k) => k?.commissionChange, icon: Award, tone: "purple" },
// ];

// /* =========================================================
//    SORTABLE KPI
// ========================================================= */

// function SortableKpi({ spec, kpi, hidden, onHide, editing, money }: { spec: KpiSpec; kpi: KpiData | undefined; hidden: boolean; onHide: () => void; editing: boolean; money: Money; }) {
//   const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: spec.id });
//   const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
//   if (hidden) return null;

//   const card = <KpiCard title={spec.title} value={spec.get(kpi, money)} hint={spec.hint?.(kpi)} change={spec.change?.(kpi)} icon={spec.icon} tone={spec.tone} solid={spec.solid} />;

//   return (
//     <div ref={setNodeRef} style={style} className={`relative ${editing ? "ring-2 ring-primary/30 rounded-2xl" : ""}`}>
//       {editing && (
//         <div className="absolute top-2 right-2 z-10 flex gap-1">
//           <button {...attributes} {...listeners} className="h-7 w-7 rounded-lg bg-background border shadow-sm flex items-center justify-center cursor-grab active:cursor-grabbing" title="Drag to reorder"><GripVertical className="h-3.5 w-3.5" /></button>
//           <button onClick={onHide} className="h-7 w-7 rounded-lg bg-background border shadow-sm flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground" title="Hide widget"><EyeOff className="h-3.5 w-3.5" /></button>
//         </div>
//       )}
//       {spec.to && !editing ? <Link to={spec.to} search={spec.search as never} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl">{card}</Link> : card}
//     </div>
//   );
// }

// /* =========================================================
//    FUNNEL
// ========================================================= */

// function SalesFunnel({ data }: { data: FunnelItem[] }) {
//   const rows = data.slice(0, 6);
//   const max = Math.max(...rows.map((r) => r.value), 1);
//   const first = rows[0]?.value || 0;

//   return (
//     <div className="flex items-center gap-4">
//       <div className="flex-1 min-w-0 flex flex-col items-center gap-1.5">
//         {rows.map((r, i) => {
//           const width = Math.max(34, (r.value / max) * 100);
//           return <div key={`${r.stage}-${i}`} className="h-9 flex items-center justify-center text-sm font-semibold text-white" style={{ width: `${width}%`, background: FUNNEL_COLORS[i % FUNNEL_COLORS.length], clipPath: "polygon(0 0, 100% 0, 92% 100%, 8% 100%)", borderRadius: 6 }}>{r.value}</div>;
//         })}
//       </div>
//       <div className="space-y-2.5 text-sm shrink-0">
//         {rows.map((r, i) => (
//           <div key={`${r.stage}-l-${i}`} className="flex items-center gap-2">
//             <span className="h-2 w-2 rounded-full shrink-0" style={{ background: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }} />
//             <span className="w-24 truncate text-muted-foreground">{formatStage(r.stage)}</span>
//             <span className="font-semibold w-12 text-right">{r.value}</span>
//             <span className="text-xs text-muted-foreground w-14">({first > 0 ? ((r.value / first) * 100).toFixed(1) : "0.0"}%)</span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// /* =========================================================
//    LAYOUT PERSISTENCE
// ========================================================= */

// const DASHBOARD_LAYOUT_KEY = "dashboard_layout";
// type StoredLayout = { order: string[]; hidden: string[]; };

// function loadStoredLayout(): StoredLayout | null {
//   try {
//     const raw = localStorage.getItem(DASHBOARD_LAYOUT_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     return { order: Array.isArray(parsed?.order) ? parsed.order : [], hidden: Array.isArray(parsed?.hidden) ? parsed.hidden : [] };
//   } catch (error) { console.error("Failed to read dashboard layout:", error); return null; }
// }

// function storeLayout(order: string[], hidden: string[]) {
//   try { localStorage.setItem(DASHBOARD_LAYOUT_KEY, JSON.stringify({ order, hidden })); } catch (error) { console.error("Failed to save dashboard layout:", error); }
// }

// /* =========================================================
//    MAIN DASHBOARD COMPONENT
// ========================================================= */

// const DEFAULT_DASHBOARD_HEADLINE = "dashboard";
// const MAX_DASHBOARD_HEADLINE_LENGTH = 100;
// type DashboardHeadlineResponse = { headline: string; can_edit: boolean };

// function DashboardHeadline() {
//   const { user, loading, isSuperAdmin, hasRole } = useAuth();
//   const queryClient = useQueryClient();
//   const queryKey = ["dashboard-headline", user?.id, user?.tenant_id, activeTenantId()];
//   const { data, isError, isFetching, refetch } = useQuery<DashboardHeadlineResponse>({
//     queryKey,
//     queryFn: () => apiFetch<DashboardHeadlineResponse>("/api/v1/dashboard/headline"),
//     enabled: !loading && !!user && !isSuperAdmin,
//     refetchOnWindowFocus: false,
//   });
//   const [editingHeadline, setEditingHeadline] = useState(false);
//   const [draft, setDraft] = useState("");
//   const headline = isSuperAdmin ? DEFAULT_DASHBOARD_HEADLINE : data?.headline ?? DEFAULT_DASHBOARD_HEADLINE;
//   const canEdit = !loading && !isSuperAdmin && hasRole("admin") && data?.can_edit === true;

//   const saveHeadline = useMutation<DashboardHeadlineResponse, string>({
//     mutationFn: (value) => apiFetch<DashboardHeadlineResponse>("/api/v1/dashboard/headline", {
//       method: "PATCH",
//       body: JSON.stringify({ headline: value }),
//     }),
//     onSuccess: (updated) => {
//       queryClient.setQueryData(queryKey, updated);
//       setEditingHeadline(false);
//       toast.success("Dashboard headline updated");
//     },
//     onError: (error) => toast.error(error.message || "Failed to update dashboard headline"),
//   });

//   if (canEdit && editingHeadline) {
//     return (
//       <form className="flex min-w-0 flex-wrap items-center gap-1.5" onSubmit={(event) => {
//         event.preventDefault();
//         if (saveHeadline.isPending || !draft.trim()) return;
//         if (draft.trim() === headline) { setEditingHeadline(false); return; }
//         saveHeadline.mutate(draft.trim());
//       }}>
//         <Input
//           autoFocus
//           aria-label="Dashboard headline"
//           value={draft}
//           maxLength={MAX_DASHBOARD_HEADLINE_LENGTH}
//           onChange={(event) => setDraft(event.target.value)}
//           onKeyDown={(event) => {
//             if (event.key === "Escape" && !saveHeadline.isPending) {
//               event.preventDefault();
//               setEditingHeadline(false);
//             }
//           }}
//           disabled={saveHeadline.isPending}
//           className="h-10 w-64 max-w-full font-semibold"
//         />
//         <Button type="submit" variant="outline" size="icon" aria-label="Save headline" title="Save headline"
//           disabled={!draft.trim() || saveHeadline.isPending} className="shrink-0 text-emerald-600">
//           <Check className="h-4 w-4" />
//         </Button>
//         <Button type="button" variant="ghost" size="icon" aria-label="Cancel edit" title="Cancel edit"
//           disabled={saveHeadline.isPending} onClick={() => setEditingHeadline(false)} className="shrink-0">
//           <X className="h-4 w-4" />
//         </Button>
//       </form>
//     );
//   }

//   return (
//     <div className="flex min-w-0 items-center gap-2">
//       <h1 className="min-w-0 break-words text-3xl font-bold leading-tight [overflow-wrap:anywhere]" style={{ fontFamily: "var(--font-display)" }}>
//         {headline}
//       </h1>
//       {canEdit && (
//         <Button type="button" variant="ghost" size="icon" aria-label="Edit dashboard headline" title="Edit dashboard headline"
//           className="h-8 w-8 shrink-0 text-muted-foreground hover:text-blue-500" onClick={() => {
//             setDraft(headline);
//             setEditingHeadline(true);
//           }}>
//           <Pencil className="h-4 w-4" />
//         </Button>
//       )}
//       {!isSuperAdmin && hasRole("admin") && isError && !canEdit && (
//         <Button type="button" variant="ghost" size="icon" aria-label="Retry loading dashboard headline" title="Retry loading dashboard headline"
//           disabled={isFetching} onClick={() => { void refetch().catch(() => undefined); }} className="h-8 w-8 shrink-0">
//           <RotateCcw className="h-4 w-4" />
//         </Button>
//       )}
//     </div>
//   );
// }

// function Dashboard() {
//   const [editing, setEditing] = useState(false);
//   const [order, setOrder] = useState<string[]>(KPI_WIDGETS.map((w) => w.id));
//   const [hidden, setHidden] = useState<string[]>([]);
//   const [signupTenant, setSignupTenant] = useState<any>(null);
  
//   const [filters, setFilters] = useState<Filters>({ days: "30" });

//   /* ---------------- CURRENCY ---------------- */

//   const { format, formatCompact } = useCurrency();
//   const formatCurrency = (n: number | string | null | undefined) => format(n);
//   const compactCurrency = (n: number | string | null | undefined) => formatCompact(n).replace(/\.0(?=[a-zA-Z]|$)/, "");
//   const money: Money = { format: formatCurrency, compact: compactCurrency };

//   /* ---------------- API QUERIES ---------------- */

//   const { data: kpi, isError: kpiError } = useQuery({
//     queryKey: ["dashboard-stats", filters],
//     queryFn: () => fetchKpis(filters),
//   });

//   const { data: monthly = [], isLoading: monthlyLoading } = useQuery({
//     queryKey: ["dashboard-revenue", filters],
//     queryFn: () => fetchMonthlyRevenue(filters),
//   });

//   const { data: sources = [], isLoading: sourcesLoading } = useQuery({
//     queryKey: ["dashboard-lead-sources", filters],
//     queryFn: () => fetchSources(filters),
//   });

//   const { data: funnel = [], isLoading: funnelLoading } = useQuery({
//     queryKey: ["dashboard-funnel", filters],
//     queryFn: () => fetchFunnel(filters),
//   });

//   const { data: performers = [], isLoading: performersLoading } = useQuery({
//     queryKey: ["dashboard-top-performers", filters],
//     queryFn: () => fetchTopPerformers(filters),
//   });

//   const { data: lenders = [], isLoading: lendersLoading } = useQuery({
//     queryKey: ["dashboard-top-lenders", filters],
//     queryFn: () => fetchLenders(filters),
//     retry: false,
//   });

//   const { data: loanTypes = [], isLoading: loanTypesLoading } = useQuery({
//     queryKey: ["dashboard-loan-types", filters],
//     queryFn: () => fetchLoanTypes(filters),
//     retry: false,
//   });

//   const { data: applications = [], isLoading: applicationsLoading } = useQuery({
//     queryKey: ["dashboard-recent-applications", filters],
//     queryFn: () => fetchRecentApplications(filters),
//     retry: false,
//   });

//   const { data: tasks = [], isLoading: tasksLoading } = useQuery({
//     queryKey: ["dashboard-tasks", filters],
//     queryFn: () => fetchTasks(filters),
//     retry: false,
//   });

//   /* ---------------- REALTIME ---------------- */

//   useRealtimeTable("leads", [["dashboard-stats"], ["dashboard-funnel"], ["dashboard-lead-sources"], ["dashboard-revenue"], ["dashboard-pipeline"], ["dashboard-top-lenders"], ["dashboard-loan-types"], ["dashboard-recent-applications"]]);
//   useRealtimeTable("tasks", [["dashboard-stats"], ["dashboard-tasks"]]);
//   useRealtimeTable("meetings", [["dashboard-stats"]]);
//   useRealtimeTable("it_tickets", [["dashboard-stats"]]);
//   useRealtimeTable("activities", [["dashboard-activities"]]);

//   /* ---------------- SIGNUP TENANT ---------------- */

//   useEffect(() => {
//     const storedTenant = sessionStorage.getItem("signup_tenant");
//     if (storedTenant) {
//       try { setSignupTenant(JSON.parse(storedTenant)); } catch (error) { console.error("Failed to read signup tenant:", error); }
//     }
//   }, []);

//   /* ---------------- LOAD SAVED LAYOUT ---------------- */

//   useEffect(() => {
//     const stored = loadStoredLayout();
//     if (!stored) return;
//     if (stored.order.length > 0) {
//       setOrder(stored.order.filter((id) => KPI_WIDGETS.some((w) => w.id === id)).concat(KPI_WIDGETS.map((w) => w.id).filter((id) => !stored.order.includes(id))));
//     }
//     setHidden(stored.hidden.filter((id) => KPI_WIDGETS.some((w) => w.id === id)));
//   }, []);

//   const saveLayout = (nextOrder: string[], nextHidden: string[]) => { storeLayout(nextOrder, nextHidden); };

//   /* ---------------- DRAG / DROP ---------------- */

//   const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

//   const onDragEnd = (e: DragEndEvent) => {
//     const { active, over } = e;
//     if (!over || active.id === over.id) return;
//     const oldIndex = order.indexOf(String(active.id));
//     const newIndex = order.indexOf(String(over.id));
//     const next = arrayMove(order, oldIndex, newIndex);
//     setOrder(next);
//     saveLayout(next, hidden);
//   };

//   const hideWidget = (id: string) => { const next = [...hidden, id]; setHidden(next); saveLayout(order, next); };
//   const showAll = () => { setHidden([]); saveLayout(order, []); };
//   const resetLayout = () => { const def = KPI_WIDGETS.map((w) => w.id); setOrder(def); setHidden([]); saveLayout(def, []); };

//   const orderedSpecs = useMemo(() => order.map((id) => KPI_WIDGETS.find((w) => w.id === id)).filter(Boolean) as KpiSpec[], [order]);

//   /* ---------------- DERIVED ---------------- */

//   const lendersTotal = lenders.reduce((s, l) => s + l.value, 0);
//   const lendersView = lenders.slice(0, 5);
//   const useLoanTypes = loanTypes.length > 0;
//   const donutData: { name: string; value: number }[] = useLoanTypes ? loanTypes : sources;
//   const donutTotal = donutData.reduce((s, d) => s + d.value, 0);
//   const donutLoading = loanTypesLoading || (!useLoanTypes && sourcesLoading);
//   const topPerformers = performers.slice(0, 4);
//   const bestSlice = donutData.length ? donutData.reduce((a, b) => (b.value > a.value ? b : a)) : undefined;

//   const insights = [
//     { icon: TrendingUp, tone: "blue" as Tone, title: `${kpi?.qualified ?? 0} qualified leads`, sub: "Ready to move into applications.", to: "/leads", search: { status: "qualified" } as Record<string, string> },
//     { icon: Target, tone: "purple" as Tone, title: `Approval rate ${(kpi?.approvalRate ?? 0).toFixed(1)}%`, sub: `${kpi?.won ?? 0} approved out of ${kpi?.applications ?? 0} applications.`, to: "/pipeline", search: undefined },
//     { icon: Lightbulb, tone: "amber" as Tone, title: bestSlice ? `Best performing: ${formatStage(bestSlice.name)}` : "Best performing product", sub: bestSlice ? `Leading with ${donutTotal > 0 ? ((bestSlice.value / donutTotal) * 100).toFixed(1) : "0.0"}% of ${useLoanTypes ? "disbursements" : "leads"}.` : "Not enough data yet.", to: "/leads", search: undefined },
//   ];

//   const setFilter = (key: keyof Filters, value: string) => setFilters((prev) => ({ ...prev, [key]: value }));

//   /* ---------------- RENDER ---------------- */

//   return (
//     <div className="space-y-6">
//       {/* ================= HEADER ================= */}

//       <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
//         <div className="flex items-center gap-4 min-w-0">
//           <div className="h-14 w-14 shrink-0 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center justify-center">
//             <Handshake className="h-6 w-6" />
//           </div>
//           <div className="min-w-0">
//             <div className="flex flex-wrap items-center gap-3">
//               <DashboardHeadline />
//               <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
//                 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
//               </span>
//             </div>
//             <p className="text-muted-foreground text-sm mt-1">Manage leads, loan applications, lenders, DSAs and commissions.</p>
//           </div>
//         </div>

//         <div className="flex min-w-0 flex-col gap-2 xl:items-end xl:shrink-0 xl:pt-2">
//           <div className="flex flex-nowrap items-center gap-2">
//             <div className="relative shrink-0">
//               <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//               <select value={filters.days} onChange={(e) => setFilter("days", e.target.value)} className={`${SELECT_CLASS} pl-9`} aria-label="Date range">
//                 <option value="7">Last 7 Days</option>
//                 <option value="30">Last 30 Days</option>
//                 <option value="90">Last 90 Days</option>
//                 <option value="365">Last 12 Months</option>
//               </select>
//             </div>
//             <Button onClick={() => setEditing(!editing)} className="h-10 shrink-0 gap-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-600/20"><Settings2 className="h-4 w-4" /> {editing ? "Done" : "Customize"}</Button>
//           </div>
//           {editing && (
//             <div className="flex flex-wrap items-center gap-2 xl:justify-end">
//               {hidden.length > 0 && <Button variant="outline" onClick={showAll} className="gap-2 rounded-xl border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"><Eye className="h-4 w-4" /> Show all ({hidden.length})</Button>}
//               <Button variant="outline" onClick={resetLayout} className="gap-2 rounded-xl border-violet-500/40 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10"><RotateCcw className="h-4 w-4" /> Reset</Button>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ================= API ERROR ================= */}

//       {kpiError && (
//         <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
//           <p className="text-sm text-red-500">Failed to load dashboard statistics. Please check your backend/API connection.</p>
//         </div>
//       )}

//       {/* ================= KPI ROW ================= */}

//       <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
//         <SortableContext items={order} strategy={horizontalListSortingStrategy}>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
//             {orderedSpecs.map((spec) => (
//               <SortableKpi key={spec.id} spec={spec} kpi={kpi} hidden={hidden.includes(spec.id)} onHide={() => hideWidget(spec.id)} editing={editing} money={money} />
//             ))}
//           </div>
//         </SortableContext>
//       </DndContext>

//       {/* ================= SALES PIPELINE + DISBURSEMENT TREND + TOP LENDERS ================= */}

//       <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4">
//         <Card className={`xl:col-span-4 ${PANEL}`}>
//           <CardHeader><SectionTitle icon={Filter} title="Sales Pipeline" subtitle="(Leads to Disbursement)" tone="orange" /></CardHeader>
//           <CardContent>
//             <div className="min-h-64 flex items-center">
//               {funnelLoading ? <EmptyState text="Loading funnel..." /> : funnel.length === 0 ? <EmptyState text="No funnel data." /> : <div className="w-full"><SalesFunnel data={funnel} /></div>}
//             </div>
//           </CardContent>
//         </Card>

//         <Card className={`xl:col-span-5 ${PANEL}`}>
//           <CardHeader><SectionTitle icon={TrendingUp} title="Disbursement Trend" tone="blue" /></CardHeader>
//           <CardContent>
//             <div className="h-64">
//               {monthlyLoading ? <EmptyState text="Loading revenue..." /> : (
//                 <ResponsiveContainer>
//                   <AreaChart data={monthly}>
//                     <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={CHART_RAW[0]} stopOpacity={0.45} /><stop offset="100%" stopColor={CHART_RAW[0]} stopOpacity={0} /></linearGradient></defs>
//                     <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
//                     <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
//                     <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => compactCurrency(Number(v))} />
//                     <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--popover-foreground)" }} itemStyle={{ color: "var(--popover-foreground)" }} formatter={(v: number) => formatCurrency(v)} />
//                     <Area type="monotone" dataKey="revenue" stroke={CHART_RAW[0]} fill="url(#rev)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--card)", stroke: CHART_RAW[0], strokeWidth: 2 }} />
//                   </AreaChart>
//                 </ResponsiveContainer>
//               )}
//             </div>
//           </CardContent>
//         </Card>

//         <Card className={`lg:col-span-2 xl:col-span-3 ${PANEL}`}>
//           <CardHeader><SectionTitle icon={Landmark} title="Top Lenders" subtitle="(by Disbursement)" tone="cyan" /></CardHeader>
//           <CardContent>
//             {lendersLoading ? <EmptyState text="Loading lenders..." /> : lendersView.length === 0 ? <EmptyState text="No lender data." /> : (
//               <div className="space-y-3">
//                 {lendersView.map((l, i) => {
//                   const pct = l.percent ?? (lendersTotal > 0 ? (l.value / lendersTotal) * 100 : 0);
//                   return (
//                     <div key={`${l.name}-${i}`} className="flex items-center gap-3">
//                       <div className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${avatarTone(l.name)}`}>{initials(l.name)}</div>
//                       <p className="flex-1 min-w-0 text-sm font-medium truncate">{l.name}</p>
//                       <p className="text-sm font-semibold">{compactCurrency(l.value)}</p>
//                       <p className="w-12 text-right text-xs text-muted-foreground">{pct.toFixed(1)}%</p>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       {/* ================= LOAN TYPES + AGENTS + AI INSIGHTS ================= */}

//       <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4">
//         <Card className={`xl:col-span-4 ${PANEL}`}>
//           <CardHeader><SectionTitle icon={PieChartIcon} title={useLoanTypes ? "Loan Type Performance" : "Lead Sources"} tone="purple" /></CardHeader>
//           <CardContent>
//             {donutLoading ? <EmptyState text="Loading..." /> : donutData.length === 0 ? <EmptyState text="No data available." /> : (
//               <div className="flex items-center gap-4">
//                 <div className="relative h-44 w-44 shrink-0">
//                   <ResponsiveContainer>
//                     <PieChart>
//                       <Pie data={donutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} stroke="none">
//                         {donutData.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
//                       </Pie>
//                       <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--popover-foreground)" }} labelStyle={{ color: "var(--popover-foreground)" }} />
//                     </PieChart>
//                   </ResponsiveContainer>
//                   <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
//                     <p className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>{useLoanTypes ? compactCurrency(donutTotal) : donutTotal}</p>
//                     <p className="text-xs text-muted-foreground">{useLoanTypes ? "Disbursed" : "Leads"}</p>
//                   </div>
//                 </div>
//                 <div className="flex-1 min-w-0 space-y-2 text-sm">
//                   {donutData.slice(0, 5).map((d, i) => (
//                     <div key={`${d.name}-${i}`} className="flex items-center gap-2">
//                       <span className="h-2 w-2 rounded-full shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
//                       <span className="flex-1 truncate text-muted-foreground">{formatStage(d.name)}</span>
//                       <span className="font-semibold">{donutTotal > 0 ? ((d.value / donutTotal) * 100).toFixed(1) : "0.0"}%</span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         <Card className={`xl:col-span-5 ${PANEL}`}>
//           <CardHeader className="flex flex-row items-center justify-between"><SectionTitle icon={Users} title="DSA / Agent Performance" tone="green" /><ViewAll to="/leads" /></CardHeader>
//           <CardContent>
//             {performersLoading ? <EmptyState text="Loading top performers..." /> : topPerformers.length === 0 ? <EmptyState text="No performer data available." /> : (
//               <div className="overflow-x-auto rounded-xl border border-border/60">
//                 <div className="min-w-125">
//                   <div className="grid grid-cols-[1.6fr_0.7fr_0.7fr_1fr_1fr] gap-3 px-4 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b border-border/60">
//                     <span>DSA / Agent</span><span>Leads</span><span>Deals</span><span>Disbursed</span><span>Commission</span>
//                   </div>
//                   <div className="divide-y divide-border/60">
//                     {topPerformers.map((p, index) => (
//                       <div key={`${p.name}-${index}`} className="grid grid-cols-[1.6fr_0.7fr_0.7fr_1fr_1fr] gap-3 px-4 py-3 items-center hover:bg-muted/30 transition-colors">
//                         <div className="flex items-center gap-2.5 min-w-0">
//                           <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold ${avatarTone(p.name)}`}>{initials(p.name)}</div>
//                           <p className="font-medium text-sm truncate">{p.name}</p>
//                         </div>
//                         <p className="text-sm">{p.lead_count ?? "—"}</p>
//                         <p className="text-sm">{p.deals ?? "—"}</p>
//                         <p className="text-sm font-semibold">{compactCurrency(p.revenue)}</p>
//                         <p className="text-sm">{p.commission !== undefined ? formatCurrency(p.commission) : "—"}</p>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         <Card className={`lg:col-span-2 xl:col-span-3 rounded-2xl border ${TONES.green.card}`}>
//           <CardHeader>
//             <div className="flex items-center gap-3">
//               <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${TONES.green.soft}`}><Sparkles className="h-4 w-4" /></div>
//               <CardTitle className="text-base font-semibold">AI Insights</CardTitle>
//               <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">AI</span>
//             </div>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-2">
//               {insights.map((item) => {
//                 const Icon = item.icon;
//                 return (
//                   <Link key={item.title} to={item.to} search={item.search as never} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-background/60 transition-colors">
//                     <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${TONES[item.tone].soft}`}><Icon className="h-4 w-4" /></div>
//                     <div className="flex-1 min-w-0">
//                       <p className="text-sm font-semibold truncate">{item.title}</p>
//                       <p className="text-xs text-muted-foreground truncate">{item.sub}</p>
//                     </div>
//                     <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
//                   </Link>
//                 );
//               })}
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       {/* ================= RECENT APPLICATIONS + TASKS ================= */}

//       <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
//         <Card className={`xl:col-span-8 ${PANEL}`}>
//           <CardHeader className="flex flex-row items-center justify-between"><SectionTitle icon={FileText} title="Recent Applications" tone="blue" /><ViewAll to="/pipeline" /></CardHeader>
//           <CardContent>
//             {applicationsLoading ? <EmptyState text="Loading applications..." /> : applications.length === 0 ? <EmptyState text="No recent applications." /> : (
//               <div className="overflow-x-auto rounded-xl border border-border/60">
//                 <div className="min-w-180">
//                   <div className="grid grid-cols-[90px_1.2fr_1fr_90px_1fr_110px_1fr_80px] gap-3 px-4 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b border-border/60">
//                     <span>App ID</span><span>Applicant</span><span>Loan Type</span><span>Amount</span><span>Lender</span><span>Status</span><span>DSA / Agent</span><span>Updated</span>
//                   </div>
//                   <div className="divide-y divide-border/60">
//                     {applications.slice(0, 5).map((a, i) => (
//                       <div key={`${a.id}-${i}`} className="grid grid-cols-[90px_1.2fr_1fr_90px_1fr_110px_1fr_80px] gap-3 px-4 py-3 items-center text-sm hover:bg-muted/30 transition-colors">
//                         <span className="text-xs text-muted-foreground truncate">{a.id}</span>
//                         <span className="font-medium truncate">{a.applicant}</span>
//                         <span className="truncate text-muted-foreground">{a.loanType}</span>
//                         <span className="font-semibold">{formatCurrency(a.amount)}</span>
//                         <span className="truncate">{a.lender}</span>
//                         <span><span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(a.status)}`}>{formatStage(a.status)}</span></span>
//                         <span className="truncate">{a.agent}</span>
//                         <span className="text-xs text-muted-foreground">{timeAgo(a.updated)}</span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         <Card className={`xl:col-span-4 ${PANEL}`}>
//           <CardHeader className="flex flex-row items-center justify-between"><SectionTitle icon={CheckSquare} title="My Tasks & Follow-ups" tone="orange" /><ViewAll to="/tasks" /></CardHeader>
//           <CardContent>
//             {tasksLoading ? <EmptyState text="Loading tasks..." /> : tasks.length === 0 ? <EmptyState text="No tasks for today." /> : (
//               <div className="space-y-2">
//                 {tasks.slice(0, 5).map((t) => (
//                   <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border/50 bg-muted/30 px-3 py-2.5 text-sm">
//                     <span className={`h-4 w-4 shrink-0 rounded border ${t.done ? "bg-emerald-500 border-emerald-500" : "border-border"}`} />
//                     <p className={`flex-1 min-w-0 truncate ${t.done ? "line-through text-muted-foreground" : ""}`}>{t.title}</p>
//                     {t.badge ? <span className="shrink-0 rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-medium text-orange-600 dark:text-orange-400">{t.badge}</span> : t.due ? <span className="shrink-0 text-xs text-muted-foreground">{isNaN(new Date(t.due).getTime()) ? t.due : new Date(t.due).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span> : null}
//                   </div>
//                 ))}
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       {/* ================= SIGNUP SUCCESS MODAL ================= */}

//       {signupTenant && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
//           <div className="w-[90%] max-w-md rounded-2xl border border-border/60 bg-background p-6 shadow-2xl">
//             <div className="mb-5">
//               <h2 className="text-2xl font-bold">Welcome {signupTenant.name}! 🎉</h2>
//               <p className="mt-2 text-sm text-muted-foreground">Your CRM account has been created successfully.</p>
//             </div>
//             <div className="space-y-2">
//               <label className="text-sm font-medium">Aapka Webhook URL:</label>
//               <div className="flex gap-2">
//                 <input readOnly value={signupTenant.webhook_url} className="flex-1 min-w-0 rounded-xl border bg-muted px-3 py-2 text-sm" />
//                 <Button className="rounded-xl bg-blue-600 text-white hover:bg-blue-500" onClick={() => { navigator.clipboard.writeText(signupTenant.webhook_url); toast.success("Webhook URL copied!"); }}>Copy</Button>
//               </div>
//             </div>
//             <div className="mt-6 flex justify-end">
//               <Button className="rounded-xl bg-blue-600 text-white hover:bg-blue-500" onClick={() => { sessionStorage.removeItem("signup_tenant"); setSignupTenant(null); }}>Continue to Dashboard</Button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




// src/routes/_authenticated/dashboard.tsx
import { defineRoute } from "@/lib/router-compat";
import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
import { useAuth } from "@/hooks/use-auth";
import { activeTenantId } from "@/lib/tenant-context";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  Users,
  TrendingUp,
  Target,
  Coins,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  GripVertical,
  RotateCcw,
  Settings2,
  Handshake,
  Plus,
  CheckSquare,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRealtimeTable } from "@/lib/use-realtime-table";
import { useCurrency } from "@/hooks/use-currency";
import { Link } from "@/lib/router-compat";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DashboardGraphs,
  defaultGraph,
  type Graph,
  type Widget,
  type Chart,
} from "@/components/dashboard/DashboardGraphs";
import {
  DashboardAgenda,
  type Entry,
} from "@/components/dashboard/DashboardAgenda";
import { range, periods, iso } from "@/components/dashboard/DashboardDates";
export const Route = defineRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard — DigiCRM AI" }],
  }),
  component: Dashboard,
});
type Tone = "blue" | "green" | "orange" | "purple" | "red" | "amber" | "cyan";

const TONES: Record<
  Tone,
  { card: string; soft: string; solid: string; text: string }
> = {
  blue: {
    card: "border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-blue-500/[0.03] to-transparent",
    soft: "bg-blue-500/15 text-blue-500",
    solid: "bg-blue-500 text-white",
    text: "text-blue-500",
  },
  green: {
    card: "border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-emerald-500/[0.03] to-transparent",
    soft: "bg-emerald-500/15 text-emerald-500",
    solid: "bg-emerald-500 text-white",
    text: "text-emerald-500",
  },
  orange: {
    card: "border-orange-500/20 bg-gradient-to-br from-orange-500/10 via-orange-500/[0.03] to-transparent",
    soft: "bg-orange-500/15 text-orange-500",
    solid: "bg-orange-500 text-white",
    text: "text-orange-500",
  },
  purple: {
    card: "border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-violet-500/[0.03] to-transparent",
    soft: "bg-violet-500/15 text-violet-500",
    solid: "bg-violet-500 text-white",
    text: "text-violet-500",
  },
  red: {
    card: "border-red-500/20 bg-gradient-to-br from-red-500/10 via-red-500/[0.03] to-transparent",
    soft: "bg-red-500/15 text-red-500",
    solid: "bg-red-500 text-white",
    text: "text-red-500",
  },
  amber: {
    card: "border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-amber-500/[0.03] to-transparent",
    soft: "bg-amber-500/15 text-amber-500",
    solid: "bg-amber-500 text-white",
    text: "text-amber-500",
  },
  cyan: {
    card: "border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-cyan-500/[0.03] to-transparent",
    soft: "bg-cyan-500/15 text-cyan-500",
    solid: "bg-cyan-500 text-white",
    text: "text-cyan-500",
  },
};

const PANEL = "rounded-2xl border border-border/60 bg-card shadow-sm";
const SELECT_CLASS =
  "h-10 rounded-xl border border-border/60 bg-card px-3 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function SectionTitle({
  icon: Icon,
  title,
  subtitle,
  tone = "blue",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  tone?: Tone;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`h-9 w-9 rounded-xl flex items-center justify-center ${TONES[tone].soft}`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <CardTitle className="text-base font-semibold">
        {title}
        {subtitle && (
          <span className="ml-1.5 text-sm font-normal text-muted-foreground">
            {subtitle}
          </span>
        )}
      </CardTitle>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="h-full min-h-32 flex items-center justify-center text-sm text-muted-foreground text-center py-8">
      {text}
    </div>
  );
}
function KpiCard({
  title,
  value,
  hint,
  icon: Icon,
  change,
  tone = "blue",
  solid = false,
}: {
  title: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  change?: number;
  tone?: Tone;
  solid?: boolean;
}) {
  const t = TONES[tone];
  const up = (change ?? 0) >= 0;
  return (
    <div
      className={`rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg ${t.card}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${solid ? t.solid : t.soft}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
            {title}
          </p>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p
              className="text-2xl font-bold truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {value}
            </p>
            {change !== undefined && (
              <span
                className={`flex items-center gap-0.5 text-xs font-medium shrink-0 ${up ? "text-emerald-500" : "text-red-500"}`}
              >
                {up ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {Math.abs(change).toFixed(1)}%
              </span>
            )}
          </div>
          {hint && (
            <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>
          )}
        </div>
      </div>
    </div>
  );
}
type DashboardWorkspace = {
  tenant_id: number | null;
  industry: string;
  launched: boolean;
};
const DEFAULT_DASHBOARD_HEADLINE = "Dashboard";
const MAX_DASHBOARD_HEADLINE_LENGTH = 100;
type DashboardHeadlineResponse = { headline: string; can_edit: boolean };

function DashboardHeadline() {
  const { user, loading, isSuperAdmin, hasRole } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["dashboard-headline", user?.id, user?.tenant_id, activeTenantId()];
  const { data, isError, isFetching, refetch } = useQuery<DashboardHeadlineResponse>({
    queryKey,
    queryFn: () => apiFetch<DashboardHeadlineResponse>("/api/v1/dashboard/headline"),
    enabled: !loading && !!user && !isSuperAdmin,
    refetchOnWindowFocus: false,
  });
  const [editingHeadline, setEditingHeadline] = useState(false);
  const [draft, setDraft] = useState("");
  const headline = isSuperAdmin ? DEFAULT_DASHBOARD_HEADLINE : data?.headline ?? DEFAULT_DASHBOARD_HEADLINE;
  const canEdit = !loading && !isSuperAdmin && hasRole("admin") && data?.can_edit === true;

  const saveHeadline = useMutation<DashboardHeadlineResponse, string>({
    mutationFn: (value) => apiFetch<DashboardHeadlineResponse>("/api/v1/dashboard/headline", {
      method: "PATCH",
      body: JSON.stringify({ headline: value }),
    }),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKey, updated);
      setEditingHeadline(false);
      toast.success("Dashboard headline updated");
    },
    onError: (error) => toast.error(error.message || "Failed to update dashboard headline"),
  });

  if (canEdit && editingHeadline) {
    return (
      <form className="flex min-w-0 flex-wrap items-center gap-1.5" onSubmit={(event) => {
        event.preventDefault();
        if (saveHeadline.isPending || !draft.trim()) return;
        if (draft.trim() === headline) { setEditingHeadline(false); return; }
        saveHeadline.mutate(draft.trim());
      }}>
        <Input
          autoFocus
          aria-label="Dashboard headline"
          value={draft}
          maxLength={MAX_DASHBOARD_HEADLINE_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !saveHeadline.isPending) {
              event.preventDefault();
              setEditingHeadline(false);
            }
          }}
          disabled={saveHeadline.isPending}
          className="h-10 w-64 max-w-full font-semibold"
        />
        <Button type="submit" variant="outline" size="icon" aria-label="Save headline" title="Save headline"
          disabled={!draft.trim() || saveHeadline.isPending} className="shrink-0 text-emerald-600">
          <Check className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label="Cancel edit" title="Cancel edit"
          disabled={saveHeadline.isPending} onClick={() => setEditingHeadline(false)} className="shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </form>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <h1 className="min-w-0 text-3xl font-bold leading-tight wrap-anywhere" style={{ fontFamily: "var(--font-display)" }}>
        {headline}
      </h1>
      {canEdit && (
        <Button type="button" variant="ghost" size="icon" aria-label="Edit dashboard headline" title="Edit dashboard headline"
          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-blue-500" onClick={() => {
            setDraft(headline);
            setEditingHeadline(true);
          }}>
          <Pencil className="h-4 w-4" />
        </Button>
      )}
      {!isSuperAdmin && hasRole("admin") && isError && !canEdit && (
        <Button type="button" variant="ghost" size="icon" aria-label="Retry loading dashboard headline" title="Retry loading dashboard headline"
          disabled={isFetching} onClick={() => { void refetch().catch(() => undefined); }} className="h-8 w-8 shrink-0">
          <RotateCcw className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function Dashboard() {
  const { user, loading } = useAuth();
  const selection = activeTenantId();
  const workspace = useQuery({
    queryKey: ["dashboard-workspace", user?.id, user?.tenant_id, selection],
    queryFn: () => apiFetch<DashboardWorkspace>("/api/v1/dashboard/workspace"),
    enabled: !loading && !!user,
  });
  if (loading || !user || (workspace.isLoading && !workspace.data)) return <EmptyState text="Loading dashboard..." />;
  if (workspace.isError || !workspace.data) return <EmptyState text="Failed to load dashboard workspace." />;
  return <DashboardContent key={`${user.id}:${workspace.data.tenant_id ?? "all"}:${workspace.data.industry}`} workspace={workspace.data} userId={user.id} />;
}
type Layout = { tiles: string[]; graphs?: (Graph | null)[]; cards?: Widget[] };
type Tile = {
  title: string;
  value: number;
  unit: string;
  path?: string;
  params: Record<string, string>;
};
type Data = {
  tiles: Record<string, Tile>;
  charts: Record<string, Chart>;
  members: { id: number; name: string }[];
  agenda: Entry[];
  sections: {
    title: string;
    columns: string[];
    rows: (string | number | null)[][];
  }[];
  notes: string[];
  layout: Layout | null;
  defaults: string[];
  pair: string[];
};
const views = ["combined", "lead", "industry", "team", "calendar"];
const primary =
  "rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-500";
function DashboardContent({
  workspace,
  userId,
}: {
  workspace: DashboardWorkspace;
  userId: string | number;
}) {
  const { industry, tenant_id } = workspace;
  const [view, setView] = useState("combined"),
    [period, setPeriod] = useState("all"),
    [member, setMember] = useState("");
  const [from, setFrom] = useState(range("30", "", "").start),
    [to, setTo] = useState(iso(new Date()));
  const { start, end } = range(period, from, to);
  const invalid = period === "custom" && (!start || !end || start > end);
  const [signupTenant, setSignupTenant] = useState<any>(null);
  useEffect(() => {
    const storedTenant = sessionStorage.getItem("signup_tenant");
    if (storedTenant) {
      try {
        setSignupTenant(JSON.parse(storedTenant));
      } catch (error) {
        console.error("Failed to read signup tenant:", error);
      }
    }
  }, []);

  const [editing, edit] = useState(false);
  const [busy, setBusy] = useState(false);
  const params = new URLSearchParams({ view });
  if (start && end) {
    params.set("start", start);
    params.set("end", end);
  }
  if (view === "team" && member) params.set("member", member);
  const scope = ["dashboard-view", userId, tenant_id, industry, view];
  const query = useQuery<Data>({
    queryKey: [...scope, params.toString()],
    queryFn: () => apiFetch<Data>("/api/v1/dashboard/view?" + params),
    enabled: !invalid,
    refetchOnWindowFocus: false,
  });
  useRealtimeTable("leads", [["dashboard-view"]]);
  const disabled = editing || busy;
  const select = SELECT_CLASS + " min-w-0 max-w-full";
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-500">
            <Handshake />
          </div>
          <div className="min-w-0">
            <DashboardHeadline />
            <p className="mt-1 text-sm capitalize text-muted-foreground">
              {industry === "platform" ? "All tenants" : industry} ·{" "}
              {start ? start + " – " + end : "All time"}
            </p>
          </div>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {view === "team" && (
            <select
              aria-label="Team member"
              disabled={disabled}
              className={select}
              value={member}
              onChange={(e) => setMember(e.target.value)}
            >
              <option value="">All members</option>
              {query.data?.members.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Dashboard"
            disabled={disabled}
            className={select}
            value={view}
            onChange={(e) => {
              setView(e.target.value);
              setMember("");
            }}
          >
            {views.map((v) => (
              <option key={v} value={v}>
                {v[0].toUpperCase() + v.slice(1)} Dashboard
              </option>
            ))}
          </select>
          <div className="relative max-w-full">
            <CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <select
              aria-label="Date range"
              disabled={disabled}
              className={select + " pl-9"}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              {[
                "today",
                "yesterday",
                "7",
                "30",
                "90",
                "month",
                "previous",
                "quarter",
                "year",
                "annual",
                "next7",
                "next30",
                "all",
                "custom",
              ]
                .filter(
                  (k) =>
                    !k.startsWith("next") ||
                    view === "calendar" ||
                    k === period,
                )
                .map((k) => (
                  <option key={k} value={k}>
                    {periods[k]}
                  </option>
                ))}
            </select>
          </div>
          {period === "custom" && (
            <>
              <input
                className={select}
                type="date"
                aria-label="From"
                disabled={disabled}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <input
                className={select}
                type="date"
                aria-label="To"
                disabled={disabled}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </>
          )}
          <Button
            className={primary + " h-10"}
            disabled={busy || invalid || !query.data}
            onClick={() => edit(!editing)}
          >
            <Settings2 size={16} />
            {editing ? "Cancel" : "Customize"}
          </Button>
        </div>
      </div>
      {invalid ? (
        <EmptyState text="Choose an end date on or after the start date." />
      ) : query.isError ? (
        <div className="text-center">
          Could not load this dashboard.{" "}
          <Button variant="outline" onClick={() => query.refetch()}>
            Retry
          </Button>
        </div>
      ) : !query.data ? (
        <EmptyState text="Loading dashboard…" />
      ) : (
        <Board
          key={JSON.stringify(scope)}
          {...{ view, industry, start, end, editing, edit, busy, setBusy }}
          data={query.data}
        />
      )}
      {/* ================= SIGNUP SUCCESS MODAL ================= */}

      {signupTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-[90%] max-w-md rounded-2xl border border-border/60 bg-background p-6 shadow-2xl">
            <div className="mb-5">
              <h2 className="text-2xl font-bold">
                Welcome {signupTenant.name}! 🎉
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your CRM account has been created successfully.
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Aapka Webhook URL:</label>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={signupTenant.webhook_url}
                  className="flex-1 min-w-0 rounded-xl border bg-muted px-3 py-2 text-sm"
                />
                <Button
                  className="rounded-xl bg-blue-600 text-white hover:bg-blue-500"
                  onClick={() => {
                    navigator.clipboard.writeText(signupTenant.webhook_url);
                    toast.success("Webhook URL copied!");
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                className="rounded-xl bg-blue-600 text-white hover:bg-blue-500"
                onClick={() => {
                  sessionStorage.removeItem("signup_tenant");
                  setSignupTenant(null);
                }}
              >
                Continue to Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
type Props = {
  view: string;
  industry: string;
  start: string;
  end: string;
  editing: boolean;
  edit: (v: boolean) => void;
  busy: boolean;
  setBusy: (v: boolean) => void;
  data: Data;
};
function Board({
  view,
  industry,
  start,
  end,
  editing,
  edit,
  busy,
  setBusy,
  data,
}: Props) {
  const { isSuperAdmin } = useAuth(),
    currency = useCurrency();
  const money = (n: number) =>
    isSuperAdmin
      ? "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
      : currency.format(n);
  const compact = (n: number) =>
    !isSuperAdmin
      ? currency.formatCompact(n)
      : Math.abs(n) >= 1e7
        ? money(n / 1e7) + "Cr"
        : Math.abs(n) >= 1e5
          ? money(n / 1e5) + "L"
          : Math.abs(n) >= 1000
            ? money(n / 1000) + "K"
            : money(n);
  const { charts, tiles } = data;
  const tables = [
    ...(view === "calendar" ? [{ id: "@agenda", label: "Schedule", wide: true }] : []),
    ...data.sections.map(section => ({
      id: section.title, label: section.title, wide: section.columns.length > 4,
    })),
  ];
  const defaults: Layout = {
    tiles: data.defaults,
    graphs: data.pair.map((id) => defaultGraph(id, charts)),
  };
  const [saved, setSaved] = useState<Layout | null>(null);
  const current = saved ?? data.layout ?? defaults;
  const [draft, setDraft] = useState<Layout>(current);
  const [adding, add] = useState(false),
    [search, setSearch] = useState("");
  const strip = useRef<HTMLDivElement>(null);
  const client = useQueryClient();
  useEffect(() => {
    if (editing) setDraft(current);
  }, [editing]);
  const layout = editing ? draft : current;
  // Only legacy layouts omit cards. An explicitly empty board stays empty.
  const cards: Widget[] = layout.cards ?? [
    ...(layout.graphs ?? []).filter((g): g is Graph => !!g),
    ...tables.map(t => ({ kind: "Table" as const, id: t.id, title: "" })),
  ];
  async function save(next: Layout) {
    if (busy) return;
    setBusy(true);
    try {
      await apiFetch(
        "/api/v1/users/me/dashboard-layout?" +
          new URLSearchParams({ view, industry }),
        { method: "PUT", body: JSON.stringify(next) },
      );
      setSaved(next);
      edit(false);
      client.invalidateQueries({ queryKey: ["dashboard-view"] });
    } catch {
      toast.error("Could not save dashboard. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  function move(a: number, b: number) {
    const keys = [...draft.tiles];
    if (b < 0 || b >= keys.length || a < 0 || a >= keys.length) return;
    keys.splice(b, 0, keys.splice(a, 1)[0]);
    setDraft({ ...draft, tiles: keys });
  }
  const scroll = (direction: number) =>
    strip.current?.scrollBy({
      left: direction * strip.current.clientWidth,
      behavior: "smooth",
    });
  const list = Object.keys(tiles).filter((id) =>
    tiles[id].title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {editing && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-3">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              setSearch("");
              add(true);
            }}
          >
            <Plus size={16} /> Add Tile
          </Button>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => setDraft(defaults)}
          >
            <RotateCcw size={15} />
            Reset dashboard
          </Button>
          <Button
            disabled={busy}
            className={"ml-auto " + primary}
            onClick={() => save(draft)}
          >
            Save changes
          </Button>
        </div>
      )}
      <Dialog open={adding} onOpenChange={add}>
        <DialogContent className="max-h-[88dvh] w-[95vw] overflow-hidden rounded-2xl">
          <DialogTitle>Add Tile</DialogTitle>
          <DialogDescription>
            Select a metric for this dashboard.
          </DialogDescription>
          <Input
            placeholder="Search metrics"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="max-h-[52dvh] divide-y overflow-auto">
            {list.map((id) => (
              <button
                key={id}
                disabled={draft.tiles.includes(id)}
                className="flex w-full items-center justify-between gap-3 rounded-lg p-3 text-left text-sm hover:bg-muted disabled:opacity-50"
                onClick={() => {
                  setDraft({ ...draft, tiles: [...draft.tiles, id] });
                  add(false);
                  setTimeout(
                    () =>
                      strip.current?.scrollTo({
                        left: strip.current.scrollWidth,
                      }),
                    50,
                  );
                }}
              >
                {tiles[id].title}
                <span className="shrink-0 text-blue-500">
                  {draft.tiles.includes(id) ? "Added" : "+ Add"}
                </span>
              </button>
            ))}
            {!list.length && "No matching metrics"}
          </div>
        </DialogContent>
      </Dialog>
      <div className="relative min-w-0">
        <div
          ref={strip}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto py-2 [scrollbar-width:none]"
        >
          {layout.tiles.map((id, i) => {
            const t = tiles[id];
            const title = t?.title || id.replaceAll(".", " ");
            const value = !t
              ? "0"
              : t.unit === "money"
                ? compact(t.value)
                : t.value.toLocaleString("en-IN") + t.unit;
            const tile = (
              <KpiCard
                title={title}
                value={value}
                icon={[Users, Target, Coins, Award, TrendingUp][i % 5]}
                tone={
                  (["blue", "purple", "orange", "green", "cyan"] as Tone[])[
                    i % 5
                  ]
                }
                solid={i === 0}
              />
            );
            return (
              <div
                key={id}
                className="group relative min-w-0 shrink-0 basis-full snap-start sm:basis-[calc(50%_-_8px)] lg:basis-[calc(33.333333%_-_10.667px)] xl:basis-[calc(20%_-_12.8px)]"
                draggable={editing}
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", String(i))
                }
                onDragOver={(e) => {
                  if (editing) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (editing) {
                    e.preventDefault();
                    move(Number(e.dataTransfer.getData("text/plain")), i);
                  }
                }}
              >
                {editing && (
                  <div className="mb-1 flex items-center gap-2 rounded-lg border bg-card p-1">
                    <GripVertical className="mr-auto cursor-grab" size={16} />
                    <button
                      aria-label="Move left"
                      onClick={() => move(i, i - 1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      aria-label="Move right"
                      onClick={() => move(i, i + 1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                    <button
                      aria-label={"Remove " + title}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          tiles: draft.tiles.filter((k) => k !== id),
                        })
                      }
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
                {!editing && t?.path ? (
                  <Link
                    className="block rounded-2xl hover:ring-1 hover:ring-blue-500/40"
                    title={"View " + title}
                    to={t.path}
                    search={{ ...t.params, start, end, dashboard: view }}
                  >
                    {tile}
                    <ArrowUpRight
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100"
                      size={14}
                    />
                  </Link>
                ) : (
                  tile
                )}
              </div>
            );
          })}
        </div>
        {layout.tiles.length > 1 && (
          <div
            className={
              "mt-1 flex justify-end gap-1 " +
              (layout.tiles.length <= 5 ? "xl:hidden" : "")
            }
          >
            <Button
              size="icon"
              variant="outline"
              aria-label="Previous tiles"
              onClick={() => scroll(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              size="icon"
              variant="outline"
              aria-label="Next tiles"
              onClick={() => scroll(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>
      <DashboardGraphs
        cards={cards}
        tables={tables}
        charts={charts}
        money={compact}
        save={(cards) => {
          const next = { tiles: layout.tiles, cards };
          if (editing) setDraft(next);
          else void save(next);
        }}
        busy={busy}
        renderTable={(id, title, actions) => {
          if (id === "@agenda") return (
            <DashboardAgenda key={start + end} items={data.agenda} start={start} end={end}
              heading={<div className="flex min-w-0 flex-1 items-center gap-2">
                <h3 className="min-w-0 flex-1 break-words font-semibold">{title}</h3>{actions}
              </div>} />
          );
          const i = data.sections.findIndex(section => section.title === id);
          const s = data.sections[i];
          if (!s) return null;
          return (
          <Card className={PANEL + " h-full min-w-0"}>
            <CardHeader className="flex flex-row items-center gap-2 space-y-0">
              <div className="min-w-0 flex-1 break-words">
                <SectionTitle title={title} icon={i % 2 ? CheckSquare : Users} tone={i % 2 ? "orange" : "green"} />
              </div>
              {actions}
            </CardHeader>
            <CardContent>
              {!s.rows.length ? (
                <EmptyState text="No records in this range" />
              ) : (
                <div className="max-h-80 overflow-auto">
                  <table className="w-full whitespace-nowrap text-left text-sm">
                    <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                      <tr>
                        {s.columns.map((c) => (
                          <th key={c} className="px-3 py-2">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.rows.map((row, j) => (
                        <tr key={j} className="border-t hover:bg-muted/40">
                          {row.map((v, k) => (
                            <td className="max-w-60 truncate px-3 py-3" key={k}>
                              {v == null
                                ? "—"
                                : typeof v === "number" &&
                                    /value|amount/i.test(s.columns[k])
                                  ? money(v)
                                  : typeof v === "string" &&
                                      /^\d{4}-\d\d-\d\dT/.test(v)
                                    ? v.slice(0, 16).replace("T", " ")
                                    : v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
          );
        }}
      />
      {/* <p className="text-xs leading-5 text-muted-foreground">
        {data.notes.join(" ")}{" "}
        {isSuperAdmin &&
          "₹ display assumes amounts are already in INR. No currency conversion is applied."}
      </p> */}
    </div>
  );
}
