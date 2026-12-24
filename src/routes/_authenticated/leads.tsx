// import { defineRoute } from "@/lib/router-compat";
// import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
// import { useEffect, useMemo, useRef, useState } from "react";
// import { apiFetch, apiUpload, apiDownload } from "@/lib/api";
// import { useAuth } from "@/hooks/use-auth";
// import { Country, State } from "country-state-city";
// import { useCurrency } from "@/hooks/use-currency";
// import { usePermissions } from "@/contexts/PermissionsContext";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent } from "@/components/ui/card";
// import { ImportLeadsFormatDialog } from "@/components/leads/ImportLeadsFormatDialog";
// import {
//   Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
// } from "@/components/ui/table";
// import {
//   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
// } from "@/components/ui/select";
// import {
//   Dialog, DialogContent, DialogDescription, DialogFooter,
//   DialogHeader, DialogTitle, DialogTrigger,
// } from "@/components/ui/dialog";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuSub,
//   DropdownMenuSubContent,
//   DropdownMenuSubTrigger,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// import {
//   AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
//   AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
//   AlertDialogTitle, AlertDialogTrigger,
// } from "@/components/ui/alert-dialog";
// import { Badge } from "@/components/ui/badge";
// import {
//   Loader2, Users, RefreshCw, Plus, Trash2, Upload, Download,
//   Pencil, UserPlus, ChevronDown, Star,
//   CalendarClock, Filter, X, Search, Building2, Mail, Phone, User,
//   ArrowUp, ArrowDown, Minus, Flame, Sparkles, PhoneCall, BadgeCheck,
//   FileText, Trophy, XCircle, MessageSquare, ChevronLeft, ChevronRight,
//   ChevronsLeft, ChevronsRight, SlidersHorizontal, CalendarDays, Flag, CircleDot,
//   Eye, Check, Link as LinkIcon, PhoneMissed, PhoneForwarded,
// } from "lucide-react";
// import { toast } from "sonner";
// import { Lead360Dialog } from "@/components/leads/Lead360Dialog";
// import { ExportLeadsDialog } from "@/components/leads/ExportLeadsDialog";

// const VALID_STATUSES = ["new", "attempt_to_call", "call_again", "contacted", "qualified", "proposal_sent", "won", "lost"];

// const PRIORITY_TAG = "priority";
// const MANAGER_ROLES = ["manager", "sales_manager"];
// const EXECUTIVE_ROLES = ["executive", "sales_executive"];
// const STATUS_OPTIONS = [
//   { value: "new", label: "New" },
//   { value: "attempt_to_call", label: "Attempt to Call" },
//   { value: "call_again", label: "Call Again" },
//   { value: "contacted", label: "Contacted" },
//   { value: "qualified", label: "Qualified" },
//   { value: "proposal_sent", label: "Proposal Sent" },
//   { value: "won", label: "Won" },
//   { value: "lost", label: "Lost" },
// ];

// const statusLabel = (
//   s: string,
//   customLabels: Record<string, string> = {}
// ) =>
//   customLabels[s] ||
//   STATUS_OPTIONS.find((o) => o.value === s)?.label ||
//   s.replace(/_/g, " ");

// const PRIORITY_OPTIONS = [
//   { value: "low", label: "Low" },
//   { value: "medium", label: "Medium" },
//   { value: "high", label: "High" },
//   { value: "urgent", label: "Urgent" },
// ];

// // Clickable cell triggers: NO background change on hover — only the border lights up.
// const CELL_TRIGGER =
//   "cursor-pointer border border-transparent bg-transparent outline-none transition-[border-color,box-shadow] " +
//   "hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 " +
//   "focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/30 " +
//   "data-[state=open]:border-blue-500 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/20";

// // Status / priority popover (pill list with a check on the active row)
// const PILL_MENU =
//   "w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900";
// const PILL_ITEM =
//   "flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 focus:bg-slate-50 dark:focus:bg-slate-800";

// const ASSIGNEE_AVATAR_COLORS = [
//   "bg-violet-500", "bg-pink-500", "bg-indigo-500", "bg-rose-500",
//   "bg-emerald-500", "bg-orange-500", "bg-teal-500", "bg-sky-500",
// ];

// const ACTIVITY_TYPES = [
//   { value: "call", label: "Call" },
//   { value: "meeting", label: "Meeting" },
//   { value: "email", label: "Email" },
//   { value: "whatsapp", label: "WhatsApp" },
//   { value: "demo", label: "Demo" },
//   { value: "site_visit", label: "Site Visit" },
//   { value: "follow_up", label: "Follow-up" },
//   { value: "other", label: "Other" },
// ];

// export const Route = defineRoute("/_authenticated/leads")({
//   head: () => ({ meta: [{ title: "Leads — DigiCRM AI" }] }),
//   validateSearch: (search: Record<string, unknown>): { status?: string } => ({
//     status:
//       typeof search.status === "string" && VALID_STATUSES.includes(search.status)
//         ? search.status
//         : undefined,
//   }),
//   component: LeadsPage,
// });

// interface Lead {
//   id: number;
//   tenant_id: number;
//   name: string | null;
//   email: string | null;
//   phone: string | null;
//   company: string | null;
//   company_name?: string | null;
//   designation: string | null;
//   message: string | null;
//   source: string;
//   status: string;
//   priority: string;
//   value: string | number;
//   estimated_value: string | number;
//   assigned_to: number | null;
//   contact_id?: number | null;
//   industry?: string | null;
//   city?: string | null;
//   country?: string | null;
//   state?: string | null;
//   score: number;
//   custom_fields: Record<string, any>;
//   created_at: string;
//   updated_at: string;
// }

// type LeadsResponse = Lead[];

// interface Tenant {
//   id: number;
//   name?: string;
//   company_name?: string;
// }

// interface ContactLite {
//   id: number;
//   first_name: string;
//   last_name: string | null;
//   email: string | null;
//   phone: string | null;
//   designation: string | null;
//   company_id?: number | null;
// }

// interface ContactFull extends ContactLite {
//   tags?: string[];
// }

// interface CompanyLite {
//   id: number;
//   name: string;
// }

// interface LeadStats {
//   total: number;
//   new: number;
//   contacted: number;
//   qualified: number;
//   proposal_sent?: number;
//   won: number;
//   lost: number;
// }

// interface LeadsPaginatedResponse {
//   items: Lead[];
//   meta: {
//     total_items: number;
//     total_pages: number;
//     current_page: number;
//     page_size: number;
//     has_next: boolean;
//     has_previous: boolean;
//   };
// }

// interface CreateLeadPayload {
//   name: string;
//   email: string;
//   phone: string;
//   company: string;
//   industry: string;
//   city: string;
//   country: string;
//   state: string;
//   designation: string;
//   message: string;
//   source: string;
//   priority: string;
//   value: string;
//   assigned_to?: string;
// }

// interface UpdateLeadPayload {
//   name: string;
//   email: string;
//   phone: string;
//   company: string;
//   industry: string;
//   city: string;
//   country: string;
//   designation: string;
//   message: string;
//   status: string;
//   priority: string;
//   value: string;
// }

// interface ImportLeadsResult {
//   total_rows: number;
//   imported: number;
//   failed: number;
//   errors: string[];
// }

// interface ScheduleForm {
//   activity_type: string;
//   title: string;
//   notes: string;
//   scheduled_at: string;
//   duration_minutes: string;
//   reminder_minutes_before: string;
//   priority: string;
//   meeting_url: string;
// }

// const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
// const DEFAULT_PAGE_SIZE = 10;
// const FETCH_MAX_BATCHES = 50;

// // ════════════════════════════════════════════════════════════
// // STATUS COLORS — 6 visibly distinct hues
// // new       → sky blue
// // contacted → amber/orange
// // qualified → fuchsia/magenta
// // proposal  → indigo/violet
// // won       → emerald/green
// // lost      → rose/red
// // ════════════════════════════════════════════════════════════
// const statusColors: Record<string, string> = {
//   new:
//     "bg-sky-100 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
//   attempt_to_call:
//     "bg-lime-100 text-lime-800 ring-1 ring-lime-200 dark:bg-lime-500/15 dark:text-lime-300 dark:ring-lime-500/30",
//   call_again:
//     "bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30",
//   contacted:
//     "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
//   qualified:
//     "bg-fuchsia-100 text-fuchsia-700 ring-1 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:ring-fuchsia-500/30",
//   proposal_sent:
//     "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
//   won:
//     "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
//   lost:
//     "bg-rose-100 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
// };

// // ════════════════════════════════════════════════════════════
// // PRIORITY COLORS — 4 distinctly different from status palette
// // low    → slate/gray
// // medium → teal
// // high   → orange (different from status "contacted" amber by
// //          using solid orange tones + flame icon)
// // urgent → red (distinct from "lost" rose by using solid red)
// // ════════════════════════════════════════════════════════════
// const priorityColors: Record<string, string> = {
//   low:
//     "bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
//   medium:
//     "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30",
//   high:
//     "bg-orange-500 text-white ring-1 ring-orange-600 dark:bg-orange-500/90 dark:text-white dark:ring-orange-400/40",
//   urgent:
//     "bg-red-600 text-white ring-1 ring-red-700 dark:bg-red-600 dark:text-white dark:ring-red-400/40",
// };

// type IconType = React.ComponentType<{ className?: string }>;

// const statusIcons: Record<string, IconType> = {
//   new: Sparkles,
//   attempt_to_call: PhoneMissed,
//   call_again: PhoneForwarded,
//   contacted: PhoneCall,
//   qualified: BadgeCheck,
//   proposal_sent: FileText,
//   won: Trophy,
//   lost: XCircle,
// };

// const priorityIcons: Record<string, IconType> = {
//   low: ArrowDown,
//   medium: Minus,
//   high: ArrowUp,
//   urgent: Flame,
// };

// const sourceColors: Record<string, string> = {
//   referral: "bg-sky-50 text-sky-600 dark:bg-violet-500/20 dark:text-violet-300",
//   webhook: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
//   manual: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
//   website: "bg-violet-50 text-violet-600 dark:bg-blue-500/20 dark:text-blue-300",
// };

// const avatarColors = [
//   "bg-blue-100 text-blue-700 dark:bg-blue-600 dark:text-white",
//   "bg-pink-100 text-pink-700 dark:bg-pink-600 dark:text-white",
//   "bg-emerald-100 text-emerald-700 dark:bg-emerald-600 dark:text-white",
//   "bg-orange-100 text-orange-700 dark:bg-orange-600 dark:text-white",
//   "bg-violet-100 text-violet-700 dark:bg-violet-600 dark:text-white",
//   "bg-teal-100 text-teal-700 dark:bg-teal-600 dark:text-white",
//   "bg-rose-100 text-rose-700 dark:bg-rose-600 dark:text-white",
//   "bg-amber-100 text-amber-700 dark:bg-amber-600 dark:text-white",
// ];

// function getInitials(name: string | null | undefined, fallback?: string | null): string {
//   const src = (name || fallback || "?").trim();
//   const parts = src.split(/\s+/);
//   const first = parts[0]?.[0] ?? "?";
//   const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
//   return (first + last).toUpperCase();
// }

// const emptyForm: CreateLeadPayload = {
//   name: "", email: "", phone: "", company: "",
//   industry: "", city: "", country: "", state: "", designation: "",
//   message: "", source: "manual", priority: "medium", value: "",
//   assigned_to: "",
// };

// const emptyScheduleForm: ScheduleForm = {
//   activity_type: "call",
//   title: "",
//   notes: "",
//   scheduled_at: "",
//   duration_minutes: "30",
//   reminder_minutes_before: "15",
//   priority: "medium",
//   meeting_url: "",
// };

// function getLeadAmount(lead: Lead): number {
//   const est = Number(lead.estimated_value);
//   if (Number.isFinite(est) && est > 0) return est;
//   const val = Number(lead.value);
//   if (Number.isFinite(val) && val > 0) return val;
//   return 0;
// }

// function resolveLead(lead: Lead): Lead {
//   const cf = lead.custom_fields ?? {};
//   return {
//     ...lead,
//     company: lead.company || lead.company_name || cf.company || null,
//     designation: lead.designation || cf.designation || null,
//     custom_fields: cf,
//   };
// }

// function getExtra(lead: Lead, key: "industry" | "city" | "country"): string {
//   const v = lead[key] ?? lead.custom_fields?.[key];
//   return typeof v === "string" ? v : "";
// }

// async function fetchLeadDetail(lead: Lead): Promise<Lead> {
//   let full: Lead = lead;
//   try {
//     const detail = await apiFetch<Lead>(`/api/v1/leads/${lead.id}`);
//     full = { ...lead, ...detail };
//   } catch { }
//   full = resolveLead(full);
//   if (!full.designation && full.contact_id) {
//     try {
//       const c = await apiFetch<ContactLite>(`/api/v1/contacts/${full.contact_id}`);
//       if (c?.designation) full = { ...full, designation: c.designation };
//     } catch { }
//   }
//   return full;
// }

// function toUpdatePayload(input: Lead): UpdateLeadPayload {
//   const lead = resolveLead(input);
//   const amount = getLeadAmount(lead);
//   return {
//     name: lead.name ?? "",
//     email: lead.email ?? "",
//     phone: lead.phone ?? "",
//     company: lead.company ?? "",
//     industry: getExtra(lead, "industry"),
//     city: getExtra(lead, "city"),
//     country: getExtra(lead, "country"),
//     designation: lead.designation ?? "",
//     message: lead.message ?? "",
//     status: lead.status ?? "new",
//     priority: lead.priority ?? "medium",
//     value: amount > 0 ? String(amount) : "",
//   };
// }

// const sanitizeNumericInput = (raw: string) => {
//   let cleaned = raw.replace(/[^0-9.]/g, "");
//   const firstDot = cleaned.indexOf(".");
//   if (firstDot !== -1) {
//     cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
//   }
//   return cleaned;
// };

// const sanitizeIntInput = (raw: string) => raw.replace(/[^0-9]/g, "");

// const toNumber = (v: string) => {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// };

// const tenantLabel = (t: Tenant) =>
//   t.name ?? t.company_name ?? `Tenant #${t.id}`;

// function getUserDisplayName(
//   userId: number | null | undefined,
//   users: any[]
// ): string | null {
//   if (!userId) return null;
//   const u = users.find((x: any) => String(x.id) === String(userId));
//   if (!u) return null;
//   return u.full_name || u.name || u.email || null;
// }

// async function mirrorLeadToCompany(
//   lead: Lead,
//   extras?: { industry?: string; city?: string; country?: string }
// ): Promise<number | null> {
//   const name = (lead.company || lead.company_name || "").trim();
//   if (!name) return null;
//   let existing: CompanyLite[] = [];
//   try {
//     const res = await apiFetch<CompanyLite[] | { items: CompanyLite[] }>("/api/v1/companies");
//     existing = Array.isArray(res) ? res : res.items ?? [];
//   } catch { existing = []; }
//   const match = existing.find((c) => c.name?.trim().toLowerCase() === name.toLowerCase());
//   if (match) return match.id;
//   const payload: Record<string, unknown> = { name, tags: [], status: "active" };
//   if (lead.message?.trim()) payload.notes = lead.message.trim();
//   if (extras?.industry?.trim()) payload.industry = extras.industry.trim();
//   const location = [extras?.city?.trim(), extras?.country?.trim()].filter(Boolean).join(", ");
//   if (location) payload.location = location;
//   const created = await apiFetch<CompanyLite>("/api/v1/companies", {
//     method: "POST", body: JSON.stringify(payload),
//   });
//   return created?.id ?? null;
// }

// async function mirrorLeadToContact(lead: Lead, companyId?: number | null): Promise<void> {
//   const email = lead.email?.trim() || null;
//   const phone = lead.phone?.trim() || null;
//   if (!email) return;
//   if (lead.contact_id) return;
//   let existing: ContactLite[] = [];
//   try {
//     const res = await apiFetch<ContactLite[] | { items: ContactLite[] }>(
//       `/api/v1/contacts?search=${encodeURIComponent(email)}&limit=50`
//     );
//     existing = Array.isArray(res) ? res : res.items ?? [];
//   } catch { existing = []; }
//   const match = existing.find((c) => c.email?.toLowerCase() === email.toLowerCase());
//   if (match) {
//     if (companyId && !match.company_id) {
//       await apiFetch(`/api/v1/contacts/${match.id}`, {
//         method: "PUT", body: JSON.stringify({ company_id: companyId }),
//       });
//     }
//     return;
//   }
//   const fullName = (lead.name || "").trim();
//   const [firstName, ...rest] = fullName.split(/\s+/);
//   const lastName = rest.join(" ") || null;
//   const payload: Record<string, unknown> = {
//     first_name: firstName || fullName || email.split("@")[0] || "Unknown",
//     email, tags: [], status: "active",
//   };
//   if (lastName) payload.last_name = lastName;
//   if (phone) payload.phone = phone;
//   if (lead.designation?.trim()) payload.designation = lead.designation.trim();
//   if (lead.message?.trim()) payload.notes = lead.message.trim();
//   if (companyId) payload.company_id = companyId;
//   await apiFetch("/api/v1/contacts", { method: "POST", body: JSON.stringify(payload) });
// }

// async function findContactForLead(lead: Lead): Promise<ContactFull | null> {
//   if (lead.contact_id) {
//     try {
//       return await apiFetch<ContactFull>(`/api/v1/contacts/${lead.contact_id}`);
//     } catch { }
//   }
//   const email = lead.email?.trim();
//   if (!email) return null;
//   try {
//     const res = await apiFetch<ContactFull[] | { items: ContactFull[] }>(
//       `/api/v1/contacts?search=${encodeURIComponent(email)}&limit=50`
//     );
//     const list = Array.isArray(res) ? res : res.items ?? [];
//     return list.find((c) => c.email?.toLowerCase() === email.toLowerCase()) ?? null;
//   } catch {
//     return null;
//   }
// }

// async function setLeadPriority(lead: Lead, on: boolean): Promise<void> {
//   const full = await fetchLeadDetail(lead);
//   let contact = await findContactForLead(full);
//   if (!contact && on) {
//     let companyId: number | null = null;
//     try { companyId = await mirrorLeadToCompany(full); } catch { }
//     await mirrorLeadToContact(full, companyId);
//     contact = await findContactForLead({ ...full, contact_id: null });
//   }
//   if (!contact) {
//     throw new Error(`No contact found for lead #${lead.id} (an email is required)`);
//   }
//   const tags = (contact.tags ?? []).filter((t) => t !== PRIORITY_TAG);
//   if (on) tags.push(PRIORITY_TAG);
//   await apiFetch(`/api/v1/contacts/${contact.id}`, {
//     method: "PUT",
//     body: JSON.stringify({ tags }),
//   });
//   await apiFetch(`/api/v1/leads/${lead.id}`, {
//     method: "PUT",
//     body: JSON.stringify({
//       custom_fields: { ...(full.custom_fields ?? {}), on_priority: on },
//     }),
//   });
// }

// function LeadsPage() {
//   const qc = useQueryClient();
//   const { format: formatCurrency } = useCurrency();
//   const { hasRole, loading: authLoading, user } = useAuth();
//   const { role: permissionsRole } = usePermissions();

//   // PermissionsContext login ke baad late load hota hai, isliye useAuth ke user.role ko fallback rakho
//   const normalizeRole = (r: unknown) =>
//     String(r ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
//   const role = normalizeRole(permissionsRole) || normalizeRole((user as any)?.role);
//   const isSuperadmin = hasRole("super_admin");
  
//   // const isExecutive = role === "sales_executive" || role === "executive";
//   // const isAdminOrManager = role === "admin" || role === "manager" || role === "sales_manager" || isSuperadmin;
//   const isAdminOrManager = role === "admin" || role === "manager" || role === "sales_manager" || isSuperadmin;
//   const isExecutive = !isAdminOrManager && role !== "";

//   const canWrite = true;
//   const canEditLead = true;
//   const currentUserId = user?.id ? Number(user.id) : null;
// const [editingStatusKey, setEditingStatusKey] = useState<string | null>(null);
// const [statusDraft, setStatusDraft] = useState("");

// const { data: statusLabelsData } = useQuery({
//   queryKey: ["lead-status-labels"],
//   queryFn: () =>
//     apiFetch<{ labels: Record<string, string> }>(
//       "/api/v1/leads/status-labels"
//     ),
//   enabled: !authLoading && !isSuperadmin,
// });

// const statusLabels = statusLabelsData?.labels ?? {};

// const renameLeadStatus = useMutation({
//   mutationFn: ({
//     status,
//     label,
//   }: {
//     status: string;
//     label: string;
//   }) =>
//     apiFetch<{ labels: Record<string, string> }>(
//       "/api/v1/leads/status-labels",
//       {
//         method: "PUT",
//         body: JSON.stringify({ status, label }),
//       }
//     ),

//   onSuccess: (result) => {
//     qc.setQueryData(["lead-status-labels"], result);
//     setEditingStatusKey(null);
//     setStatusDraft("");
//     toast.success("Status name updated");
//   },

//   onError: (err) => {
//     toast.error(
//       err instanceof Error ? err.message : "Failed to rename status"
//     );
//   },
// });

//   const [page, setPage] = useState(0);
//   const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
//   const [search, setSearch] = useState("");
//   const { status: urlStatus } = Route.useSearch();
//   const [statusFilter, setStatusFilter] = useState(urlStatus ?? "all");
//   useEffect(() => {
//     setStatusFilter(urlStatus ?? "all");
//     setPage(0);
//   }, [urlStatus]);
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [tenantFilter, setTenantFilter] = useState("all");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [filtersOpen, setFiltersOpen] = useState(false);

//   const [createOpen, setCreateOpen] = useState(false);
//   const [form, setForm] = useState<CreateLeadPayload>(emptyForm);
//   const countries = useMemo(() => Country.getAllCountries(), []);
//   const selectedCountry = countries.find((country) => country.name === form.country);
//   const states = useMemo(
//     () => (selectedCountry ? State.getStatesOfCountry(selectedCountry.isoCode) : []),
//     [selectedCountry],
//   );
//   const [viewingLead, setViewingLead] = useState<Lead | null>(null);
//   const [viewLoading, setViewLoading] = useState(false);
//   const [editingLead, setEditingLead] = useState<Lead | null>(null);
//   const [editForm, setEditForm] = useState<UpdateLeadPayload | null>(null);
//   const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

//   const [view360Id, setView360Id] = useState<number | null>(null);

//   const [scheduleFor, setScheduleFor] = useState<Lead | null>(null);
//   const [scheduleForm, setScheduleForm] = useState<ScheduleForm>(emptyScheduleForm);
//   const [scheduleFile, setScheduleFile] = useState<File | null>(null);
//   const scheduleFileRef = useRef<HTMLInputElement>(null);

//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [importResultOpen, setImportResultOpen] = useState(false);
//   const [importGuideOpen, setImportGuideOpen] = useState(false);
//   const [importResult, setImportResult] = useState<ImportLeadsResult | null>(null);
//   const [exportOpen, setExportOpen] = useState(false);
//   const [selectMenuOpen, setSelectMenuOpen] = useState(false);
//   const [loadAllMode, setLoadAllMode] = useState(false);
//   const pendingSelectAll = useRef(false);

//   const { data: leadsData, isLoading, isFetching, error } = useQuery({
//     queryKey: ["leads", isSuperadmin, page, pageSize, search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo],
//     enabled: !authLoading,
//     queryFn: async () => {
//       const base = isSuperadmin ? "/api/v1/superadmin/leads" : "/api/v1/leads";
//       const params = new URLSearchParams();

//       params.append("page", String(page + 1));
//       params.append("size", String(pageSize));

//       if (search) params.append("search", search);
//       if (statusFilter !== "all") params.append("status", statusFilter);
//       if (priorityFilter !== "all") params.append("priority", priorityFilter);
//       if (dateFrom) params.append("from_date", dateFrom);
//       if (dateTo) params.append("to_date", dateTo);

//       if (isSuperadmin && tenantFilter !== "all") params.append("tenant_id", tenantFilter);

//       const res = await apiFetch<LeadsPaginatedResponse>(`${base}?${params.toString()}`);

//       // Backward compatibility fallback (Agar backend purana array bhej raha ho)
//       if (Array.isArray(res)) {
//         return { items: res, meta: { total_items: res.length, total_pages: 1, current_page: 1, page_size: 100, has_next: false, has_previous: false } };
//       }

//       return res;
//     },
//   });
//   const { data: allLeadsItems, isFetching: loadingAll } = useQuery({
//     queryKey: ["leads", "all", isSuperadmin, search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo],
//     enabled: !authLoading && loadAllMode,
//     queryFn: async () => {
//       const base = isSuperadmin ? "/api/v1/superadmin/leads" : "/api/v1/leads";
//       const all: Lead[] = [];
//       for (let p = 1; p <= FETCH_MAX_BATCHES; p++) {
//         const params = new URLSearchParams({ page: String(p), size: "100" });
//         if (search) params.append("search", search);
//         if (statusFilter !== "all") params.append("status", statusFilter);
//         if (priorityFilter !== "all") params.append("priority", priorityFilter);
//         if (dateFrom) params.append("from_date", dateFrom);
//         if (dateTo) params.append("to_date", dateTo);
//         if (isSuperadmin && tenantFilter !== "all") params.append("tenant_id", tenantFilter);
//         const res = await apiFetch<LeadsPaginatedResponse | Lead[]>(`${base}?${params.toString()}`);
//         if (Array.isArray(res)) return res;
//         all.push(...res.items);
//         if (!res.meta?.has_next) break;
//       }
//       return all;
//     },
//   });

//   const { data: stats } = useQuery({
//     queryKey: ["leads", "stats"],
//     queryFn: () => apiFetch<LeadStats>("/api/v1/leads/stats"),
//     enabled: !authLoading && !isSuperadmin,
//   });

//   const { data: tenants } = useQuery({
//     queryKey: ["superadmin", "clients"],
//     queryFn: async () => {
//       const res = await apiFetch<Tenant[] | { items: Tenant[] }>("/api/v1/superadmin/clients");
//       return Array.isArray(res) ? res : res.items ?? [];
//     },
//     enabled: isSuperadmin,
//   });

//   const { data: users = [] } = useQuery({
//     queryKey: ["users-list"],
//     queryFn: async () => {
//       const res = await apiFetch<any>("/api/v1/users/assignees");
//       return Array.isArray(res) ? res : res?.data ?? res?.items ?? [];
//     },
//   });

//   // /users/assignees may not include phone numbers — try the full users list and merge by id.
//   const { data: usersFull = [] } = useQuery({
//     queryKey: ["users-full-directory"],
//     enabled: !authLoading && isAdminOrManager,
//     queryFn: async () => {
//       try {
//         const res = await apiFetch<any>("/api/v1/users");
//         return Array.isArray(res) ? res : res?.data ?? res?.items ?? res?.users ?? [];
//       } catch {
//         return [];
//       }
//     },
//     retry: false,
//   });

//   const userDirectory = useMemo(() => {
//     const byId = new Map<string, any>();
//     for (const u of usersFull as any[]) byId.set(String(u.id), u);
//     return (users as any[]).map((u) => ({
//       ...(byId.get(String(u.id)) ?? {}), ...u,
//       phone: pickPhone(u) ?? pickPhone(byId.get(String(u.id)))
//     }));
//   }, [users, usersFull]);

//   const isAdminRole = role === "admin";
//   const isManagerRole = role === "manager" || role === "sales_manager";
//   const canBulk = !isSuperadmin && (isAdminOrManager || isExecutive);
//   const canAssign = !isSuperadmin && (isAdminRole || isManagerRole);
//   const canQuickAct = !isSuperadmin;

//   // const assignableUsers = useMemo(() => {
//   //   const allowed = isAdminRole
//   //     ? [...MANAGER_ROLES, ...EXECUTIVE_ROLES]
//   //     : isManagerRole
//   //       ? EXECUTIVE_ROLES
//   //       : [];
//   //   return (users as any[]).filter((u) => allowed.includes(String(u.role)));
//   // }, [users, isAdminRole, isManagerRole]);
//   const BUILTIN_ROLE_NAMES = [
//     "super_admin", "admin", "manager", "sales_manager", "executive", "sales_executive",
//   ];

//   const assignableUsers = useMemo(() => {
//       const isCustom = (r: unknown) => !BUILTIN_ROLE_NAMES.includes(normalizeRole(r));
//     const allowed = isAdminRole
//       ? [...MANAGER_ROLES, ...EXECUTIVE_ROLES]
//       : isManagerRole
//         ? EXECUTIVE_ROLES
//         : [];
//     return (users as any[]).filter(
//       (u) =>
//         (isAdminRole || isManagerRole) &&
//         (allowed.includes(String(u.role)) || isCustom(u.role))
//     );
//   }, [users, isAdminRole, isManagerRole]);

//   const assigneeOptions = useMemo(() => {
//     const list = [...assignableUsers];
//     if (currentUserId && !list.some((u: any) => Number(u.id) === currentUserId)) {
//       const me = (users as any[]).find((u) => Number(u.id) === currentUserId);
//       if (me) list.unshift(me);
//     }
//     return list;
//   }, [assignableUsers, users, currentUserId]);

//   const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

//   const invalidateLeadRelated = () => {
//     qc.invalidateQueries({ queryKey: ["leads"] });
//     qc.invalidateQueries({ queryKey: ["contacts"] });
//     qc.invalidateQueries({ queryKey: ["companies"] });
//     qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
//     qc.invalidateQueries({ queryKey: ["kpi"] });
//   };

//   const bulkAction = useMutation({
//     mutationFn: async (args: {
//       kind: "status" | "assign" | "priority";
//       leads: Lead[];
//       value: any;
//     }) => {
//       const results = await Promise.allSettled(
//         args.leads.map((l) => {
//           if (args.kind === "status")
//             return apiFetch(`/api/v1/leads/${l.id}`, {
//               method: "PUT", body: JSON.stringify({ status: args.value }),
//             });
//           if (args.kind === "assign")
//             return apiFetch(`/api/v1/leads/${l.id}`, {
//               method: "PUT", body: JSON.stringify({ assigned_to: args.value }),
//             });
//           return setLeadPriority(l, Boolean(args.value));
//         })
//       );
//       const ok = results.filter((r) => r.status === "fulfilled").length;
//       return { ok, failed: results.length - ok };
//     },
//     onSuccess: ({ ok, failed }) => {
//       if (failed > 0) toast.warning(`${ok} lead(s) updated, ${failed} failed`);
//       else toast.success(`${ok} lead(s) updated`);
//       setSelectedIds(new Set());
//       invalidateLeadRelated();
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Bulk action failed"),
//   });

//   const togglePriority = useMutation({
//     mutationFn: ({ lead, on }: { lead: Lead; on: boolean }) => setLeadPriority(lead, on),
//     onSuccess: (_d, { on }) => {
//       toast.success(on ? "Marked as priority" : "Priority removed");
//       invalidateLeadRelated();
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to update priority"),
//   });

    
//   const changeStatus = useMutation({
//     mutationFn: ({ id, status }: { id: number; status: string }) =>
//       // ⭐ PUT ki jagah PATCH endpoint use karein
//       apiFetch(`/api/v1/leads/${id}/status`, {
//         method: "PATCH", 
//         body: JSON.stringify({ status }),
//       }),
//     onSuccess: () => {
//       toast.success("Status updated");
//       invalidateLeadRelated();
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to update status"),
//   });

//   const changePriority = useMutation({
//     mutationFn: ({ id, priority }: { id: number; priority: string }) =>
//       apiFetch(`/api/v1/leads/${id}`, {
//         method: "PUT", body: JSON.stringify({ priority }),
//       }),
//     onSuccess: () => {
//       toast.success("Priority updated");
//       invalidateLeadRelated();
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to update priority"),
//   });

//   const createSchedule = useMutation({
//     mutationFn: async ({ lead, form, file }: { lead: Lead; form: ScheduleForm; file: File | null }) => {
//       let attachment_url: string | undefined;
//       let attachment_name: string | undefined;
//       if (file) {
//         const fd = new FormData();
//         fd.append("file", file);
//         const up = await apiUpload<{ url: string; name: string }>(
//           "/api/v1/lead-schedules/upload", fd
//         );
//         attachment_url = up.url;
//         attachment_name = up.name;
//       }
//       const typeLabel =
//         ACTIVITY_TYPES.find((t) => t.value === form.activity_type)?.label ?? form.activity_type;
//       return apiFetch("/api/v1/lead-schedules", {
//         method: "POST",
//         body: JSON.stringify({
//           lead_id: lead.id,
//           activity_type: form.activity_type,
//           activity_label: typeLabel,
//           title: form.title.trim(),
//           notes: form.notes.trim() || null,
//           attachment_url: form.meeting_url.trim() || null,
//           attachment_name,
//           scheduled_at: new Date(form.scheduled_at).toISOString(),
//           duration_minutes: toNumber(form.duration_minutes) || 30,
//           reminder_minutes_before: toNumber(form.reminder_minutes_before),
//           priority: form.priority,
//         }),
//       });
//     },
//     onSuccess: () => {
//       toast.success("Activity scheduled");
//       closeScheduleDialog();
//       qc.invalidateQueries({ queryKey: ["lead-schedules"] });
//       qc.invalidateQueries({ queryKey: ["lead-360"] });
//       qc.invalidateQueries({ queryKey: ["calendar"] });
//       qc.invalidateQueries({ queryKey: ["notifications"] });
//       qc.invalidateQueries({ queryKey: ["notifications-unread-count"] });
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to schedule activity"),
//   });

//   const openScheduleDialog = (lead: Lead) => {
//     const now = new Date();
//     now.setSeconds(0, 0);
//     now.setMinutes(Math.ceil(now.getMinutes() / 5) * 5);
//     const pad = (n: number) => String(n).padStart(2, "0");
//     const localNow =
//       `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
//       `T${pad(now.getHours())}:${pad(now.getMinutes())}`;

//     setScheduleFor(lead);
//     setScheduleForm({ ...emptyScheduleForm, title: "", scheduled_at: localNow });
//     setScheduleFile(null);
//   };

//   const closeScheduleDialog = () => {
//     setScheduleFor(null);
//     setScheduleForm(emptyScheduleForm);
//     setScheduleFile(null);
//     if (scheduleFileRef.current) scheduleFileRef.current.value = "";
//   };

//   const handleScheduleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!scheduleFor) return;
//     if (!scheduleForm.title.trim()) {
//       toast.error("Please enter a title");
//       return;
//     }
//     if (!scheduleForm.scheduled_at) {
//       toast.error("Please choose a date and time");
//       return;
//     }
//     createSchedule.mutate({ lead: scheduleFor, form: scheduleForm, file: scheduleFile });
//   };

//   const createLead = useMutation({
//     mutationFn: async (payload: CreateLeadPayload) => {
//       const numericValue = toNumber(payload.value);
//       const created = await apiFetch<Lead>("/api/v1/leads", {
//         method: "POST",
//         body: JSON.stringify({
//           ...payload,
//           company: payload.company.trim(),
//           company_name: payload.company.trim(),
//           state: undefined,
//           estimated_value: numericValue,
//           assigned_to: payload.assigned_to ? Number(payload.assigned_to) : null,
//           custom_fields: {
//             designation: payload.designation.trim(),
//             industry: payload.industry.trim(),
//             city: payload.city.trim(),
//             country: payload.country.trim(),
//             state: payload.state.trim(),
//           },
//         }),
//       });
//       const newLead: Lead = {
//         ...created,
//         name: created.name || payload.name || null,
//         email: created.email || payload.email || null,
//         phone: created.phone || payload.phone || null,
//         company: created.company || payload.company || null,
//         designation: created.designation || payload.designation || null,
//         message: created.message || payload.message || null,
//       };
//       let companyId: number | null = null;
//       try {
//         companyId = await mirrorLeadToCompany(newLead, {
//           industry: payload.industry, city: payload.city, country: payload.country,
//         });
//       } catch (err) { console.error("[leads] mirror to companies failed:", err); }
//       try { await mirrorLeadToContact(newLead, companyId); }
//       catch (err) { console.error("[leads] mirror to contacts failed:", err); }
//       return newLead;
//     },
//     onSuccess: () => {
//       toast.success("Lead created");
//       setForm(emptyForm);
//       setCreateOpen(false);
//       invalidateLeadRelated();
//       qc.invalidateQueries({ queryKey: ["companies-lite"] });
//     },
//     onError: (err) => {
//       toast.error(err instanceof Error ? err.message : "Failed to create lead");
//     },
//   });

//   const handleCreateSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!form.name.trim() && !form.email.trim() && !form.phone.trim()) {
//       toast.error("Add at least a name, email, or phone");
//       return;
//     }
//     if (!form.email.trim()) {
//       toast.warning("No email provided — a matching contact will not be created automatically.");
//     }
//     createLead.mutate(form);
//   };

//   const updateLead = useMutation({
//     mutationFn: async ({ id, payload, customFields, nextStage }: {
//       id: number;
//       payload: UpdateLeadPayload;
//       customFields?: Record<string, any>;
//     }) => {
//       const numericValue = toNumber(payload.value);
//       const saved = await apiFetch<Lead>(`/api/v1/leads/${id}`, {
//         method: "PUT",
//         body: JSON.stringify({
//           ...payload,
//           company: payload.company.trim(),
//           company_name: payload.company.trim(),
//           estimated_value: numericValue,
//           custom_fields: {
//             ...(customFields ?? {}),
//             designation: payload.designation.trim(),
//             industry: payload.industry.trim(),
//             city: payload.city.trim(),
//             country: payload.country.trim(),
//           },
//         }),
//       });
//       const updated: Lead = {
//         ...saved,
//         name: saved.name || payload.name || null,
//         email: saved.email || payload.email || null,
//         phone: saved.phone || payload.phone || null,
//         company: saved.company || payload.company || null,
//         designation: saved.designation || payload.designation || null,
//         message: saved.message || payload.message || null,
//       };
//       let companyId: number | null = null;
//       try {
//         companyId = await mirrorLeadToCompany(updated, {
//           industry: payload.industry, city: payload.city, country: payload.country,
//         });
//       } catch (err) { console.error("[leads] sync company failed:", err); }
//       try {
//         if (updated.contact_id) {
//           const contactPayload: Record<string, unknown> = {};
//           if (updated.name) {
//             const [first, ...rest] = updated.name.trim().split(/\s+/);
//             contactPayload.first_name = first || updated.name;
//             contactPayload.last_name = rest.join(" ") || null;
//           }
//           if (updated.email?.trim()) contactPayload.email = updated.email.trim();
//           if (updated.phone?.trim()) contactPayload.phone = updated.phone.trim();
//           if (updated.designation?.trim()) contactPayload.designation = updated.designation.trim();
//           if (updated.message?.trim()) contactPayload.notes = updated.message.trim();
//           if (companyId) contactPayload.company_id = companyId;
//           await apiFetch(`/api/v1/contacts/${updated.contact_id}`, {
//             method: "PUT", body: JSON.stringify(contactPayload),
//           });
//         } else {
//           await mirrorLeadToContact(updated, companyId);
//         }
//       } catch (err) { console.error("[leads] sync contact failed:", err); }
//       return updated;
//     },
//     onSuccess: () => {
//       toast.success("Lead updated");
//       setEditingLead(null);
//       setEditForm(null);
//       invalidateLeadRelated();
//       qc.invalidateQueries({ queryKey: ["lead-360"] });
//       qc.invalidateQueries({ queryKey: ["companies-lite"] });
//     },
//     onError: (err) => {
//       toast.error(err instanceof Error ? err.message : "Failed to update lead");
//     },
//   });

//   const deleteLead = useMutation({
//     mutationFn: (id: number) =>
//       apiFetch<{ message: string }>(`/api/v1/leads/${id}`, { method: "DELETE" }),
//     onSuccess: () => {
//       toast.success("Lead deleted");
//       setDeleteConfirmOpen(false);
//       setEditingLead(null);
//       setEditForm(null);
//       qc.invalidateQueries({ queryKey: ["leads"] });
//       qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
//       qc.invalidateQueries({ queryKey: ["kpi"] });
//     },
//     onError: (err) => {
//       toast.error(err instanceof Error ? err.message : "Failed to delete lead");
//     },
//   });

//   const assignLead = useMutation({
//     mutationFn: ({ id, assigned_to }: { id: number; assigned_to: number | null }) =>
//       apiFetch(`/api/v1/leads/${id}`, {
//         method: "PUT",
//         body: JSON.stringify({ assigned_to }),
//       }),
//     onSuccess: () => {
//       toast.success("Lead assigned");
//       qc.invalidateQueries({ queryKey: ["leads"] });
//     },
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to assign lead"),
//   });

//   const importLeads = useMutation({
//     mutationFn: (file: File) => {
//       const formData = new FormData();
//       formData.append("file", file);
//       return apiUpload<ImportLeadsResult>("/api/v1/leads/import", formData);
//     },
//     onSuccess: (result) => {
//       setImportResult(result);
//       setImportResultOpen(true);
//       invalidateLeadRelated();
//       qc.invalidateQueries({ queryKey: ["companies-lite"] });
//     },
//     onError: (err) => {
//       toast.error(err instanceof Error ? err.message : "Failed to import leads");
//     },
//   });

//   const exportLeads = useMutation({
//     mutationFn: () => {
//       const params = new URLSearchParams();
//       if (statusFilter !== "all") params.append("status", statusFilter);
//       const query = params.toString();
//       const filename = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
//       return apiDownload(`/api/v1/leads/export${query ? `?${query}` : ""}`, filename);
//     },
//     onSuccess: () => toast.success("Export downloaded"),
//     onError: (err) =>
//       toast.error(err instanceof Error ? err.message : "Failed to export leads"),
//   });

//   const openEditDialog = (lead: Lead) => {
//     if (!canWrite) return;
//     setEditingLead(lead);
//     setEditForm(toUpdatePayload(lead));
//   };

//   const openViewDialog = async (lead: Lead) => {
//     setViewingLead(resolveLead(lead));
//     setViewLoading(true);
//     const full = await fetchLeadDetail(lead);
//     setViewingLead((cur) => (cur && cur.id === lead.id ? full : cur));
//     setViewLoading(false);
//   };

//   const openEditFromRow = async (lead: Lead) => {
//     if (!canWrite) return;
//     const full = await fetchLeadDetail(lead);
//     openEditDialog(full);
//   };

//   const closeEditDialog = () => {
//     setEditingLead(null);
//     setEditForm(null);
//   };

//   const handleUpdateSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!canWrite || !editingLead || !editForm) return;
//     updateLead.mutate({
//       id: editingLead.id,
//       payload: editForm,
//       customFields: editingLead.custom_fields,
//     });
//   };

//   const handleDeleteConfirmed = () => {
//     if (!canWrite || !editingLead) return;
//     deleteLead.mutate(editingLead.id);
//   };

//   const handleImportClick = () => { fileInputRef.current?.click(); };
//   const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     importLeads.mutate(file);
//     e.target.value = "";
//   };

//   // ✅ Backend se aaya hua data
//   const pageItems = leadsData?.items ?? [];
//   const items = loadAllMode ? (allLeadsItems ?? []) : pageItems;
//   const meta = leadsData?.meta;

//   const activeFilterCount =
//     (statusFilter !== "all" ? 1 : 0) +
//     (priorityFilter !== "all" ? 1 : 0) +
//     (dateFrom ? 1 : 0) +
//     (dateTo ? 1 : 0);

//   const clearFilters = () => {
//     setStatusFilter("all");
//     setPriorityFilter("all");
//     setDateFrom("");
//     setDateTo("");
//     setPage(0);
//   };

//   // ✅ Backend Meta se Pagination Details
//   const totalFiltered = loadAllMode ? items.length : meta?.total_items ?? items.length;
//   const totalPages = meta?.total_pages ?? 1;
//   const safePage = meta?.current_page ? meta.current_page - 1 : 0;
//   const rangeStart = totalFiltered === 0 ? 0 : safePage * pageSize + 1;
//   const rangeEnd = Math.min(totalFiltered, (safePage + 1) * pageSize);

//   const pageNumbers = useMemo(() => {
//     const maxButtons = 5;
//     let startP = Math.max(0, safePage - Math.floor(maxButtons / 2));
//     const endP = Math.min(totalPages, startP + maxButtons);
//     startP = Math.max(0, endP - maxButtons);
//     const nums: number[] = [];
//     for (let i = startP; i < endP; i++) nums.push(i);
//     return nums;
//   }, [safePage, totalPages]);

//   useEffect(() => {
//     setPage(0);
//   }, [search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo, pageSize]);

//   useEffect(() => {
//     setSelectedIds(new Set());
//     setLoadAllMode(false);
//   }, [search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo, page, pageSize]);

//   // all rows load hone ke baad sabko select kar do
//   useEffect(() => {
//     if (loadAllMode && allLeadsItems && pendingSelectAll.current) {
//       setSelectedIds(new Set(allLeadsItems.map((l) => l.id)));
//       pendingSelectAll.current = false;
//       toast.success(`${allLeadsItems.length} leads selected`);
//     }
//   }, [allLeadsItems, loadAllMode]);

//   const selectedLeads = items.filter((l) => selectedIds.has(l.id));

//   const handleSelectMenuOpenChange = (o: boolean) => {
//     // kuch selected hai to checkbox click = clear selection
//     if (o && selectedLeads.length > 0) {
//       setSelectedIds(new Set());
//       setLoadAllMode(false);
//       return;
//     }
//     setSelectMenuOpen(o);
//   };

//   const selectThisPage = () => {
//     setLoadAllMode(false);
//     setSelectedIds(new Set(pageItems.map((l) => l.id)));
//     setSelectMenuOpen(false);
//   };

//   const selectAllEntries = () => {
//     pendingSelectAll.current = true;
//     setLoadAllMode(true);
//     setSelectMenuOpen(false);
//   };


//   const allSelected =
//     items.length > 0 && selectedLeads.length === items.length;
//   const someSelected = selectedLeads.length > 0 && !allSelected;
//   const allPrioritized =
//     selectedLeads.length > 0 &&
//     selectedLeads.every((l) => l.custom_fields?.on_priority);

//   const toggleOne = (id: number) =>
//     setSelectedIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(id)) next.delete(id);
//       else next.add(id);
//       return next;
//     });
//   const toggleAll = () =>
//     setSelectedIds(allSelected ? new Set() : new Set(items.map((l) => l.id)));

//   const total = isSuperadmin ? items.length : stats?.total ?? items.length;
//   const colCount = (isSuperadmin ? 9 : isExecutive ? 7 : 8) + (canBulk ? 1 : 0);
//   const showLoading = isLoading || authLoading || (loadAllMode && loadingAll);

//   const handleRefresh = () => {
//     qc.invalidateQueries({ queryKey: ["leads"] });
//     if (isSuperadmin) qc.invalidateQueries({ queryKey: ["superadmin"] });
//     toast.success("Refreshed");
//   };

//   const pendingPriorityId =
//     togglePriority.isPending ? togglePriority.variables?.lead.id : null;

//   return (
//     <div className="space-y-4 sm:space-y-5">
//       {/* Header */}
//       <div className="flex items-start justify-between flex-wrap gap-3">
//         <div className="flex items-center gap-3 sm:gap-4">
//           <div className="flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm dark:border dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
//             <Users className="h-6 w-6 sm:h-7 sm:w-7" />
//           </div>
//           <div>
//             <div className="flex flex-wrap items-center gap-2">
//               <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Leads</h1>
//               {isExecutive ? (
//                 <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium dark:bg-blue-500/15 dark:text-blue-300">
//                   My Leads
//                 </span>
//               ) : (
//                 <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium dark:bg-slate-800 dark:text-slate-300">
//                   All Leads
//                 </span>
//               )}
//             </div>
//             <p className="text-muted-foreground text-sm mt-0.5">
//               Track and convert your pipeline.
//             </p>
//           </div>
//         </div>

//         <div className="flex w-full flex-wrap gap-2 sm:w-auto">
//           <Button variant="outline" className="h-9 rounded-lg border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800" onClick={handleRefresh}>
//             <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
//             Refresh
//           </Button>

//           {canWrite && (
//             <>
//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept=".csv"
//                 className="hidden"
//                 onChange={handleFileSelected}
//               />
//               <Button variant="outline" className="h-9 rounded-lg border-0 bg-violet-600 text-white shadow-sm hover:bg-violet-700 hover:text-white dark:border dark:border-violet-400/50 dark:bg-violet-600/30 dark:hover:bg-violet-600/50" onClick={() => setImportGuideOpen(true)} disabled={importLeads.isPending}>
//                 {importLeads.isPending ? (
//                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                 ) : (
//                   <Upload className="mr-2 h-4 w-4" />
//                 )}
//                 Import
//               </Button>
//             </>
//           )}

//           <Button variant="outline" onClick={() => setExportOpen(true)} className="h-9 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 dark:hover:text-emerald-200" >
//             {exportLeads.isPending ? (
//               <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//             ) : (
//               <Download className="mr-2 h-4 w-4" />
//             )}
//             Export
//           </Button>

//           <ExportLeadsDialog open={exportOpen} onOpenChange={setExportOpen} />

//           {canWrite && (
//             <Dialog open={createOpen} onOpenChange={setCreateOpen}>
//               <DialogTrigger asChild>
//                 <Button className="h-9 rounded-lg bg-blue-600 text-white shadow-sm hover:bg-blue-700">
//                   <Plus className="mr-2 h-4 w-4" />
//                   Create Lead
//                 </Button>
//               </DialogTrigger>
//               <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
//                 <form onSubmit={handleCreateSubmit}>
//                   <DialogHeader>
//                     <DialogTitle>Create Lead</DialogTitle>
//                     <DialogDescription>
//                       Add a new lead manually. A company is created automatically if a company name is provided, and a contact is created if an email is provided.
//                     </DialogDescription>
//                   </DialogHeader>

//                   <div className="grid gap-4 py-4">
//                     <div className="grid gap-2">
//                       <Label htmlFor="name">Name</Label>
//                       <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" />
//                     </div>

//                     <div className="grid gap-2">
//                       <Label htmlFor="email">Email</Label>
//                       <Input id="email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="jane@example.com" />
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                       <div className="grid gap-2">
//                         <Label htmlFor="phone">Phone</Label>
//                         <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="9876543210" />
//                       </div>
//                       <div className="grid gap-2">
//                         <Label htmlFor="company">Company</Label>
//                         <Input id="company" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Acme Inc." />
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//                       <div className="grid gap-2">
//                         <Label htmlFor="industry">Industry</Label>
//                         <Input id="industry" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} placeholder="e.g. IT" />
//                       </div>
//                       <div className="grid gap-2">
//                         <Label htmlFor="country">Country</Label>
//                         <Select
//                           value={form.country}
//                           onValueChange={(value) => setForm((f) => ({ ...f, country: value, state: "", city: "" }))}
//                         >
//                           <SelectTrigger id="country"><SelectValue placeholder="Select country" /></SelectTrigger>
//                           <SelectContent className="max-h-60">
//                             {countries.map((country) => (
//                               <SelectItem key={country.isoCode} value={country.name}>
//                                 {country.name}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                       <div className="grid gap-2">
//                         <Label htmlFor="state">State</Label>
//                         <Select
//                           value={form.state}
//                           onValueChange={(value) => setForm((f) => ({ ...f, state: value, city: "" }))}
//                           disabled={!selectedCountry || states.length === 0}
//                         >
//                           <SelectTrigger id="state"><SelectValue placeholder="Select state" /></SelectTrigger>
//                           <SelectContent className="max-h-60">
//                             {states.map((state) => (
//                               <SelectItem key={state.isoCode} value={state.name}>
//                                 {state.name}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     </div>

//                     <div className="grid gap-2">
//                       <Label htmlFor="city">City</Label>
//                       <Input id="city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder="Enter city" />
//                     </div>

//                     <div className="grid gap-2">
//                       <Label htmlFor="designation">Designation</Label>
//                       <Input id="designation" value={form.designation} onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))} placeholder="e.g. Marketing Manager" />
//                     </div>

//                     <div className="grid gap-2">
//                       <Label htmlFor="message">Message</Label>
//                       <Textarea id="message" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Interested in..." rows={3} />
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//                       <div className="grid gap-2">
//                         <Label htmlFor="source">Source</Label>
//                         <Input id="source" value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))} placeholder="manual" />
//                       </div>
//                       <div className="grid gap-2">
//                         <Label htmlFor="priority">Priority</Label>
//                         <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
//                           <SelectTrigger id="priority"><SelectValue placeholder="Priority" /></SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="low">Low</SelectItem>
//                             <SelectItem value="medium">Medium</SelectItem>
//                             <SelectItem value="high">High</SelectItem>
//                             <SelectItem value="urgent">Urgent</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>
//                       <div className="grid gap-2">
//                         <Label htmlFor="value">Value</Label>
//                         <Input id="value" type="text" inputMode="decimal" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: sanitizeNumericInput(e.target.value) }))} placeholder="0" />
//                       </div>
//                     </div>

//                     {isAdminOrManager && (
//                       <div className="grid gap-2">
//                         <Label htmlFor="assigned_to">Assign To</Label>
//                         <Select value={form.assigned_to || "__self__"} onValueChange={(v) => setForm((f) => ({ ...f, assigned_to: v === "__self__" ? "" : v }))}>
//                           <SelectTrigger id="assigned_to"><SelectValue placeholder="Assign to me (default)" /></SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="__self__">— Assign to me —</SelectItem>
//                             {users.map((u: any) => (
//                               <SelectItem key={u.id} value={String(u.id)}>
//                                 {u.full_name || u.email} · {u.role}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     )}
//                   </div>

//                   <DialogFooter>
//                     <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
//                     <Button type="submit" disabled={createLead.isPending}>
//                       {createLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//                       Create Lead
//                     </Button>
//                   </DialogFooter>
//                 </form>
//               </DialogContent>
//             </Dialog>
//           )}
//         </div>
//       </div>

//             {/* Stats Cards */}
//       {stats && !isSuperadmin && (
//         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
//           <StatCard 
//             label="Total" 
//             value={stats.total} 
//             icon={Users} 
//             tone="blue" 
//             onClick={() => { setStatusFilter("all"); setPage(0); }} 
//           />
//           <StatCard 
//             label="New" 
//             value={stats.new} 
//             icon={Plus} 
//             tone="teal" 
//             onClick={() => { setStatusFilter("new"); setPage(0); }} 
//           />
//           <StatCard 
//             label="Contacted" 
//             value={stats.contacted} 
//             icon={MessageSquare} 
//             tone="orange" 
//             onClick={() => { setStatusFilter("contacted"); setPage(0); }} 
//           />
//           <StatCard 
//             label="Qualified" 
//             value={stats.qualified} 
//             icon={Star} 
//             tone="violet" 
//             onClick={() => { setStatusFilter("qualified"); setPage(0); }} 
//           />
//           <StatCard 
//             label="Won" 
//             value={stats.won} 
//             icon={Trophy} 
//             tone="green" 
//             onClick={() => { setStatusFilter("won"); setPage(0); }} 
//           />
//           <StatCard 
//             label="Lost" 
//             value={stats.lost} 
//             icon={X} 
//             tone="red" 
//             onClick={() => { setStatusFilter("lost"); setPage(0); }} 
//           />
//         </div>
//       )}

//       {/* Filters + Table */}
//       <Card className="rounded-2xl border-slate-200/70 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
//         <CardContent className="p-3 sm:p-4">
//           <div className="flex gap-3 flex-wrap mb-4">
//             <div className="relative w-full min-w-0 sm:min-w-64 sm:flex-1">
//               <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//               <Input
//                 placeholder="Search name, email, phone..."
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 className="h-9 rounded-lg border-slate-200 bg-slate-50/60 pl-9 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
//               />
//             </div>

//             {canBulk && (
//               <DropdownMenu>
//                 <DropdownMenuTrigger asChild>
//                   <Button
//                     variant="outline"
//                     className="h-10 gap-2 rounded-xl border-slate-200 bg-white px-4 font-medium text-slate-800 shadow-sm hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800"
//                     disabled={selectedLeads.length === 0 || bulkAction.isPending}
//                   >
//                     {bulkAction.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
//                     Actions
//                     {selectedLeads.length > 0 && (
//                       <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
//                         {selectedLeads.length}
//                       </span>
//                     )}
//                     <ChevronDown className="h-4 w-4" />
//                   </Button>
//                 </DropdownMenuTrigger>
//                 <DropdownMenuContent align="start" className="w-52">
//                   <DropdownMenuSub>
//                     <DropdownMenuSubTrigger>
//                       <RefreshCw className="mr-2 h-4 w-4" /> Status Change
//                     </DropdownMenuSubTrigger>
//                     <DropdownMenuSubContent>
//                       {STATUS_OPTIONS.map((s) => (
//   <DropdownMenuItem
//     key={s.value}
//     onClick={() =>
//       bulkAction.mutate({ kind: "status", leads: selectedLeads, value: s.value })
//     }
//   >
//     {statusLabel(s.value, statusLabels)}
//   </DropdownMenuItem>
// ))}
//                     </DropdownMenuSubContent>
//                   </DropdownMenuSub>

//                   {canAssign && (
//                     <DropdownMenuSub>
//                       <DropdownMenuSubTrigger>
//                         <UserPlus className="mr-2 h-4 w-4" /> Assign To
//                       </DropdownMenuSubTrigger>
//                       <DropdownMenuSubContent className="max-h-64 overflow-y-auto">
//                         {assignableUsers.length === 0 && (
//                           <DropdownMenuItem disabled>No team members</DropdownMenuItem>
//                         )}
//                         {assignableUsers.map((u: any) => (
//                           <DropdownMenuItem
//                             key={u.id}
//                             onClick={() =>
//                               bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: Number(u.id) })
//                             }
//                           >
//                             {u.full_name || u.email}
//                             {u.role && <span className="text-xs text-muted-foreground ml-2">{u.role}</span>}
//                           </DropdownMenuItem>
//                         ))}
//                         <DropdownMenuSeparator />
//                         <DropdownMenuItem
//                           className="text-destructive"
//                           onClick={() =>
//                             bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: null })
//                           }
//                         >
//                           Unassign
//                         </DropdownMenuItem>
//                       </DropdownMenuSubContent>
//                     </DropdownMenuSub>
//                   )}

//                   <DropdownMenuItem
//                     onClick={() =>
//                       bulkAction.mutate({ kind: "priority", leads: selectedLeads, value: !allPrioritized })
//                     }
//                   >
//                     <Star className="mr-2 h-4 w-4" />
//                     {allPrioritized ? "Remove Priority" : "OnPriority"}
//                   </DropdownMenuItem>
//                 </DropdownMenuContent>
//               </DropdownMenu>
//             )}

//             {isSuperadmin && (
//               <Select value={tenantFilter} onValueChange={(v) => setTenantFilter(v)}>
//                 <SelectTrigger className="h-9 w-full rounded-lg border-slate-200 bg-white sm:w-48 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
//                   <span className="flex items-center gap-2">
//                     <Building2 className="h-4 w-4 text-slate-500 dark:text-slate-300" />
//                     <SelectValue placeholder="Tenant" />
//                   </span>
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All tenants</SelectItem>
//                   {tenants?.map((t) => (
//                     <SelectItem key={t.id} value={String(t.id)}>{tenantLabel(t)}</SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}

//             <Button
//               className="relative h-9 rounded-lg bg-blue-600 px-4 text-white shadow-sm hover:bg-blue-700 dark:border dark:border-violet-500 dark:bg-slate-900/80 dark:shadow-[0_0_0_3px_rgba(139,92,246,0.22)] dark:hover:bg-slate-800"
//               onClick={() => setFiltersOpen((o) => !o)}
//             >
//               <Filter className="mr-2 h-4 w-4" />
//               Filter
//               <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
//               {activeFilterCount > 0 && (
//                 <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
//                   {activeFilterCount}
//                 </span>
//               )}
//             </Button>
//           </div>

//           {filtersOpen && (
//             <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white shadow-sm dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-950/80">
//               <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 px-4 py-3.5 sm:px-5 dark:border-slate-800">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
//                     <SlidersHorizontal className="h-4 w-4" />
//                   </div>
//                   <div>
//                     <div className="text-sm font-semibold text-slate-900 dark:text-white">Filters</div>
//                     <div className="text-xs text-muted-foreground">
//                       Narrow down leads by status, priority and created date
//                     </div>
//                   </div>
//                 </div>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 shrink-0 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
//                   aria-label="Close filters"
//                   onClick={() => setFiltersOpen(false)}
//                 >
//                   <X className="h-4 w-4" />
//                 </Button>
//               </div>

//               <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
//                 <FilterField icon={CircleDot} label="Status">
//                   <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
//                     <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Status" /></SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="all">All statuses</SelectItem>
//                       {STATUS_OPTIONS.map((s) => (
//   <SelectItem key={s.value} value={s.value}>
//     {statusLabel(s.value, statusLabels)}
//   </SelectItem>
// ))}
//                     </SelectContent>
//                   </Select>
//                 </FilterField>

//                 <FilterField icon={Flag} label="Priority">
//                   <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v)}>
//                     <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Priority" /></SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="all">All priorities</SelectItem>
//                       <SelectItem value="low">Low</SelectItem>
//                       <SelectItem value="medium">Medium</SelectItem>
//                       <SelectItem value="high">High</SelectItem>
//                       <SelectItem value="urgent">Urgent</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </FilterField>

//                 <FilterField icon={CalendarDays} label="Created from" htmlFor="date-from">
//                   <Input
//                     id="date-from"
//                     type="date"
//                     className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
//                     value={dateFrom}
//                     max={dateTo || undefined}
//                     onChange={(e) => setDateFrom(e.target.value)}
//                   />
//                 </FilterField>

//                 <FilterField icon={CalendarDays} label="Created to" htmlFor="date-to">
//                   <Input
//                     id="date-to"
//                     type="date"
//                     className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
//                     value={dateTo}
//                     min={dateFrom || undefined}
//                     onChange={(e) => setDateTo(e.target.value)}
//                   />
//                 </FilterField>
//               </div>

//               <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 bg-slate-50/60 px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-900/40">
//                 <span className="text-xs text-muted-foreground">
//                   <span className="font-semibold text-slate-700 dark:text-slate-200">{totalFiltered}</span> leads match
//                 </span>
//                 {activeFilterCount > 0 && (
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     className="h-7 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//                     onClick={clearFilters}
//                   >
//                     <X className="mr-1 h-3.5 w-3.5" /> Clear filters
//                   </Button>
//                 )}
//               </div>
//             </div>
//           )}

//           {loadAllMode && !loadingAll && (
//             <div className="mb-3 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
//               <span>All <b>{items.length}</b> leads loaded in one table.</span>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 className="h-7"
//                 onClick={() => { setLoadAllMode(false); setSelectedIds(new Set()); }}
//               >
//                 Back to pages
//               </Button>
//             </div>
//           )}

//           <div className={`rounded-xl border border-slate-200/70 overflow-hidden dark:border-slate-800 ${loadAllMode ? "max-h-[65vh] overflow-y-auto" : ""}`}>
//             <Table className="min-w-225">
//               <TableHeader>
//                 <TableRow className="bg-slate-50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900/60">
//                   {canBulk && (
//                     <TableHead className="w-10 text-left">
//                       <Popover open={selectMenuOpen} onOpenChange={handleSelectMenuOpenChange}>
//                         <PopoverTrigger asChild>
//                           <span className="inline-flex">
//                             <input
//                               type="checkbox"
//                               className="h-4 w-4 accent-primary cursor-pointer"
//                               checked={allSelected}
//                               ref={(el) => { if (el) el.indeterminate = someSelected; }}
//                               onChange={() => { }}
//                               aria-label="Select leads"
//                             />
//                           </span>
//                         </PopoverTrigger>
//                         <PopoverContent
//                           align="start"
//                           className="w-72 rounded-xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
//                         >
//                           <button
//                             type="button"
//                             onClick={selectThisPage}
//                             className="block w-full rounded-t-xl px-4 pt-4 pb-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
//                           >
//                             <div className="text-sm font-semibold text-slate-900 dark:text-white">Select entries on this page</div>
//                             <div className="mt-0.5 text-xs text-muted-foreground">Select only the currently displayed leads</div>
//                           </button>
//                           <button
//                             type="button"
//                             onClick={selectAllEntries}
//                             className="block w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
//                           >
//                             <div className="text-sm font-semibold text-slate-900 dark:text-white">Select all entries</div>
//                             <div className="mt-0.5 text-xs text-muted-foreground">Load all leads into one scrollable table</div>
//                           </button>
//                           <div className="flex justify-end border-t border-slate-200 px-4 py-3 dark:border-slate-700">
//                             <Button variant="outline" size="sm" className="rounded-full" onClick={() => setSelectMenuOpen(false)}>
//                               Cancel
//                             </Button>
//                           </div>
//                         </PopoverContent>
//                       </Popover>
//                     </TableHead>
//                   )}
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Name</TableHead>
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Contact</TableHead>
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Status</TableHead>
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Priority</TableHead>
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Value</TableHead>
//                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Source</TableHead>
//                   {!isExecutive && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Assigned To</TableHead>}
//                   {isSuperadmin && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Tenant</TableHead>}
//                   {canWrite && <TableHead className="w-32 text-left font-medium text-slate-500 dark:text-slate-300">Actions</TableHead>}
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {showLoading && (
//                   <TableRow>
//                     <TableCell colSpan={colCount} className="text-center py-10">
//                       <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
//                     </TableCell>
//                   </TableRow>
//                 )}

//                 {error && (
//                   <TableRow>
//                     <TableCell colSpan={colCount} className="text-center py-10">
//                       <div className="text-red-600">
//                         <p className="font-semibold">Error loading leads</p>
//                         <p className="text-sm mt-1">{String(error)}</p>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 )}

//                 {!showLoading && !error && items.length === 0 && (
//                   <TableRow>
//                     <TableCell colSpan={colCount} className="text-center py-16">
//                       <Users className="h-9 w-10 mx-auto text-muted-foreground mb-2" />
//                       <p className="text-sm text-muted-foreground">No leads found.</p>
//                     </TableCell>
//                   </TableRow>
//                 )}

//                 {!showLoading && !error && items.map((lead) => {
//                   const amount = getLeadAmount(lead);
//                   const assigneeName = getUserDisplayName(lead.assigned_to, users);
//                   const assigneeUser = lead.assigned_to
//                     ? userDirectory.find((x) => String(x.id) === String(lead.assigned_to)) ?? null
//                     : null;
//                   const isPrioritized = Boolean(lead.custom_fields?.on_priority);
//                   return (
//                     <TableRow
//                       key={lead.id}
//                       className={`cursor-pointer border-slate-100 transition-colors hover:bg-blue-50/40 dark:border-slate-800/80 dark:hover:bg-slate-800/40 ${selectedIds.has(lead.id) ? "bg-blue-50/60 dark:bg-blue-500/10" : ""}`}
//                       onClick={() => setView360Id(lead.id)}
//                     >
//                       {canBulk && (
//                         <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
//                           <input
//                             type="checkbox"
//                             className="h-4 w-4 accent-primary cursor-pointer"
//                             checked={selectedIds.has(lead.id)}
//                             onChange={() => toggleOne(lead.id)}
//                             aria-label={`Select ${lead.name ?? "lead"}`}
//                           />
//                         </TableCell>
//                       )}
//                       <TableCell className="text-left">
//                         <div className="flex items-center justify-start gap-3">
//                           <div
//                             className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColors[lead.id % avatarColors.length]}`}
//                           >
//                             {getInitials(lead.name, lead.email)}
//                           </div>
//                           <div className="min-w-0 text-left">
//                             <div className="font-medium text-slate-800 dark:text-white">{lead.name || "—"}</div>
//                             {(lead.company || lead.company_name) && (
//                               <div className="text-xs text-muted-foreground">{lead.company || lead.company_name}</div>
//                             )}
//                           </div>
//                         </div>
//                       </TableCell>
//                       <TableCell className="text-left">
//                         <div className="flex items-center justify-start gap-1.5 text-sm text-slate-700 dark:text-slate-200">
//                           <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
//                           {lead.email || "—"}
//                         </div>
//                         {lead.phone && (
//                           <div className="mt-0.5 flex items-center justify-start gap-1.5 text-xs text-muted-foreground">
//                             <Phone className="h-3 w-3 shrink-0 text-slate-400" />
//                             {lead.phone}
//                           </div>
//                         )}
//                       </TableCell>

//                       {/* ⭐ STATUS — clickable dropdown */}
//                       <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
//                         {canQuickAct ? (
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change status">
//                                 <StatusBadge status={lead.status} labels={statusLabels} />
//                               </button>
//                             </DropdownMenuTrigger>
//                            <DropdownMenuContent align="start" className={PILL_MENU}>
//   {STATUS_OPTIONS.map((s) => (
//     <div
//       key={s.value}
//       className="flex items-center gap-1 rounded-lg px-1 py-1 hover:bg-slate-50 dark:hover:bg-slate-800"
//     >
//       {editingStatusKey === s.value ? (
//         <>
//           <Input
//             autoFocus
//             value={statusDraft}
//             maxLength={40}
//             onChange={(e) => setStatusDraft(e.target.value)}
//             onKeyDown={(e) => {
//               if (e.key === "Enter") {
//                 e.preventDefault();

//                 const label = statusDraft.trim();

//                 if (!label) {
//                   toast.error("Status name cannot be empty");
//                   return;
//                 }

//                 renameLeadStatus.mutate({
//                   status: s.value,
//                   label,
//                 });
//               }

//               if (e.key === "Escape") {
//                 setEditingStatusKey(null);
//                 setStatusDraft("");
//               }
//             }}
//             className="h-8 min-w-0 flex-1"
//           />

//           <button
//             type="button"
//             disabled={renameLeadStatus.isPending}
//             onClick={() => {
//               const label = statusDraft.trim();

//               if (!label) {
//                 toast.error("Status name cannot be empty");
//                 return;
//               }

//               renameLeadStatus.mutate({
//                 status: s.value,
//                 label,
//               });
//             }}
//             className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 dark:hover:bg-emerald-500/10"
//             title="Save status name"
//           >
//             <Check className="h-4 w-4" />
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setEditingStatusKey(null);
//               setStatusDraft("");
//             }}
//             className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
//             title="Cancel"
//           >
//             <X className="h-4 w-4" />
//           </button>
//         </>
//       ) : (
//         <>
//           <button
//             type="button"
//             onClick={() => {
//               if (lead.status !== s.value) {
//                 changeStatus.mutate({
//                   id: lead.id,
//                   status: s.value,
//                 });
//               }
//             }}
//             className={`${PILL_ITEM} min-w-0 flex-1`}
//           >
//             <MenuPill
//               kind="status"
//               value={s.value}
//               label={statusLabel(s.value, statusLabels)}
//             />

//             {lead.status === s.value && (
//               <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />
//             )}
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setEditingStatusKey(s.value);
//               setStatusDraft(statusLabel(s.value, statusLabels));
//             }}
//             className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
//             title={`Rename ${statusLabel(s.value, statusLabels)}`}
//           >
//             <Pencil className="h-3.5 w-3.5" />
//           </button>
//         </>
//       )}
//     </div>
//   ))}
// </DropdownMenuContent>
//                           </DropdownMenu>
//                         ) : (
//                           <StatusBadge status={lead.status} labels={statusLabels} />
//                         )}
//                       </TableCell>

//                       {/* ⭐ PRIORITY — clickable dropdown */}
//                       <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
//                         {canQuickAct ? (
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change priority">
//                                 <PriorityBadge priority={lead.priority} />
//                               </button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent align="start" className={PILL_MENU}>
//                               {PRIORITY_OPTIONS.map((o) => (
//                                 <DropdownMenuItem
//                                   key={o.value}
//                                   onClick={() => {
//                                     if (lead.priority !== o.value)
//                                       changePriority.mutate({ id: lead.id, priority: o.value });
//                                   }}
//                                   className={PILL_ITEM}
//                                 >
//                                   <MenuPill kind="priority" value={o.value} label={o.label} />
//                                   {lead.priority === o.value && <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />}
//                                 </DropdownMenuItem>
//                               ))}
//                             </DropdownMenuContent>
//                           </DropdownMenu>
//                         ) : (
//                           <PriorityBadge priority={lead.priority} />
//                         )}
//                       </TableCell>
//                       <TableCell className="text-left text-sm font-semibold text-slate-800 dark:text-white">
//                         {amount > 0 ? formatCurrency(amount) : "—"}
//                       </TableCell>
//                       <TableCell className="text-left">
//                         <span
//                           className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-medium capitalize ${sourceColors[(lead.source || "").toLowerCase()] || "bg-slate-100 text-slate-600"
//                             }`}
//                         >
//                           {lead.source}
//                         </span>
//                       </TableCell>

//                       {/* ⭐ ASSIGNED TO — searchable dropdown */}
//                       {!isExecutive && (
//                         <TableCell className="text-left text-sm" onClick={(e) => e.stopPropagation()}>
//                           {canAssign ? (
//                             <AssigneeCell
//                               lead={lead}
//                               options={assigneeOptions}
//                               currentUserId={currentUserId}
//                               assigneeName={assigneeName}
//                               assignee={assigneeUser}
//                               onAssign={(id) => assignLead.mutate({ id: lead.id, assigned_to: id })}
//                             />
//                           ) : assigneeName || lead.assigned_to ? (
//                             <div className="flex items-center justify-start gap-2 text-slate-700 dark:text-slate-200">
//                               <AssigneeAvatar id={lead.assigned_to} name={assigneeName ?? `User #${lead.assigned_to}`} />
//                               <div className="min-w-0">
//                                 <div className="font-medium">{assigneeName ?? `User #${lead.assigned_to}`}</div>
//                                 <AssigneeContact user={assigneeUser} />
//                               </div>
//                             </div>
//                           ) : (
//                             <span className="text-muted-foreground">—</span>
//                           )}
//                         </TableCell>
//                       )}

//                       {isSuperadmin && (
//                         <TableCell className="text-left">
//                           <span className="inline-block rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
//                             {(() => {
//                               const t = tenants?.find((t) => t.id === lead.tenant_id);
//                               return t ? tenantLabel(t) : lead.tenant_id;
//                             })()}
//                           </span>
//                         </TableCell>
//                       )}

//                       {/* ⭐ ACTIONS — only direct buttons, no dropdown */}
//                       {canWrite && (
//                         <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
//                           <div className="flex items-center justify-start gap-1.5">
//                             {/* View 360° — now a direct button */}
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/30 dark:hover:text-blue-200"
//                               title="View 360°"
//                               aria-label="View 360°"
//                               onClick={() => setView360Id(lead.id)}
//                             >
//                               <Eye className="h-3.5 w-3.5" />
//                             </Button>

//                             {/* Edit — now a direct button */}
//                            {canEditLead && (
//   <Button
//     variant="ghost"
//     size="icon"
//     onClick={() => openEditFromRow(lead)}
//   >
//     <Pencil />
//   </Button>
// )}

//                             {canQuickAct && (
//                               <>
//                                 {/* Schedule */}
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30 dark:hover:text-indigo-200"
//                                   title="Schedule activity"
//                                   aria-label="Schedule activity"
//                                   onClick={() => openScheduleDialog(lead)}
//                                 >
//                                   <CalendarClock className="h-3.5 w-3.5" />
//                                 </Button>

//                                 {/* Priority toggle */}
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className={`h-7 w-7 rounded-lg ${isPrioritized
//                                     ? "bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 dark:hover:bg-amber-500/30"
//                                     : "bg-slate-50 hover:bg-amber-50 dark:bg-slate-800 dark:hover:bg-slate-700"
//                                     }`}
//                                   title={isPrioritized ? "Remove priority" : "Mark as priority"}
//                                   aria-label={isPrioritized ? "Remove priority" : "Mark as priority"}
//                                   disabled={pendingPriorityId === lead.id}
//                                   onClick={() => togglePriority.mutate({ lead, on: !isPrioritized })}
//                                 >
//                                   {pendingPriorityId === lead.id ? (
//                                     <Loader2 className="h-3.5 w-3.5 animate-spin" />
//                                   ) : (
//                                     <Star
//                                       className={`h-3.5 w-3.5 ${isPrioritized
//                                         ? "fill-amber-400 text-amber-500"
//                                         : "text-slate-400"
//                                         }`}
//                                     />
//                                   )}
//                                 </Button>
//                               </>
//                             )}
//                           </div>
//                         </TableCell>
//                       )}
//                     </TableRow>
//                   );
//                 })}
//               </TableBody>
//             </Table>
//           </div>

//           {totalFiltered > 0 && !loadAllMode && (
//             <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
//               {/* LEFT: showing + rows per page */}
//               <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
//                 <span>
//                   Showing{" "}
//                   <span className="font-semibold text-slate-900 dark:text-white">
//                     {rangeStart}–{rangeEnd}
//                   </span>{" "}
//                   of{" "}
//                   <span className="font-semibold text-slate-900 dark:text-white">{totalFiltered}</span>{" "}
//                   leads
//                 </span>

//                 <span className="hidden h-4 w-px bg-slate-300 dark:bg-slate-700 sm:block" />

//                 <div className="flex items-center gap-2">
//                   <span>Rows per page</span>
//                   <Select
//                     value={String(pageSize)}
//                     onValueChange={(v) => {
//                       setPageSize(Number(v));
//                       setPage(0);
//                     }}
//                   >
//                     <SelectTrigger className="h-9 w-24 rounded-xl border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {PAGE_SIZE_OPTIONS.map((n) => (
//                         <SelectItem key={n} value={String(n)}>{n}</SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               {/* RIGHT: Prev  1 2  Next */}
//               <div className="flex items-center gap-1.5">
//                 <Button
//                   variant="outline"
//                   className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-700 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//                   disabled={safePage === 0}
//                   onClick={() => setPage(safePage - 1)}
//                 >
//                   <ChevronLeft className="h-4 w-4" />
//                   Prev
//                 </Button>

//                 {pageNumbers.map((p) => (
//                   <Button
//                     key={p}
//                     variant="outline"
//                     className={`h-9 w-9 rounded-xl p-0 font-medium shadow-none ${p === safePage
//                       ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
//                       : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//                       }`}
//                     onClick={() => setPage(p)}
//                   >
//                     {p + 1}
//                   </Button>
//                 ))}

//                 <Button
//                   variant="outline"
//                   className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-900 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//                   disabled={safePage + 1 >= totalPages}
//                   onClick={() => setPage(safePage + 1)}
//                 >
//                   Next
//                   <ChevronRight className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* View Lead Dialog */}
//       <Dialog open={!!viewingLead} onOpenChange={(open) => { if (!open) setViewingLead(null); }}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
//           {viewingLead && (
//             <>
//               <DialogHeader>
//                 <DialogTitle className="flex items-center gap-2">
//                   {viewingLead.name || "Lead"}
//                   {viewLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
//                 </DialogTitle>
//                 <DialogDescription>
//                   {[viewingLead.designation, viewingLead.company].filter(Boolean).join(" · ") || "Lead details"}
//                 </DialogDescription>
//               </DialogHeader>

//               <div className="flex gap-2">
//                 <Badge className={`${statusColors[viewingLead.status] || "bg-gray-100 text-gray-700"} border-0`}>
//                   {statusLabel(viewingLead.status, statusLabels)}
//                 </Badge>
//                 <Badge className={`${priorityColors[viewingLead.priority] || "bg-gray-100 text-gray-700"} border-0 capitalize`}>
//                   {viewingLead.priority || "—"}
//                 </Badge>
//               </div>

//               <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-2">
//                 <DetailRow label="Email" value={viewingLead.email} />
//                 <DetailRow label="Phone" value={viewingLead.phone} />
//                 <DetailRow label="Company" value={viewingLead.company} />
//                 <DetailRow label="Designation" value={viewingLead.designation} />
//                 <DetailRow label="Industry" value={getExtra(viewingLead, "industry")} />
//                 <DetailRow
//                   label="Location"
//                   value={[getExtra(viewingLead, "city"), getExtra(viewingLead, "country")].filter(Boolean).join(", ")}
//                 />
//                 <DetailRow label="Source" value={viewingLead.source} />
//                 <DetailRow
//                   label="Value"
//                   value={getLeadAmount(viewingLead) > 0 ? formatCurrency(getLeadAmount(viewingLead)) : null}
//                 />
//                 {viewingLead.assigned_to && (
//                   <DetailRow
//                     label="Assigned To"
//                     value={
//                       getUserDisplayName(viewingLead.assigned_to, users) ||
//                       `User #${viewingLead.assigned_to}`
//                     }
//                   />
//                 )}
//                 <DetailRow
//                   label="Created"
//                   value={new Date(viewingLead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
//                 />
//                 <div className="col-span-2">
//                   <DetailRow label="Message" value={viewingLead.message} />
//                 </div>
//               </div>

//               <DialogFooter>
//                 <Button variant="outline" onClick={() => setViewingLead(null)}>Close</Button>
//                 {canWrite && (
//                   <Button
//                     disabled={viewLoading}
//                     onClick={() => {
//                       const lead = viewingLead;
//                       setViewingLead(null);
//                       openEditDialog(lead);
//                     }}
//                   >
//                     <Pencil className="mr-2 h-4 w-4" /> Edit
//                   </Button>
//                 )}
//               </DialogFooter>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Edit Lead Dialog */}
//       <Dialog open={!!editingLead} onOpenChange={(open) => { if (!open) closeEditDialog(); }}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
//           {editingLead && editForm && (
//             <form onSubmit={handleUpdateSubmit}>
//               <DialogHeader><DialogTitle>Edit Lead</DialogTitle></DialogHeader>
//               <div className="grid gap-4 py-4">
//                 <div className="grid gap-2">
//                   <Label htmlFor="edit-name">Name</Label>
//                   <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm((f) => f && { ...f, name: e.target.value })} placeholder="Jane Doe" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="edit-email">Email</Label>
//                   <Input id="edit-email" type="email" value={editForm.email} onChange={(e) => setEditForm((f) => f && { ...f, email: e.target.value })} placeholder="jane@example.com" />
//                 </div>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-phone">Phone</Label>
//                     <Input id="edit-phone" value={editForm.phone} onChange={(e) => setEditForm((f) => f && { ...f, phone: e.target.value })} placeholder="9876543210" />
//                   </div>
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-company">Company</Label>
//                     <Input id="edit-company" value={editForm.company} onChange={(e) => setEditForm((f) => f && { ...f, company: e.target.value })} placeholder="Acme Inc." />
//                   </div>
//                 </div>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-industry">Industry</Label>
//                     <Input id="edit-industry" value={editForm.industry} onChange={(e) => setEditForm((f) => f && { ...f, industry: e.target.value })} placeholder="e.g. IT" />
//                   </div>
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-city">City</Label>
//                     <Input id="edit-city" value={editForm.city} onChange={(e) => setEditForm((f) => f && { ...f, city: e.target.value })} placeholder="e.g. Noida" />
//                   </div>
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-country">Country</Label>
//                     <Input id="edit-country" value={editForm.country} onChange={(e) => setEditForm((f) => f && { ...f, country: e.target.value })} placeholder="e.g. India" />
//                   </div>
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="edit-designation">Designation</Label>
//                   <Input id="edit-designation" value={editForm.designation} onChange={(e) => setEditForm((f) => f && { ...f, designation: e.target.value })} placeholder="e.g. Marketing Manager" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="edit-message">Message</Label>
//                   <Textarea id="edit-message" value={editForm.message} onChange={(e) => setEditForm((f) => f && { ...f, message: e.target.value })} rows={3} />
//                 </div>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-status">Status</Label>
//                     <Select value={editForm.status} onValueChange={(v) => setEditForm((f) => f && { ...f, status: v })}>
//                       <SelectTrigger id="edit-status"><SelectValue placeholder="Status" /></SelectTrigger>
//                       <SelectContent>
//                         {STATUS_OPTIONS.map((s) => (
//   <SelectItem key={s.value} value={s.value}>
//     {statusLabel(s.value, statusLabels)}
//   </SelectItem>
// ))}
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-priority">Priority</Label>
//                     <Select value={editForm.priority} onValueChange={(v) => setEditForm((f) => f && { ...f, priority: v })}>
//                       <SelectTrigger id="edit-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="low">Low</SelectItem>
//                         <SelectItem value="medium">Medium</SelectItem>
//                         <SelectItem value="high">High</SelectItem>
//                         <SelectItem value="urgent">Urgent</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   </div>
//                   <div className="grid gap-2">
//                     <Label htmlFor="edit-value">Value</Label>
//                     <Input id="edit-value" type="text" inputMode="decimal" value={editForm.value} onChange={(e) => setEditForm((f) => f && { ...f, value: sanitizeNumericInput(e.target.value) })} placeholder="0" />
//                   </div>
//                 </div>
//               </div>

//               <DialogFooter className="flex items-center justify-between sm:justify-between">
//                 <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
//                   <AlertDialogTrigger asChild>
//                     <Button type="button" variant="destructive" size="sm">
//                       <Trash2 className="mr-2 h-4 w-4" /> Delete
//                     </Button>
//                   </AlertDialogTrigger>
//                   <AlertDialogContent>
//                     <AlertDialogHeader>
//                       <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
//                       <AlertDialogDescription>
//                         This will permanently delete {editingLead.name || "this lead"}. This action cannot be undone.
//                       </AlertDialogDescription>
//                     </AlertDialogHeader>
//                     <AlertDialogFooter>
//                       <AlertDialogCancel>Cancel</AlertDialogCancel>
//                       <AlertDialogAction onClick={handleDeleteConfirmed} disabled={deleteLead.isPending} className="bg-red-600 hover:bg-red-700">
//                         {deleteLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//                         Delete
//                       </AlertDialogAction>
//                     </AlertDialogFooter>
//                   </AlertDialogContent>
//                 </AlertDialog>

//                 <div className="flex gap-2">
//                   <Button type="button" variant="outline" onClick={closeEditDialog}>Cancel</Button>
//                   <Button type="submit" disabled={updateLead.isPending}>
//                     {updateLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//                     Save Changes
//                   </Button>
//                 </div>
//               </DialogFooter>
//             </form>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Schedule Activity Dialog */}
//       <Dialog open={!!scheduleFor} onOpenChange={(open) => { if (!open) closeScheduleDialog(); }}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
//           <form onSubmit={handleScheduleSubmit}>
//             <DialogHeader>
//               <DialogTitle>Schedule Activity</DialogTitle>
//               <DialogDescription>
//                 Schedule an activity for <strong>{scheduleFor?.name || scheduleFor?.email || "this lead"}</strong>. You'll get a reminder before it starts.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="grid gap-4 py-4">
//               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 <div className="grid gap-2">
//                   <Label htmlFor="sch-type">Activity Type</Label>
//                   <Select
//                     value={scheduleForm.activity_type}
//                     onValueChange={(v) => setScheduleForm((f) => ({ ...f, activity_type: v }))}
//                   >
//                     <SelectTrigger id="sch-type"><SelectValue placeholder="Type" /></SelectTrigger>
//                     <SelectContent>
//                       {ACTIVITY_TYPES.map((t) => (
//                         <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="sch-priority">Priority</Label>
//                   <Select
//                     value={scheduleForm.priority}
//                     onValueChange={(v) => setScheduleForm((f) => ({ ...f, priority: v }))}
//                   >
//                     <SelectTrigger id="sch-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="low">Low</SelectItem>
//                       <SelectItem value="medium">Medium</SelectItem>
//                       <SelectItem value="high">High</SelectItem>
//                       <SelectItem value="urgent">Urgent</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               <div className="grid gap-2">
//                 <Label htmlFor="sch-title">Title</Label>
//                 <Input
//                   id="sch-title"
//                   value={scheduleForm.title}
//                   onChange={(e) => setScheduleForm((f) => ({ ...f, title: e.target.value }))}
//                   placeholder="e.g. Product demo call"
//                 />
//               </div>

//               <div className="grid gap-2">
//                 <Label htmlFor="sch-meeting-url">
//                   Meeting URL <span className="text-xs font-normal text-muted-foreground">(optional)</span>
//                 </Label>
//                 <div className="relative">
//                   <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                   <Input
//                     id="sch-meeting-url"
//                     type="url"
//                     inputMode="url"
//                     value={scheduleForm.meeting_url}
//                     onChange={(e) => setScheduleForm((f) => ({ ...f, meeting_url: e.target.value }))}
//                     placeholder="https://meet.google.com/... or https://zoom.us/j/..."
//                     className="h-9 pl-9"
//                   />
//                 </div>
//               </div>

//               <div className="grid gap-2">
//                 <Label htmlFor="sch-when">Date & Time</Label>
//                 <div className="relative">
//                   <Input
//                     id="sch-when"
//                     type="datetime-local"
//                     value={scheduleForm.scheduled_at}
//                     onChange={(e) => setScheduleForm((f) => ({ ...f, scheduled_at: e.target.value }))}
//                     className="h-9 pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
//                   />
//                   <CalendarClock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 <div className="grid gap-2">
//                   <Label htmlFor="sch-duration">Duration (minutes)</Label>
//                   <Input
//                     id="sch-duration"
//                     inputMode="numeric"
//                     value={scheduleForm.duration_minutes}
//                     onChange={(e) =>
//                       setScheduleForm((f) => ({ ...f, duration_minutes: sanitizeIntInput(e.target.value) }))
//                     }
//                     placeholder="30"
//                   />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="sch-reminder">Remind before (minutes)</Label>
//                   <Input
//                     id="sch-reminder"
//                     inputMode="numeric"
//                     value={scheduleForm.reminder_minutes_before}
//                     onChange={(e) =>
//                       setScheduleForm((f) => ({ ...f, reminder_minutes_before: sanitizeIntInput(e.target.value) }))
//                     }
//                     placeholder="15"
//                   />
//                 </div>
//               </div>

//               <div className="grid gap-2">
//                 <Label htmlFor="sch-notes">Notes</Label>
//                 <Textarea
//                   id="sch-notes"
//                   rows={3}
//                   value={scheduleForm.notes}
//                   onChange={(e) => setScheduleForm((f) => ({ ...f, notes: e.target.value }))}
//                   placeholder="Agenda, talking points..."
//                 />
//               </div>

//               <div className="grid gap-2">
//                 <Label htmlFor="sch-file">Attachment (optional, max 10 MB)</Label>
//                 <input
//                   id="sch-file"
//                   ref={scheduleFileRef}
//                   type="file"
//                   accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.txt,.csv,.zip"
//                   className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm"
//                   onChange={(e) => {
//                     const f = e.target.files?.[0] ?? null;
//                     if (f && f.size > 10 * 1024 * 1024) {
//                       toast.error("File too large (max 10 MB)");
//                       e.target.value = "";
//                       setScheduleFile(null);
//                       return;
//                     }
//                     setScheduleFile(f);
//                   }}
//                 />
//               </div>
//             </div>

//             <DialogFooter>
//               <Button type="button" variant="outline" onClick={closeScheduleDialog}>Cancel</Button>
//               <Button type="submit" disabled={createSchedule.isPending}>
//                 {createSchedule.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//                 Schedule
//               </Button>
//             </DialogFooter>
//           </form>
//         </DialogContent>
//       </Dialog>

//       {/* Import Result Dialog */}
//       <Dialog open={importResultOpen} onOpenChange={setImportResultOpen}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle>Import Complete</DialogTitle>
//             <DialogDescription>Here's a summary of your CSV import.</DialogDescription>
//           </DialogHeader>
//           {importResult && (
//             <div className="space-y-4 py-2">
//               <div className="grid grid-cols-3 gap-3">
//                 <div className="rounded-lg border p-3 text-center">
//                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Total Rows</div>
//                   <div className="text-xl font-bold mt-1">{importResult.total_rows}</div>
//                 </div>
//                 <div className="rounded-lg border p-3 text-center">
//                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Imported</div>
//                   <div className="text-xl font-bold mt-1 text-green-600">{importResult.imported}</div>
//                 </div>
//                 <div className="rounded-lg border p-3 text-center">
//                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Failed</div>
//                   <div className="text-xl font-bold mt-1 text-red-600">{importResult.failed}</div>
//                 </div>
//               </div>
//               {importResult.errors.length > 0 && (
//                 <div className="rounded-lg border p-3 max-h-48 overflow-y-auto">
//                   <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Errors</div>
//                   <ul className="space-y-1 text-sm text-red-600 list-disc list-inside">
//                     {importResult.errors.map((err, i) => (<li key={i}>{String(err)}</li>))}
//                   </ul>
//                 </div>
//               )}
//             </div>
//           )}
//           <DialogFooter>
//             <Button onClick={() => setImportResultOpen(false)}>Close</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       <ImportLeadsFormatDialog
//         open={importGuideOpen}
//         onOpenChange={setImportGuideOpen}
//         onChooseFile={() => { setImportGuideOpen(false); handleImportClick(); }}
//       />

//       {/* ⭐ 360° Lead View — right-side panel (see components/leads/Lead360Dialog.tsx) */}
//       <Lead360Dialog
//         leadId={view360Id}
//         open={!!view360Id}
//         onOpenChange={(v) => { if (!v) setView360Id(null); }}
//         onEdit={async (profile) => {
//   if (!canEditLead) return;

//   const found = items.find((l) => l.id === profile.id);
//   if (found) {
//     await openEditFromRow(found);
//   }
// }}
//         onSchedule={(profile) => {
//           const found = items.find((l) => l.id === profile.id);
//           if (found) {
//             openScheduleDialog(found);
//           }
//         }}
//       />
//     </div>
//   );
// }

// // ============ HELPER ============
// const statTones: Record<string, { card: string; icon: string }> = {
//   blue: {
//     card: "from-blue-50 to-white border-blue-100 dark:from-blue-950 dark:to-slate-950 dark:border-blue-500/40",
//     icon: "bg-blue-100 text-blue-600 dark:bg-blue-500/25 dark:text-blue-300",
//   },
//   teal: {
//     card: "from-teal-50 to-white border-teal-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
//     icon: "bg-teal-500 text-white dark:bg-emerald-500",
//   },
//   orange: {
//     card: "from-orange-50 to-white border-orange-100 dark:from-orange-950 dark:to-slate-950 dark:border-orange-500/40",
//     icon: "bg-orange-100 text-orange-600 dark:bg-orange-500/30 dark:text-orange-300",
//   },
//   violet: {
//     card: "from-violet-50 to-white border-violet-100 dark:from-violet-950 dark:to-slate-950 dark:border-violet-500/40",
//     icon: "bg-violet-500 text-white",
//   },
//   green: {
//     card: "from-green-50 to-white border-green-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
//     icon: "bg-green-100 text-green-600 dark:bg-emerald-500/25 dark:text-emerald-300",
//   },
//   red: {
//     card: "from-red-50 to-white border-red-100 dark:from-red-950 dark:to-slate-950 dark:border-red-500/40",
//     icon: "bg-red-500 text-white",
//   },
// };

// function StatCard({
//   label, value, icon: Icon, tone, onClick,
// }: {
//   label: string;
//   value: number;
//   icon: IconType;
//   tone: keyof typeof statTones;
//   onClick?: () => void; // <-- Add this
// }) {
//   const t = statTones[tone];
//   return (
//     <div 
//       onClick={onClick}
//       className={`flex items-center gap-3 sm:gap-4 rounded-2xl border bg-linear-to-br p-3 sm:p-4 shadow-sm transition-all ${
//         onClick ? "cursor-pointer hover:shadow-md" : ""
//       } ${t.card}`}
//     >
//       <div className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full ${t.icon}`}>
//         <Icon className="h-5 w-5" />
//       </div>
//       <div className="min-w-0">
//         <div className="truncate text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-300">{label}</div>
//         <div className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">{value}</div>
//       </div>
//     </div>
//   );
// }

// const PILL_BASE = "inline-flex items-center rounded-full text-xs font-semibold";

// function StatusBadge({
//   status,
//   labels = {},
// }: {
//   status: string;
//   labels?: Record<string, string>;
// }) {
//   const Icon = statusIcons[status];
//   return (
//     <span className={`${PILL_BASE} ${statusColors[status] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
//       {Icon && <Icon className="h-3 w-3" />}
//       {statusLabel(status, labels)}
//     </span>
//   );
// }

// function PriorityBadge({ priority }: { priority: string }) {
//   const Icon = priorityIcons[priority];
//   return (
//     <span className={`${PILL_BASE} ${priorityColors[priority] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
//       {Icon && <Icon className="h-3 w-3" />}
//       {priority || "—"}
//     </span>
//   );
// }

// /** Plain pill used inside the status / priority popovers (no icon, like the reference). */
// function MenuPill({ kind, value, label }: { kind: "status" | "priority"; value: string; label: string }) {
//   const cls = kind === "status" ? statusColors[value] : priorityColors[value];
//   return (
//     <span className={`${PILL_BASE} ${cls || "bg-gray-100 text-gray-700"} px-3 py-0.5`}>
//       {label}
//     </span>
//   );
// }

// function pickPhone(u: any): string | null {
//   if (!u) return null;
//   const v =
//     u.phone ?? u.mobile ?? u.phone_number ?? u.mobile_number ?? u.contact_number ??
//     u.phoneNumber ?? u.mobileNumber ?? u.contact_phone ??
//     u.profile?.phone ?? u.profile?.mobile ?? null;
//   return v ? String(v) : null;
// }

// /** Email + phone of an assignee, shown under the name. Renders nothing if the API sent neither. */
// function AssigneeContact({ user }: { user?: any }) {
//   if (!user) return null;
//   const email = user.email as string | undefined;
//   const phone = pickPhone(user) ?? undefined;
//   if (!email && !phone) return null;
//   return (
//     <span className="mt-0.5 block space-y-0.5 text-xs font-normal text-muted-foreground">
//       {email && (
//         <span className="flex items-center gap-1.5">
//           <Mail className="h-3 w-3 shrink-0 text-slate-400" />
//           <span className="truncate">{email}</span>
//         </span>
//       )}
//       {phone && (
//         <span className="flex items-center gap-1.5">
//           <Phone className="h-3 w-3 shrink-0 text-slate-400" />
//           {phone}
//         </span>
//       )}
//     </span>
//   );
// }

// function AssigneeAvatar({ id, name, size = "sm" }: { id: number | string | null | undefined; name: string; size?: "sm" | "md" }) {
//   const color = ASSIGNEE_AVATAR_COLORS[Math.abs(Number(id) || 0) % ASSIGNEE_AVATAR_COLORS.length];
//   const dim = size === "md" ? "h-9 w-9 text-xs" : "h-8 w-8 text-[11px]";
//   return (
//     <span className={`flex ${dim} shrink-0 items-center justify-center rounded-full font-semibold text-white ${color}`}>
//       {getInitials(name)}
//     </span>
//   );
// }

// function AssigneeCell({
//   lead, options, currentUserId, assigneeName, assignee, onAssign,
// }: {
//   lead: Lead;
//   options: any[];
//   currentUserId: number | null;
//   assigneeName: string | null;
//   assignee?: any;
//   onAssign: (id: number | null) => void;
// }) {
//   const [open, setOpen] = useState(false);
//   const [q, setQ] = useState("");

//   const shown = useMemo(() => {
//     const needle = q.trim().toLowerCase();
//     if (!needle) return options;
//     return options.filter((u: any) =>
//       [u.full_name, u.name, u.email, u.role].some((v) => String(v ?? "").toLowerCase().includes(needle))
//     );
//   }, [options, q]);

//   const label = assigneeName ?? (lead.assigned_to ? `User #${lead.assigned_to}` : null);

//   return (
//     <DropdownMenu open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }}>
//       <DropdownMenuTrigger asChild>
//         <button
//           type="button"
//           title="Change assignee"
//           className={CELL_TRIGGER + " flex items-center gap-2 rounded-lg px-1.5 py-1 text-left"}
//         >
//           {label ? (
//             <>
//               <AssigneeAvatar id={lead.assigned_to} name={label} />
//               <span className="min-w-0">
//                 <span className="block font-medium text-slate-800 dark:text-slate-100">{label}</span>
//                 <AssigneeContact user={assignee} />
//               </span>
//             </>
//           ) : (
//             <span className="flex items-center gap-1.5 text-muted-foreground">
//               <UserPlus className="h-3.5 w-3.5" /> Assign
//             </span>
//           )}
//         </button>
//       </DropdownMenuTrigger>

//       <DropdownMenuContent
//         align="start"
//         className="w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
//         onCloseAutoFocus={(e) => e.preventDefault()}
//       >
//         <div className="relative mb-2">
//           <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//           <input
//             autoFocus
//             value={q}
//             onChange={(e) => setQ(e.target.value)}
//             onKeyDown={(e) => e.stopPropagation()}
//             placeholder="Search members..."
//             className="h-10 w-full rounded-xl border border-blue-500 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none ring-2 ring-blue-500/15 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100"
//           />
//         </div>

//         <div className="max-h-64 space-y-0.5 overflow-y-auto">
//           {shown.length === 0 && (
//             <div className="px-3 py-4 text-center text-sm text-muted-foreground">No members found</div>
//           )}
//           {shown.map((u: any) => {
//             const name = u.full_name || u.name || u.email;
//             const active = String(lead.assigned_to) === String(u.id);
//             const isMe = currentUserId != null && Number(u.id) === currentUserId;
//             return (
//               <DropdownMenuItem
//                 key={u.id}
//                 onClick={() => { if (!active) onAssign(Number(u.id)); }}
//                 className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 focus:bg-slate-50 dark:focus:bg-slate-800"
//               >
//                 <span className="flex min-w-0 items-center gap-3">
//                   <AssigneeAvatar id={u.id} name={name} size="md" />
//                   <span className="min-w-0 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
//                     {name}{isMe ? " (You)" : ""}
//                     {u.role && <span className="ml-2 text-xs font-normal text-muted-foreground">{u.role}</span>}
//                   </span>
//                 </span>
//                 {active && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
//               </DropdownMenuItem>
//             );
//           })}
//         </div>

//         {lead.assigned_to && (
//           <>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem
//               onClick={() => onAssign(null)}
//               className="cursor-pointer rounded-lg text-destructive focus:text-destructive"
//             >
//               Unassign
//             </DropdownMenuItem>
//           </>
//         )}
//       </DropdownMenuContent>
//     </DropdownMenu>
//   );
// }

// function DetailRow({ label, value }: { label: string; value?: string | null }) {
//   return (
//     <div>
//       <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
//       <div className="text-sm mt-1 wrap-break-word whitespace-pre-wrap">{value || "—"}</div>
//     </div>
//   );
// }

// function FilterField({
//   icon: Icon, label, htmlFor, children,
// }: {
//   icon: IconType;
//   label: string;
//   htmlFor?: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="grid gap-2">
//       <Label
//         htmlFor={htmlFor}
//         className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
//       >
//         <Icon className="h-3.5 w-3.5" /> {label}
//       </Label>
//       {children}
//     </div>
//   );
// }






// // import { defineRoute } from "@/lib/router-compat";
// // import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
// // import { useEffect, useMemo, useRef, useState } from "react";
// // import { apiFetch, apiUpload, apiDownload } from "@/lib/api";
// // import { useAuth } from "@/hooks/use-auth";
// // import { usePermissions } from "@/contexts/PermissionsContext";
// // import { Button } from "@/components/ui/button";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import { Textarea } from "@/components/ui/textarea";
// // import { Card, CardContent } from "@/components/ui/card";
// // import {
// //   Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
// // } from "@/components/ui/table";
// // import {
// //   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
// // } from "@/components/ui/select";
// // import {
// //   Dialog, DialogContent, DialogDescription, DialogFooter,
// //   DialogHeader, DialogTitle, DialogTrigger,
// // } from "@/components/ui/dialog";
// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuItem,
// //   DropdownMenuSeparator,
// //   DropdownMenuSub,
// //   DropdownMenuSubContent,
// //   DropdownMenuSubTrigger,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";
// // import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// // import {
// //   AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
// //   AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
// //   AlertDialogTitle, AlertDialogTrigger,
// // } from "@/components/ui/alert-dialog";
// // import { Badge } from "@/components/ui/badge";
// // import {
// //   Loader2, Users, RefreshCw, Plus, Trash2, Upload, Download,
// //   Pencil, UserPlus, ChevronDown, Star,
// //   CalendarClock, Filter, X, Search, Building2, Mail, Phone, User,
// //   ArrowUp, ArrowDown, Minus, Flame, Sparkles, PhoneCall, BadgeCheck,
// //   FileText, Trophy, XCircle, MessageSquare, ChevronLeft, ChevronRight,
// //   ChevronsLeft, ChevronsRight, SlidersHorizontal, CalendarDays, Flag, CircleDot,
// //   Eye, Check, Link as LinkIcon, PhoneMissed, PhoneForwarded,
// // } from "lucide-react";
// // import { toast } from "sonner";
// // import { Lead360Dialog } from "@/components/leads/Lead360Dialog";
// // import { ExportLeadsDialog } from "@/components/leads/ExportLeadsDialog";

// // const VALID_STATUSES = ["new", "attempt_to_call", "call_again", "contacted", "qualified", "proposal_sent", "won", "lost"];

// // const PRIORITY_TAG = "priority";
// // const MANAGER_ROLES = ["manager", "sales_manager"];
// // const EXECUTIVE_ROLES = ["executive", "sales_executive"];
// // const STATUS_OPTIONS = [
// //   { value: "new", label: "New" },
// //   { value: "attempt_to_call", label: "Attempt to Call" },
// //   { value: "call_again", label: "Call Again" },
// //   { value: "contacted", label: "Contacted" },
// //   { value: "qualified", label: "Qualified" },
// //   { value: "proposal_sent", label: "Proposal Sent" },
// //   { value: "won", label: "Won" },
// //   { value: "lost", label: "Lost" },
// // ];

// // const statusLabel = (s: string) =>
// //   STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s.replace(/_/g, " ");

// // const PRIORITY_OPTIONS = [
// //   { value: "low", label: "Low" },
// //   { value: "medium", label: "Medium" },
// //   { value: "high", label: "High" },
// //   { value: "urgent", label: "Urgent" },
// // ];

// // const CELL_TRIGGER =
// //   "cursor-pointer border border-transparent bg-transparent outline-none transition-[border-color,box-shadow] " +
// //   "hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 " +
// //   "focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/30 " +
// //   "data-[state=open]:border-blue-500 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/20";

// // const PILL_MENU =
// //   "w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900";
// // const PILL_ITEM =
// //   "flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 focus:bg-slate-50 dark:focus:bg-slate-800";

// // const ASSIGNEE_AVATAR_COLORS = [
// //   "bg-violet-500", "bg-pink-500", "bg-indigo-500", "bg-rose-500",
// //   "bg-emerald-500", "bg-orange-500", "bg-teal-500", "bg-sky-500",
// // ];

// // const ACTIVITY_TYPES = [
// //   { value: "call", label: "Call" },
// //   { value: "meeting", label: "Meeting" },
// //   { value: "email", label: "Email" },
// //   { value: "whatsapp", label: "WhatsApp" },
// //   { value: "demo", label: "Demo" },
// //   { value: "site_visit", label: "Site Visit" },
// //   { value: "follow_up", label: "Follow-up" },
// //   { value: "other", label: "Other" },
// // ];

// // export const Route = defineRoute("/_authenticated/leads")({
// //   head: () => ({ meta: [{ title: "Leads — DigiCRM AI" }] }),
// //   validateSearch: (search: Record<string, unknown>): { status?: string } => ({
// //     status:
// //       typeof search.status === "string" && VALID_STATUSES.includes(search.status)
// //         ? search.status
// //         : undefined,
// //   }),
// //   component: LeadsPage,
// // });

// // interface Lead {
// //   id: number;
// //   tenant_id: number;
// //   name: string | null;
// //   email: string | null;
// //   phone: string | null;
// //   company: string | null;
// //   company_name?: string | null;
// //   designation: string | null;
// //   message: string | null;
// //   source: string;
// //   status: string;
// //   priority: string;
// //   value: string | number;
// //   estimated_value: string | number;
// //   assigned_to: number | null;
// //   contact_id?: number | null;
// //   industry?: string | null;
// //   city?: string | null;
// //   country?: string | null;
// //   score: number;
// //   custom_fields: Record<string, any>;
// //   created_at: string;
// //   updated_at: string;
// // }

// // type LeadsResponse = Lead[];

// // interface Tenant {
// //   id: number;
// //   name?: string;
// //   company_name?: string;
// // }

// // interface ContactLite {
// //   id: number;
// //   first_name: string;
// //   last_name: string | null;
// //   email: string | null;
// //   phone: string | null;
// //   designation: string | null;
// //   company_id?: number | null;
// // }

// // interface ContactFull extends ContactLite {
// //   tags?: string[];
// // }

// // interface CompanyLite {
// //   id: number;
// //   name: string;
// // }

// // interface LeadStats {
// //   total: number;
// //   new: number;
// //   contacted: number;
// //   qualified: number;
// //   proposal_sent?: number;
// //   won: number;
// //   lost: number;
// // }

// // interface LeadsPaginatedResponse {
// //   items: Lead[];
// //   meta: {
// //     total_items: number;
// //     total_pages: number;
// //     current_page: number;
// //     page_size: number;
// //     has_next: boolean;
// //     has_previous: boolean;
// //   };
// // }

// // interface CreateLeadPayload {
// //   name: string;
// //   email: string;
// //   phone: string;
// //   company: string;
// //   industry: string;
// //   city: string;
// //   country: string;
// //   designation: string;
// //   message: string;
// //   source: string;
// //   priority: string;
// //   value: string;
// //   assigned_to?: string;
// // }

// // interface UpdateLeadPayload {
// //   name: string;
// //   email: string;
// //   phone: string;
// //   company: string;
// //   industry: string;
// //   city: string;
// //   country: string;
// //   designation: string;
// //   message: string;
// //   status: string;
// //   priority: string;
// //   value: string;
// // }

// // interface ImportLeadsResult {
// //   total_rows: number;
// //   imported: number;
// //   failed: number;
// //   errors: string[];
// // }

// // interface ScheduleForm {
// //   activity_type: string;
// //   title: string;
// //   notes: string;
// //   scheduled_at: string;
// //   duration_minutes: string;
// //   reminder_minutes_before: string;
// //   priority: string;
// //   meeting_url: string;
// // }

// // const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
// // const DEFAULT_PAGE_SIZE = 10;
// // const FETCH_MAX_BATCHES = 50;

// // const statusColors: Record<string, string> = {
// //   new:
// //     "bg-sky-100 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
// //   attempt_to_call:
// //     "bg-lime-100 text-lime-800 ring-1 ring-lime-200 dark:bg-lime-500/15 dark:text-lime-300 dark:ring-lime-500/30",
// //   call_again:
// //     "bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30",
// //   contacted:
// //     "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
// //   qualified:
// //     "bg-fuchsia-100 text-fuchsia-700 ring-1 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:ring-fuchsia-500/30",
// //   proposal_sent:
// //     "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
// //   won:
// //     "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
// //   lost:
// //     "bg-rose-100 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
// // };

// // const priorityColors: Record<string, string> = {
// //   low:
// //     "bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
// //   medium:
// //     "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30",
// //   high:
// //     "bg-orange-500 text-white ring-1 ring-orange-600 dark:bg-orange-500/90 dark:text-white dark:ring-orange-400/40",
// //   urgent:
// //     "bg-red-600 text-white ring-1 ring-red-700 dark:bg-red-600 dark:text-white dark:ring-red-400/40",
// // };

// // type IconType = React.ComponentType<{ className?: string }>;

// // const statusIcons: Record<string, IconType> = {
// //   new: Sparkles,
// //   attempt_to_call: PhoneMissed,
// //   call_again: PhoneForwarded,
// //   contacted: PhoneCall,
// //   qualified: BadgeCheck,
// //   proposal_sent: FileText,
// //   won: Trophy,
// //   lost: XCircle,
// // };

// // const priorityIcons: Record<string, IconType> = {
// //   low: ArrowDown,
// //   medium: Minus,
// //   high: ArrowUp,
// //   urgent: Flame,
// // };

// // const sourceColors: Record<string, string> = {
// //   referral: "bg-sky-50 text-sky-600 dark:bg-violet-500/20 dark:text-violet-300",
// //   webhook: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
// //   manual: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
// //   website: "bg-violet-50 text-violet-600 dark:bg-blue-500/20 dark:text-blue-300",
// // };

// // const avatarColors = [
// //   "bg-blue-100 text-blue-700 dark:bg-blue-600 dark:text-white",
// //   "bg-pink-100 text-pink-700 dark:bg-pink-600 dark:text-white",
// //   "bg-emerald-100 text-emerald-700 dark:bg-emerald-600 dark:text-white",
// //   "bg-orange-100 text-orange-700 dark:bg-orange-600 dark:text-white",
// //   "bg-violet-100 text-violet-700 dark:bg-violet-600 dark:text-white",
// //   "bg-teal-100 text-teal-700 dark:bg-teal-600 dark:text-white",
// //   "bg-rose-100 text-rose-700 dark:bg-rose-600 dark:text-white",
// //   "bg-amber-100 text-amber-700 dark:bg-amber-600 dark:text-white",
// // ];

// // function getInitials(name: string | null | undefined, fallback?: string | null): string {
// //   const src = (name || fallback || "?").trim();
// //   const parts = src.split(/\s+/);
// //   const first = parts[0]?.[0] ?? "?";
// //   const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
// //   return (first + last).toUpperCase();
// // }

// // const emptyForm: CreateLeadPayload = {
// //   name: "", email: "", phone: "", company: "",
// //   industry: "", city: "", country: "", designation: "",
// //   message: "", source: "manual", priority: "medium", value: "",
// //   assigned_to: "",
// // };

// // const emptyScheduleForm: ScheduleForm = {
// //   activity_type: "call",
// //   title: "",
// //   notes: "",
// //   scheduled_at: "",
// //   duration_minutes: "30",
// //   reminder_minutes_before: "15",
// //   priority: "medium",
// //   meeting_url: "",
// // };

// // function getLeadAmount(lead: Lead): number {
// //   const est = Number(lead.estimated_value);
// //   if (Number.isFinite(est) && est > 0) return est;
// //   const val = Number(lead.value);
// //   if (Number.isFinite(val) && val > 0) return val;
// //   return 0;
// // }

// // function resolveLead(lead: Lead): Lead {
// //   const cf = lead.custom_fields ?? {};
// //   return {
// //     ...lead,
// //     company: lead.company || lead.company_name || cf.company || null,
// //     designation: lead.designation || cf.designation || null,
// //     custom_fields: cf,
// //   };
// // }

// // function getExtra(lead: Lead, key: "industry" | "city" | "country"): string {
// //   const v = lead[key] ?? lead.custom_fields?.[key];
// //   return typeof v === "string" ? v : "";
// // }

// // async function fetchLeadDetail(lead: Lead): Promise<Lead> {
// //   let full: Lead = lead;
// //   try {
// //     const detail = await apiFetch<Lead>(`/api/v1/leads/${lead.id}`);
// //     full = { ...lead, ...detail };
// //   } catch { }
// //   full = resolveLead(full);
// //   if (!full.designation && full.contact_id) {
// //     try {
// //       const c = await apiFetch<ContactLite>(`/api/v1/contacts/${full.contact_id}`);
// //       if (c?.designation) full = { ...full, designation: c.designation };
// //     } catch { }
// //   }
// //   return full;
// // }

// // function toUpdatePayload(input: Lead): UpdateLeadPayload {
// //   const lead = resolveLead(input);
// //   const amount = getLeadAmount(lead);
// //   return {
// //     name: lead.name ?? "",
// //     email: lead.email ?? "",
// //     phone: lead.phone ?? "",
// //     company: lead.company ?? "",
// //     industry: getExtra(lead, "industry"),
// //     city: getExtra(lead, "city"),
// //     country: getExtra(lead, "country"),
// //     designation: lead.designation ?? "",
// //     message: lead.message ?? "",
// //     status: lead.status ?? "new",
// //     priority: lead.priority ?? "medium",
// //     value: amount > 0 ? String(amount) : "",
// //   };
// // }

// // const sanitizeNumericInput = (raw: string) => {
// //   let cleaned = raw.replace(/[^0-9.]/g, "");
// //   const firstDot = cleaned.indexOf(".");
// //   if (firstDot !== -1) {
// //     cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
// //   }
// //   return cleaned;
// // };

// // const sanitizeIntInput = (raw: string) => raw.replace(/[^0-9]/g, "");

// // const toNumber = (v: string) => {
// //   const n = Number(v);
// //   return Number.isFinite(n) ? n : 0;
// // };

// // const tenantLabel = (t: Tenant) =>
// //   t.name ?? t.company_name ?? `Tenant #${t.id}`;

// // const currencyFormatter = {
// //   format: (n: number) => {
// //     if (!Number.isFinite(n)) return "£0";
// //     return `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
// //   },
// // };

// // function getUserDisplayName(
// //   userId: number | null | undefined,
// //   users: any[]
// // ): string | null {
// //   if (!userId) return null;
// //   const u = users.find((x: any) => String(x.id) === String(userId));
// //   if (!u) return null;
// //   return u.full_name || u.name || u.email || null;
// // }

// // async function mirrorLeadToCompany(
// //   lead: Lead,
// //   extras?: { industry?: string; city?: string; country?: string }
// // ): Promise<number | null> {
// //   const name = (lead.company || lead.company_name || "").trim();
// //   if (!name) return null;
// //   let existing: CompanyLite[] = [];
// //   try {
// //     const res = await apiFetch<CompanyLite[] | { items: CompanyLite[] }>("/api/v1/companies");
// //     existing = Array.isArray(res) ? res : res.items ?? [];
// //   } catch { existing = []; }
// //   const match = existing.find((c) => c.name?.trim().toLowerCase() === name.toLowerCase());
// //   if (match) return match.id;
// //   const payload: Record<string, unknown> = { name, tags: [], status: "active" };
// //   if (lead.message?.trim()) payload.notes = lead.message.trim();
// //   if (extras?.industry?.trim()) payload.industry = extras.industry.trim();
// //   const location = [extras?.city?.trim(), extras?.country?.trim()].filter(Boolean).join(", ");
// //   if (location) payload.location = location;
// //   const created = await apiFetch<CompanyLite>("/api/v1/companies", {
// //     method: "POST", body: JSON.stringify(payload),
// //   });
// //   return created?.id ?? null;
// // }

// // async function mirrorLeadToContact(lead: Lead, companyId?: number | null): Promise<void> {
// //   const email = lead.email?.trim() || null;
// //   const phone = lead.phone?.trim() || null;
// //   if (!email) return;
// //   if (lead.contact_id) return;
// //   let existing: ContactLite[] = [];
// //   try {
// //     const res = await apiFetch<ContactLite[] | { items: ContactLite[] }>(
// //       `/api/v1/contacts?search=${encodeURIComponent(email)}&limit=50`
// //     );
// //     existing = Array.isArray(res) ? res : res.items ?? [];
// //   } catch { existing = []; }
// //   const match = existing.find((c) => c.email?.toLowerCase() === email.toLowerCase());
// //   if (match) {
// //     if (companyId && !match.company_id) {
// //       await apiFetch(`/api/v1/contacts/${match.id}`, {
// //         method: "PUT", body: JSON.stringify({ company_id: companyId }),
// //       });
// //     }
// //     return;
// //   }
// //   const fullName = (lead.name || "").trim();
// //   const [firstName, ...rest] = fullName.split(/\s+/);
// //   const lastName = rest.join(" ") || null;
// //   const payload: Record<string, unknown> = {
// //     first_name: firstName || fullName || email.split("@")[0] || "Unknown",
// //     email, tags: [], status: "active",
// //   };
// //   if (lastName) payload.last_name = lastName;
// //   if (phone) payload.phone = phone;
// //   if (lead.designation?.trim()) payload.designation = lead.designation.trim();
// //   if (lead.message?.trim()) payload.notes = lead.message.trim();
// //   if (companyId) payload.company_id = companyId;
// //   await apiFetch("/api/v1/contacts", { method: "POST", body: JSON.stringify(payload) });
// // }

// // async function findContactForLead(lead: Lead): Promise<ContactFull | null> {
// //   if (lead.contact_id) {
// //     try {
// //       return await apiFetch<ContactFull>(`/api/v1/contacts/${lead.contact_id}`);
// //     } catch { }
// //   }
// //   const email = lead.email?.trim();
// //   if (!email) return null;
// //   try {
// //     const res = await apiFetch<ContactFull[] | { items: ContactFull[] }>(
// //       `/api/v1/contacts?search=${encodeURIComponent(email)}&limit=50`
// //     );
// //     const list = Array.isArray(res) ? res : res.items ?? [];
// //     return list.find((c) => c.email?.toLowerCase() === email.toLowerCase()) ?? null;
// //   } catch {
// //     return null;
// //   }
// // }

// // async function setLeadPriority(lead: Lead, on: boolean): Promise<void> {
// //   const full = await fetchLeadDetail(lead);
// //   let contact = await findContactForLead(full);
// //   if (!contact && on) {
// //     let companyId: number | null = null;
// //     try { companyId = await mirrorLeadToCompany(full); } catch { }
// //     await mirrorLeadToContact(full, companyId);
// //     contact = await findContactForLead({ ...full, contact_id: null });
// //   }
// //   if (!contact) {
// //     throw new Error(`No contact found for lead #${lead.id} (an email is required)`);
// //   }
// //   const tags = (contact.tags ?? []).filter((t) => t !== PRIORITY_TAG);
// //   if (on) tags.push(PRIORITY_TAG);
// //   await apiFetch(`/api/v1/contacts/${contact.id}`, {
// //     method: "PUT",
// //     body: JSON.stringify({ tags }),
// //   });
// //   await apiFetch(`/api/v1/leads/${lead.id}`, {
// //     method: "PUT",
// //     body: JSON.stringify({
// //       custom_fields: { ...(full.custom_fields ?? {}), on_priority: on },
// //     }),
// //   });
// // }

// // function LeadsPage() {
// //   const qc = useQueryClient();
// //   const { hasRole, loading: authLoading, user } = useAuth();
// //   const { role: permissionsRole } = usePermissions();

// //   const normalizeRole = (r: unknown) =>
// //     String(r ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
// //   const role = normalizeRole(permissionsRole) || normalizeRole((user as any)?.role);
// //   const isSuperadmin = hasRole("super_admin");
// //   const canWrite = true;
// //   const isExecutive = role === "sales_executive" || role === "executive";
// //   const isAdminOrManager = role === "admin" || role === "manager" || role === "sales_manager" || isSuperadmin;
// //   const currentUserId = user?.id ? Number(user.id) : null;

// //   const [page, setPage] = useState(0);
// //   const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
// //   const [search, setSearch] = useState("");
// //   const { status: urlStatus } = Route.useSearch();
// //   const [statusFilter, setStatusFilter] = useState(urlStatus ?? "all");
// //   useEffect(() => {
// //     setStatusFilter(urlStatus ?? "all");
// //     setPage(0);
// //   }, [urlStatus]);
// //   const [priorityFilter, setPriorityFilter] = useState("all");
// //   const [tenantFilter, setTenantFilter] = useState("all");
// //   const [dateFrom, setDateFrom] = useState("");
// //   const [dateTo, setDateTo] = useState("");
// //   const [filtersOpen, setFiltersOpen] = useState(false);

// //   const [createOpen, setCreateOpen] = useState(false);
// //   const [form, setForm] = useState<CreateLeadPayload>(emptyForm);
// //   const [viewingLead, setViewingLead] = useState<Lead | null>(null);
// //   const [viewLoading, setViewLoading] = useState(false);
// //   const [editingLead, setEditingLead] = useState<Lead | null>(null);
// //   const [editForm, setEditForm] = useState<UpdateLeadPayload | null>(null);
// //   const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

// //   const [view360Id, setView360Id] = useState<number | null>(null);

// //   const [scheduleFor, setScheduleFor] = useState<Lead | null>(null);
// //   const [scheduleForm, setScheduleForm] = useState<ScheduleForm>(emptyScheduleForm);
// //   const [scheduleFile, setScheduleFile] = useState<File | null>(null);
// //   const scheduleFileRef = useRef<HTMLInputElement>(null);

// //   const fileInputRef = useRef<HTMLInputElement>(null);
// //   const [importResultOpen, setImportResultOpen] = useState(false);
// //   const [importResult, setImportResult] = useState<ImportLeadsResult | null>(null);
// //   const [exportOpen, setExportOpen] = useState(false);
// //   const [selectMenuOpen, setSelectMenuOpen] = useState(false);
// //   const [loadAllMode, setLoadAllMode] = useState(false);
// //   const pendingSelectAll = useRef(false);

// //   // ⭐ FETCH CENTRALIZED STATUS LABELS
// //   const { data: customStatusLabels } = useQuery({
// //     queryKey: ["custom-status-labels"],
// //     queryFn: () => apiFetch<Record<string, Record<string, string>>>("/api/v1/status-labels"),
// //   });
// //   const leadLabels = customStatusLabels?.lead || {};

// //   const { data: leadsData, isLoading, isFetching, error } = useQuery({
// //     queryKey: ["leads", isSuperadmin, page, pageSize, search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo],
// //     enabled: !authLoading,
// //     queryFn: async () => {
// //       const base = isSuperadmin ? "/api/v1/superadmin/leads" : "/api/v1/leads";
// //       const params = new URLSearchParams();

// //       params.append("page", String(page + 1));
// //       params.append("size", String(pageSize));

// //       if (search) params.append("search", search);
// //       if (statusFilter !== "all") params.append("status", statusFilter);
// //       if (priorityFilter !== "all") params.append("priority", priorityFilter);
// //       if (dateFrom) params.append("from_date", dateFrom);
// //       if (dateTo) params.append("to_date", dateTo);

// //       if (isSuperadmin && tenantFilter !== "all") params.append("tenant_id", tenantFilter);

// //       const res = await apiFetch<LeadsPaginatedResponse>(`${base}?${params.toString()}`);

// //       if (Array.isArray(res)) {
// //         return { items: res, meta: { total_items: res.length, total_pages: 1, current_page: 1, page_size: 100, has_next: false, has_previous: false } };
// //       }

// //       return res;
// //     },
// //   });

// //   const { data: allLeadsItems, isFetching: loadingAll } = useQuery({
// //     queryKey: ["leads", "all", isSuperadmin, search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo],
// //     enabled: !authLoading && loadAllMode,
// //     queryFn: async () => {
// //       const base = isSuperadmin ? "/api/v1/superadmin/leads" : "/api/v1/leads";
// //       const all: Lead[] = [];
// //       for (let p = 1; p <= FETCH_MAX_BATCHES; p++) {
// //         const params = new URLSearchParams({ page: String(p), size: "100" });
// //         if (search) params.append("search", search);
// //         if (statusFilter !== "all") params.append("status", statusFilter);
// //         if (priorityFilter !== "all") params.append("priority", priorityFilter);
// //         if (dateFrom) params.append("from_date", dateFrom);
// //         if (dateTo) params.append("to_date", dateTo);
// //         if (isSuperadmin && tenantFilter !== "all") params.append("tenant_id", tenantFilter);
// //         const res = await apiFetch<LeadsPaginatedResponse | Lead[]>(`${base}?${params.toString()}`);
// //         if (Array.isArray(res)) return res;
// //         all.push(...res.items);
// //         if (!res.meta?.has_next) break;
// //       }
// //       return all;
// //     },
// //   });

// //   const { data: stats } = useQuery({
// //     queryKey: ["leads", "stats"],
// //     queryFn: () => apiFetch<LeadStats>("/api/v1/leads/stats"),
// //     enabled: !authLoading && !isSuperadmin,
// //   });

// //   const { data: tenants } = useQuery({
// //     queryKey: ["superadmin", "clients"],
// //     queryFn: async () => {
// //       const res = await apiFetch<Tenant[] | { items: Tenant[] }>("/api/v1/superadmin/clients");
// //       return Array.isArray(res) ? res : res.items ?? [];
// //     },
// //     enabled: isSuperadmin,
// //   });

// //   const { data: users = [] } = useQuery({
// //     queryKey: ["users-list"],
// //     queryFn: async () => {
// //       const res = await apiFetch<any>("/api/v1/users/assignees");
// //       return Array.isArray(res) ? res : res?.data ?? res?.items ?? [];
// //     },
// //   });

// //   const { data: usersFull = [] } = useQuery({
// //     queryKey: ["users-full-directory"],
// //     queryFn: async () => {
// //       try {
// //         const res = await apiFetch<any>("/api/v1/users");
// //         return Array.isArray(res) ? res : res?.data ?? res?.items ?? res?.users ?? [];
// //       } catch {
// //         return [];
// //       }
// //     },
// //     retry: false,
// //   });

// //   const userDirectory = useMemo(() => {
// //     const byId = new Map<string, any>();
// //     for (const u of usersFull as any[]) byId.set(String(u.id), u);
// //     return (users as any[]).map((u) => ({
// //       ...(byId.get(String(u.id)) ?? {}), ...u,
// //       phone: pickPhone(u) ?? pickPhone(byId.get(String(u.id)))
// //     }));
// //   }, [users, usersFull]);

// //   const isAdminRole = role === "admin";
// //   const isManagerRole = role === "manager" || role === "sales_manager";
// //   const canBulk = !isSuperadmin && (isAdminOrManager || isExecutive);
// //   const canAssign = !isSuperadmin && (isAdminRole || isManagerRole);
// //   const canQuickAct = !isSuperadmin;

// //   const assignableUsers = useMemo(() => {
// //     const allowed = isAdminRole
// //       ? [...MANAGER_ROLES, ...EXECUTIVE_ROLES]
// //       : isManagerRole
// //         ? EXECUTIVE_ROLES
// //         : [];
// //     return (users as any[]).filter((u) => allowed.includes(String(u.role)));
// //   }, [users, isAdminRole, isManagerRole]);

// //   const assigneeOptions = useMemo(() => {
// //     const list = [...assignableUsers];
// //     if (currentUserId && !list.some((u: any) => Number(u.id) === currentUserId)) {
// //       const me = (users as any[]).find((u) => Number(u.id) === currentUserId);
// //       if (me) list.unshift(me);
// //     }
// //     return list;
// //   }, [assignableUsers, users, currentUserId]);

// //   const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

// //   const invalidateLeadRelated = () => {
// //     qc.invalidateQueries({ queryKey: ["leads"] });
// //     qc.invalidateQueries({ queryKey: ["contacts"] });
// //     qc.invalidateQueries({ queryKey: ["companies"] });
// //     qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
// //     qc.invalidateQueries({ queryKey: ["kpi"] });
// //   };

// //   // ⭐ MUTATION TO SAVE CUSTOM STATUS NAME
// //   const updateStatusLabel = useMutation({
// //     mutationFn: async ({ module, statusKey, customName }: { module: string; statusKey: string; customName: string }) => {
// //       return apiFetch("/api/v1/status-labels", {
// //         method: "POST",
// //         body: JSON.stringify({ module, status_key: statusKey, custom_name: customName }),
// //       });
// //     },
// //     onSuccess: () => {
// //       toast.success("Status renamed successfully");
// //       qc.invalidateQueries({ queryKey: ["custom-status-labels"] });
// //       qc.invalidateQueries({ queryKey: ["leads"] });
// //     },
// //     onError: () => toast.error("Failed to rename status"),
// //   });

// //   const bulkAction = useMutation({
// //     mutationFn: async (args: {
// //       kind: "status" | "assign" | "priority";
// //       leads: Lead[];
// //       value: any;
// //     }) => {
// //       const results = await Promise.allSettled(
// //         args.leads.map((l) => {
// //           if (args.kind === "status")
// //             return apiFetch(`/api/v1/leads/${l.id}`, {
// //               method: "PUT", body: JSON.stringify({ status: args.value }),
// //             });
// //           if (args.kind === "assign")
// //             return apiFetch(`/api/v1/leads/${l.id}`, {
// //               method: "PUT", body: JSON.stringify({ assigned_to: args.value }),
// //             });
// //           return setLeadPriority(l, Boolean(args.value));
// //         })
// //       );
// //       const ok = results.filter((r) => r.status === "fulfilled").length;
// //       return { ok, failed: results.length - ok };
// //     },
// //     onSuccess: ({ ok, failed }) => {
// //       if (failed > 0) toast.warning(`${ok} lead(s) updated, ${failed} failed`);
// //       else toast.success(`${ok} lead(s) updated`);
// //       setSelectedIds(new Set());
// //       invalidateLeadRelated();
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Bulk action failed"),
// //   });

// //   const togglePriority = useMutation({
// //     mutationFn: ({ lead, on }: { lead: Lead; on: boolean }) => setLeadPriority(lead, on),
// //     onSuccess: (_d, { on }) => {
// //       toast.success(on ? "Marked as priority" : "Priority removed");
// //       invalidateLeadRelated();
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to update priority"),
// //   });

// //   const changeStatus = useMutation({
// //     mutationFn: ({ id, status }: { id: number; status: string }) =>
// //       apiFetch(`/api/v1/leads/${id}`, {
// //         method: "PUT", body: JSON.stringify({ status }),
// //       }),
// //     onSuccess: () => {
// //       toast.success("Status updated");
// //       invalidateLeadRelated();
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to update status"),
// //   });

// //   const changePriority = useMutation({
// //     mutationFn: ({ id, priority }: { id: number; priority: string }) =>
// //       apiFetch(`/api/v1/leads/${id}`, {
// //         method: "PUT", body: JSON.stringify({ priority }),
// //       }),
// //     onSuccess: () => {
// //       toast.success("Priority updated");
// //       invalidateLeadRelated();
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to update priority"),
// //   });

// //   const createSchedule = useMutation({
// //     mutationFn: async ({ lead, form, file }: { lead: Lead; form: ScheduleForm; file: File | null }) => {
// //       let attachment_url: string | undefined;
// //       let attachment_name: string | undefined;
// //       if (file) {
// //         const fd = new FormData();
// //         fd.append("file", file);
// //         const up = await apiUpload<{ url: string; name: string }>(
// //           "/api/v1/lead-schedules/upload", fd
// //         );
// //         attachment_url = up.url;
// //         attachment_name = up.name;
// //       }
// //       const typeLabel =
// //         ACTIVITY_TYPES.find((t) => t.value === form.activity_type)?.label ?? form.activity_type;
// //       return apiFetch("/api/v1/lead-schedules", {
// //         method: "POST",
// //         body: JSON.stringify({
// //           lead_id: lead.id,
// //           activity_type: form.activity_type,
// //           activity_label: typeLabel,
// //           title: form.title.trim(),
// //           notes: form.notes.trim() || null,
// //           attachment_url: form.meeting_url.trim() || null,
// //           attachment_name,
// //           scheduled_at: new Date(form.scheduled_at).toISOString(),
// //           duration_minutes: toNumber(form.duration_minutes) || 30,
// //           reminder_minutes_before: toNumber(form.reminder_minutes_before),
// //           priority: form.priority,
// //         }),
// //       });
// //     },
// //     onSuccess: () => {
// //       toast.success("Activity scheduled");
// //       closeScheduleDialog();
// //       qc.invalidateQueries({ queryKey: ["lead-schedules"] });
// //       qc.invalidateQueries({ queryKey: ["lead-360"] });
// //       qc.invalidateQueries({ queryKey: ["calendar"] });
// //       qc.invalidateQueries({ queryKey: ["notifications"] });
// //       qc.invalidateQueries({ queryKey: ["notifications-unread-count"] });
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to schedule activity"),
// //   });

// //   const openScheduleDialog = (lead: Lead) => {
// //     const now = new Date();
// //     now.setSeconds(0, 0);
// //     now.setMinutes(Math.ceil(now.getMinutes() / 5) * 5);
// //     const pad = (n: number) => String(n).padStart(2, "0");
// //     const localNow =
// //       `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
// //       `T${pad(now.getHours())}:${pad(now.getMinutes())}`;

// //     setScheduleFor(lead);
// //     setScheduleForm({ ...emptyScheduleForm, title: "", scheduled_at: localNow });
// //     setScheduleFile(null);
// //   };

// //   const closeScheduleDialog = () => {
// //     setScheduleFor(null);
// //     setScheduleForm(emptyScheduleForm);
// //     setScheduleFile(null);
// //     if (scheduleFileRef.current) scheduleFileRef.current.value = "";
// //   };

// //   const handleScheduleSubmit = (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!scheduleFor) return;
// //     if (!scheduleForm.title.trim()) {
// //       toast.error("Please enter a title");
// //       return;
// //     }
// //     if (!scheduleForm.scheduled_at) {
// //       toast.error("Please choose a date and time");
// //       return;
// //     }
// //     createSchedule.mutate({ lead: scheduleFor, form: scheduleForm, file: scheduleFile });
// //   };

// //   const createLead = useMutation({
// //     mutationFn: async (payload: CreateLeadPayload) => {
// //       const numericValue = toNumber(payload.value);
// //       const created = await apiFetch<Lead>("/api/v1/leads", {
// //         method: "POST",
// //         body: JSON.stringify({
// //           ...payload,
// //           estimated_value: numericValue,
// //           assigned_to: payload.assigned_to ? Number(payload.assigned_to) : null,
// //           custom_fields: {
// //             company: payload.company.trim(),
// //             designation: payload.designation.trim(),
// //             industry: payload.industry.trim(),
// //             city: payload.city.trim(),
// //             country: payload.country.trim(),
// //           },
// //         }),
// //       });
// //       const newLead: Lead = {
// //         ...created,
// //         name: created.name || payload.name || null,
// //         email: created.email || payload.email || null,
// //         phone: created.phone || payload.phone || null,
// //         company: created.company || payload.company || null,
// //         designation: created.designation || payload.designation || null,
// //         message: created.message || payload.message || null,
// //       };
// //       let companyId: number | null = null;
// //       try {
// //         companyId = await mirrorLeadToCompany(newLead, {
// //           industry: payload.industry, city: payload.city, country: payload.country,
// //         });
// //       } catch (err) { console.error("[leads] mirror to companies failed:", err); }
// //       try { await mirrorLeadToContact(newLead, companyId); }
// //       catch (err) { console.error("[leads] mirror to contacts failed:", err); }
// //       return newLead;
// //     },
// //     onSuccess: () => {
// //       toast.success("Lead created");
// //       setForm(emptyForm);
// //       setCreateOpen(false);
// //       invalidateLeadRelated();
// //       qc.invalidateQueries({ queryKey: ["companies-lite"] });
// //     },
// //     onError: (err) => {
// //       toast.error(err instanceof Error ? err.message : "Failed to create lead");
// //     },
// //   });

// //   const handleCreateSubmit = (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!form.name.trim() && !form.email.trim() && !form.phone.trim()) {
// //       toast.error("Add at least a name, email, or phone");
// //       return;
// //     }
// //     if (!form.email.trim()) {
// //       toast.warning("No email provided — a matching contact will not be created automatically.");
// //     }
// //     createLead.mutate(form);
// //   };

// //   const updateLead = useMutation({
// //     mutationFn: async ({ id, payload, customFields, nextStage }: {
// //       id: number;
// //       payload: UpdateLeadPayload;
// //       customFields?: Record<string, any>;
// //     }) => {
// //       const numericValue = toNumber(payload.value);
// //       const saved = await apiFetch<Lead>(`/api/v1/leads/${id}`, {
// //         method: "PUT",
// //         body: JSON.stringify({
// //           ...payload,
// //           estimated_value: numericValue,
// //           custom_fields: {
// //             ...(customFields ?? {}),
// //             company: payload.company.trim(),
// //             designation: payload.designation.trim(),
// //             industry: payload.industry.trim(),
// //             city: payload.city.trim(),
// //             country: payload.country.trim(),
// //           },
// //         }),
// //       });
// //       const updated: Lead = {
// //         ...saved,
// //         name: saved.name || payload.name || null,
// //         email: saved.email || payload.email || null,
// //         phone: saved.phone || payload.phone || null,
// //         company: saved.company || payload.company || null,
// //         designation: saved.designation || payload.designation || null,
// //         message: saved.message || payload.message || null,
// //       };
// //       let companyId: number | null = null;
// //       try {
// //         companyId = await mirrorLeadToCompany(updated, {
// //           industry: payload.industry, city: payload.city, country: payload.country,
// //         });
// //       } catch (err) { console.error("[leads] sync company failed:", err); }
// //       try {
// //         if (updated.contact_id) {
// //           const contactPayload: Record<string, unknown> = {};
// //           if (updated.name) {
// //             const [first, ...rest] = updated.name.trim().split(/\s+/);
// //             contactPayload.first_name = first || updated.name;
// //             contactPayload.last_name = rest.join(" ") || null;
// //           }
// //           if (updated.email?.trim()) contactPayload.email = updated.email.trim();
// //           if (updated.phone?.trim()) contactPayload.phone = updated.phone.trim();
// //           if (updated.designation?.trim()) contactPayload.designation = updated.designation.trim();
// //           if (updated.message?.trim()) contactPayload.notes = updated.message.trim();
// //           if (companyId) contactPayload.company_id = companyId;
// //           await apiFetch(`/api/v1/contacts/${updated.contact_id}`, {
// //             method: "PUT", body: JSON.stringify(contactPayload),
// //           });
// //         } else {
// //           await mirrorLeadToContact(updated, companyId);
// //         }
// //       } catch (err) { console.error("[leads] sync contact failed:", err); }
// //       return updated;
// //     },
// //     onSuccess: () => {
// //       toast.success("Lead updated");
// //       setEditingLead(null);
// //       setEditForm(null);
// //       invalidateLeadRelated();
// //       qc.invalidateQueries({ queryKey: ["lead-360"] });
// //       qc.invalidateQueries({ queryKey: ["companies-lite"] });
// //     },
// //     onError: (err) => {
// //       toast.error(err instanceof Error ? err.message : "Failed to update lead");
// //     },
// //   });

// //   const deleteLead = useMutation({
// //     mutationFn: (id: number) =>
// //       apiFetch<{ message: string }>(`/api/v1/leads/${id}`, { method: "DELETE" }),
// //     onSuccess: () => {
// //       toast.success("Lead deleted");
// //       setDeleteConfirmOpen(false);
// //       setEditingLead(null);
// //       setEditForm(null);
// //       qc.invalidateQueries({ queryKey: ["leads"] });
// //       qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
// //       qc.invalidateQueries({ queryKey: ["kpi"] });
// //     },
// //     onError: (err) => {
// //       toast.error(err instanceof Error ? err.message : "Failed to delete lead");
// //     },
// //   });

// //   const assignLead = useMutation({
// //     mutationFn: ({ id, assigned_to }: { id: number; assigned_to: number | null }) =>
// //       apiFetch(`/api/v1/leads/${id}`, {
// //         method: "PUT",
// //         body: JSON.stringify({ assigned_to }),
// //       }),
// //     onSuccess: () => {
// //       toast.success("Lead assigned");
// //       qc.invalidateQueries({ queryKey: ["leads"] });
// //     },
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to assign lead"),
// //   });

// //   const importLeads = useMutation({
// //     mutationFn: (file: File) => {
// //       const formData = new FormData();
// //       formData.append("file", file);
// //       return apiUpload<ImportLeadsResult>("/api/v1/leads/import", formData);
// //     },
// //     onSuccess: (result) => {
// //       setImportResult(result);
// //       setImportResultOpen(true);
// //       invalidateLeadRelated();
// //       qc.invalidateQueries({ queryKey: ["companies-lite"] });
// //     },
// //     onError: (err) => {
// //       toast.error(err instanceof Error ? err.message : "Failed to import leads");
// //     },
// //   });

// //   const exportLeads = useMutation({
// //     mutationFn: () => {
// //       const params = new URLSearchParams();
// //       if (statusFilter !== "all") params.append("status", statusFilter);
// //       const query = params.toString();
// //       const filename = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
// //       return apiDownload(`/api/v1/leads/export${query ? `?${query}` : ""}`, filename);
// //     },
// //     onSuccess: () => toast.success("Export downloaded"),
// //     onError: (err) =>
// //       toast.error(err instanceof Error ? err.message : "Failed to export leads"),
// //   });

// //   const openEditDialog = (lead: Lead) => {
// //     if (!canWrite) return;
// //     setEditingLead(lead);
// //     setEditForm(toUpdatePayload(lead));
// //   };

// //   const openViewDialog = async (lead: Lead) => {
// //     setViewingLead(resolveLead(lead));
// //     setViewLoading(true);
// //     const full = await fetchLeadDetail(lead);
// //     setViewingLead((cur) => (cur && cur.id === lead.id ? full : cur));
// //     setViewLoading(false);
// //   };

// //   const openEditFromRow = async (lead: Lead) => {
// //     if (!canWrite) return;
// //     const full = await fetchLeadDetail(lead);
// //     openEditDialog(full);
// //   };

// //   const closeEditDialog = () => {
// //     setEditingLead(null);
// //     setEditForm(null);
// //   };

// //   const handleUpdateSubmit = (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!canWrite || !editingLead || !editForm) return;
// //     updateLead.mutate({
// //       id: editingLead.id,
// //       payload: editForm,
// //       customFields: editingLead.custom_fields,
// //     });
// //   };

// //   const handleDeleteConfirmed = () => {
// //     if (!canWrite || !editingLead) return;
// //     deleteLead.mutate(editingLead.id);
// //   };

// //   const handleImportClick = () => { fileInputRef.current?.click(); };
// //   const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;
// //     importLeads.mutate(file);
// //     e.target.value = "";
// //   };

// //   const pageItems = leadsData?.items ?? [];
// //   const items = loadAllMode ? (allLeadsItems ?? []) : pageItems;
// //   const meta = leadsData?.meta;

// //   const activeFilterCount =
// //     (statusFilter !== "all" ? 1 : 0) +
// //     (priorityFilter !== "all" ? 1 : 0) +
// //     (dateFrom ? 1 : 0) +
// //     (dateTo ? 1 : 0);

// //   const clearFilters = () => {
// //     setStatusFilter("all");
// //     setPriorityFilter("all");
// //     setDateFrom("");
// //     setDateTo("");
// //     setPage(0);
// //   };

// //   const totalFiltered = loadAllMode ? items.length : meta?.total_items ?? items.length;
// //   const totalPages = meta?.total_pages ?? 1;
// //   const safePage = meta?.current_page ? meta.current_page - 1 : 0;
// //   const rangeStart = totalFiltered === 0 ? 0 : safePage * pageSize + 1;
// //   const rangeEnd = Math.min(totalFiltered, (safePage + 1) * pageSize);

// //   const pageNumbers = useMemo(() => {
// //     const maxButtons = 5;
// //     let startP = Math.max(0, safePage - Math.floor(maxButtons / 2));
// //     const endP = Math.min(totalPages, startP + maxButtons);
// //     startP = Math.max(0, endP - maxButtons);
// //     const nums: number[] = [];
// //     for (let i = startP; i < endP; i++) nums.push(i);
// //     return nums;
// //   }, [safePage, totalPages]);

// //   useEffect(() => {
// //     setPage(0);
// //   }, [search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo, pageSize]);

// //   useEffect(() => {
// //     setSelectedIds(new Set());
// //     setLoadAllMode(false);
// //   }, [search, statusFilter, priorityFilter, tenantFilter, dateFrom, dateTo, page, pageSize]);

// //   useEffect(() => {
// //     if (loadAllMode && allLeadsItems && pendingSelectAll.current) {
// //       setSelectedIds(new Set(allLeadsItems.map((l) => l.id)));
// //       pendingSelectAll.current = false;
// //       toast.success(`${allLeadsItems.length} leads selected`);
// //     }
// //   }, [allLeadsItems, loadAllMode]);

// //   const selectedLeads = items.filter((l) => selectedIds.has(l.id));

// //   const handleSelectMenuOpenChange = (o: boolean) => {
// //     if (o && selectedLeads.length > 0) {
// //       setSelectedIds(new Set());
// //       setLoadAllMode(false);
// //       return;
// //     }
// //     setSelectMenuOpen(o);
// //   };

// //   const selectThisPage = () => {
// //     setLoadAllMode(false);
// //     setSelectedIds(new Set(pageItems.map((l) => l.id)));
// //     setSelectMenuOpen(false);
// //   };

// //   const selectAllEntries = () => {
// //     pendingSelectAll.current = true;
// //     setLoadAllMode(true);
// //     setSelectMenuOpen(false);
// //   };


// //   const allSelected =
// //     items.length > 0 && selectedLeads.length === items.length;
// //   const someSelected = selectedLeads.length > 0 && !allSelected;
// //   const allPrioritized =
// //     selectedLeads.length > 0 &&
// //     selectedLeads.every((l) => l.custom_fields?.on_priority);

// //   const toggleOne = (id: number) =>
// //     setSelectedIds((prev) => {
// //       const next = new Set(prev);
// //       if (next.has(id)) next.delete(id);
// //       else next.add(id);
// //       return next;
// //     });
// //   const toggleAll = () =>
// //     setSelectedIds(allSelected ? new Set() : new Set(items.map((l) => l.id)));

// //   const total = isSuperadmin ? items.length : stats?.total ?? items.length;
// //   const colCount = (isSuperadmin ? 9 : isExecutive ? 7 : 8) + (canBulk ? 1 : 0);
// //   const showLoading = isLoading || authLoading || (loadAllMode && loadingAll);

// //   const handleRefresh = () => {
// //     qc.invalidateQueries({ queryKey: ["leads"] });
// //     if (isSuperadmin) qc.invalidateQueries({ queryKey: ["superadmin"] });
// //     toast.success("Refreshed");
// //   };

// //   const pendingPriorityId =
// //     togglePriority.isPending ? togglePriority.variables?.lead.id : null;

// //   return (
// //     <div className="space-y-4 sm:space-y-5">
// //       {/* Header */}
// //       <div className="flex items-start justify-between flex-wrap gap-3">
// //         <div className="flex items-center gap-3 sm:gap-4">
// //           <div className="flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm dark:border dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
// //             <Users className="h-6 w-6 sm:h-7 sm:w-7" />
// //           </div>
// //           <div>
// //             <div className="flex flex-wrap items-center gap-2">
// //               <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Leads</h1>
// //               {isExecutive ? (
// //                 <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium dark:bg-blue-500/15 dark:text-blue-300">
// //                   My Leads
// //                 </span>
// //               ) : (
// //                 <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium dark:bg-slate-800 dark:text-slate-300">
// //                   All Leads
// //                 </span>
// //               )}
// //             </div>
// //             <p className="text-muted-foreground text-sm mt-0.5">
// //               Track and convert your pipeline.
// //             </p>
// //           </div>
// //         </div>

// //         <div className="flex w-full flex-wrap gap-2 sm:w-auto">
// //           <Button variant="outline" className="h-9 rounded-lg border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800" onClick={handleRefresh}>
// //             <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
// //             Refresh
// //           </Button>

// //           {canWrite && (
// //             <>
// //               <input
// //                 ref={fileInputRef}
// //                 type="file"
// //                 accept=".csv"
// //                 className="hidden"
// //                 onChange={handleFileSelected}
// //               />
// //               <Button variant="outline" className="h-9 rounded-lg border-0 bg-violet-600 text-white shadow-sm hover:bg-violet-700 hover:text-white dark:border dark:border-violet-400/50 dark:bg-violet-600/30 dark:hover:bg-violet-600/50" onClick={handleImportClick} disabled={importLeads.isPending}>
// //                 {importLeads.isPending ? (
// //                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
// //                 ) : (
// //                   <Upload className="mr-2 h-4 w-4" />
// //                 )}
// //                 Import
// //               </Button>
// //             </>
// //           )}

// //           <Button variant="outline" onClick={() => setExportOpen(true)} className="h-9 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 dark:hover:text-emerald-200" >
// //             {exportLeads.isPending ? (
// //               <Loader2 className="mr-2 h-4 w-4 animate-spin" />
// //             ) : (
// //               <Download className="mr-2 h-4 w-4" />
// //             )}
// //             Export
// //           </Button>

// //           <ExportLeadsDialog open={exportOpen} onOpenChange={setExportOpen} />

// //           {canWrite && (
// //             <Dialog open={createOpen} onOpenChange={setCreateOpen}>
// //               <DialogTrigger asChild>
// //                 <Button className="h-9 rounded-lg bg-blue-600 text-white shadow-sm hover:bg-blue-700">
// //                   <Plus className="mr-2 h-4 w-4" />
// //                   Create Lead
// //                 </Button>
// //               </DialogTrigger>
// //               <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
// //                 <form onSubmit={handleCreateSubmit}>
// //                   <DialogHeader>
// //                     <DialogTitle>Create Lead</DialogTitle>
// //                     <DialogDescription>
// //                       Add a new lead manually. A company is created automatically if a company name is provided, and a contact is created if an email is provided.
// //                     </DialogDescription>
// //                   </DialogHeader>

// //                   <div className="grid gap-4 py-4">
// //                     <div className="grid gap-2">
// //                       <Label htmlFor="name">Name</Label>
// //                       <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" />
// //                     </div>

// //                     <div className="grid gap-2">
// //                       <Label htmlFor="email">Email</Label>
// //                       <Input id="email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="jane@example.com" />
// //                     </div>

// //                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="phone">Phone</Label>
// //                         <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="9876543210" />
// //                       </div>
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="company">Company</Label>
// //                         <Input id="company" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Acme Inc." />
// //                       </div>
// //                     </div>

// //                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="industry">Industry</Label>
// //                         <Input id="industry" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} placeholder="e.g. IT" />
// //                       </div>
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="city">City</Label>
// //                         <Input id="city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder="e.g. Noida" />
// //                       </div>
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="country">Country</Label>
// //                         <Input id="country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} placeholder="e.g. India" />
// //                       </div>
// //                     </div>

// //                     <div className="grid gap-2">
// //                       <Label htmlFor="designation">Designation</Label>
// //                       <Input id="designation" value={form.designation} onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))} placeholder="e.g. Marketing Manager" />
// //                     </div>

// //                     <div className="grid gap-2">
// //                       <Label htmlFor="message">Message</Label>
// //                       <Textarea id="message" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Interested in..." rows={3} />
// //                     </div>

// //                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="source">Source</Label>
// //                         <Input id="source" value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))} placeholder="manual" />
// //                       </div>
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="priority">Priority</Label>
// //                         <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
// //                           <SelectTrigger id="priority"><SelectValue placeholder="Priority" /></SelectTrigger>
// //                           <SelectContent>
// //                             <SelectItem value="low">Low</SelectItem>
// //                             <SelectItem value="medium">Medium</SelectItem>
// //                             <SelectItem value="high">High</SelectItem>
// //                             <SelectItem value="urgent">Urgent</SelectItem>
// //                           </SelectContent>
// //                         </Select>
// //                       </div>
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="value">Value (₹)</Label>
// //                         <Input id="value" type="text" inputMode="decimal" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: sanitizeNumericInput(e.target.value) }))} placeholder="0" />
// //                       </div>
// //                     </div>

// //                     {isAdminOrManager && (
// //                       <div className="grid gap-2">
// //                         <Label htmlFor="assigned_to">Assign To</Label>
// //                         <Select value={form.assigned_to || "__self__"} onValueChange={(v) => setForm((f) => ({ ...f, assigned_to: v === "__self__" ? "" : v }))}>
// //                           <SelectTrigger id="assigned_to"><SelectValue placeholder="Assign to me (default)" /></SelectTrigger>
// //                           <SelectContent>
// //                             <SelectItem value="__self__">— Assign to me —</SelectItem>
// //                             {users.map((u: any) => (
// //                               <SelectItem key={u.id} value={String(u.id)}>
// //                                 {u.full_name || u.email} · {u.role}
// //                               </SelectItem>
// //                             ))}
// //                           </SelectContent>
// //                         </Select>
// //                       </div>
// //                     )}
// //                   </div>

// //                   <DialogFooter>
// //                     <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
// //                     <Button type="submit" disabled={createLead.isPending}>
// //                       {createLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
// //                       Create Lead
// //                     </Button>
// //                   </DialogFooter>
// //                 </form>
// //               </DialogContent>
// //             </Dialog>
// //           )}
// //         </div>
// //       </div>

// //             {/* Stats Cards */}
// //       {stats && !isSuperadmin && (
// //         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
// //           <StatCard 
// //             label="Total" 
// //             value={stats.total} 
// //             icon={Users} 
// //             tone="blue" 
// //             onClick={() => { setStatusFilter("all"); setPage(0); }} 
// //           />
// //           <StatCard 
// //             label="New" 
// //             value={stats.new} 
// //             icon={Plus} 
// //             tone="teal" 
// //             onClick={() => { setStatusFilter("new"); setPage(0); }} 
// //           />
// //           <StatCard 
// //             label="Contacted" 
// //             value={stats.contacted} 
// //             icon={MessageSquare} 
// //             tone="orange" 
// //             onClick={() => { setStatusFilter("contacted"); setPage(0); }} 
// //           />
// //           <StatCard 
// //             label="Qualified" 
// //             value={stats.qualified} 
// //             icon={Star} 
// //             tone="violet" 
// //             onClick={() => { setStatusFilter("qualified"); setPage(0); }} 
// //           />
// //           <StatCard 
// //             label="Won" 
// //             value={stats.won} 
// //             icon={Trophy} 
// //             tone="green" 
// //             onClick={() => { setStatusFilter("won"); setPage(0); }} 
// //           />
// //           <StatCard 
// //             label="Lost" 
// //             value={stats.lost} 
// //             icon={X} 
// //             tone="red" 
// //             onClick={() => { setStatusFilter("lost"); setPage(0); }} 
// //           />
// //         </div>
// //       )}

// //       {/* Filters + Table */}
// //       <Card className="rounded-2xl border-slate-200/70 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
// //         <CardContent className="p-3 sm:p-4">
// //           <div className="flex gap-3 flex-wrap mb-4">
// //             <div className="relative w-full min-w-0 sm:min-w-64 sm:flex-1">
// //               <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //               <Input
// //                 placeholder="Search name, email, phone..."
// //                 value={search}
// //                 onChange={(e) => setSearch(e.target.value)}
// //                 className="h-9 rounded-lg border-slate-200 bg-slate-50/60 pl-9 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
// //               />
// //             </div>

// //             {canBulk && (
// //               <DropdownMenu>
// //                 <DropdownMenuTrigger asChild>
// //                   <Button
// //                     variant="outline"
// //                     className="h-10 gap-2 rounded-xl border-slate-200 bg-white px-4 font-medium text-slate-800 shadow-sm hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800"
// //                     disabled={selectedLeads.length === 0 || bulkAction.isPending}
// //                   >
// //                     {bulkAction.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
// //                     Actions
// //                     {selectedLeads.length > 0 && (
// //                       <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
// //                         {selectedLeads.length}
// //                       </span>
// //                     )}
// //                     <ChevronDown className="h-4 w-4" />
// //                   </Button>
// //                 </DropdownMenuTrigger>
// //                 <DropdownMenuContent align="start" className="w-52">
// //                   <DropdownMenuSub>
// //                     <DropdownMenuSubTrigger>
// //                       <RefreshCw className="mr-2 h-4 w-4" /> Status Change
// //                     </DropdownMenuSubTrigger>
// //                     <DropdownMenuSubContent>
// //                       {STATUS_OPTIONS.map((s) => (
// //                         <DropdownMenuItem
// //                           key={s.value}
// //                           onClick={() =>
// //                             bulkAction.mutate({ kind: "status", leads: selectedLeads, value: s.value })
// //                           }
// //                         >
// //                           {leadLabels[s.value] || s.label}
// //                         </DropdownMenuItem>
// //                       ))}
// //                     </DropdownMenuSubContent>
// //                   </DropdownMenuSub>

// //                   {canAssign && (
// //                     <DropdownMenuSub>
// //                       <DropdownMenuSubTrigger>
// //                         <UserPlus className="mr-2 h-4 w-4" /> Assign To
// //                       </DropdownMenuSubTrigger>
// //                       <DropdownMenuSubContent className="max-h-64 overflow-y-auto">
// //                         {assignableUsers.length === 0 && (
// //                           <DropdownMenuItem disabled>No team members</DropdownMenuItem>
// //                         )}
// //                         {assignableUsers.map((u: any) => (
// //                           <DropdownMenuItem
// //                             key={u.id}
// //                             onClick={() =>
// //                               bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: Number(u.id) })
// //                             }
// //                           >
// //                             {u.full_name || u.email}
// //                             {u.role && <span className="text-xs text-muted-foreground ml-2">{u.role}</span>}
// //                           </DropdownMenuItem>
// //                         ))}
// //                         <DropdownMenuSeparator />
// //                         <DropdownMenuItem
// //                           className="text-destructive"
// //                           onClick={() =>
// //                             bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: null })
// //                           }
// //                         >
// //                           Unassign
// //                         </DropdownMenuItem>
// //                       </DropdownMenuSubContent>
// //                     </DropdownMenuSub>
// //                   )}

// //                   <DropdownMenuItem
// //                     onClick={() =>
// //                       bulkAction.mutate({ kind: "priority", leads: selectedLeads, value: !allPrioritized })
// //                     }
// //                   >
// //                     <Star className="mr-2 h-4 w-4" />
// //                     {allPrioritized ? "Remove Priority" : "OnPriority"}
// //                   </DropdownMenuItem>
// //                 </DropdownMenuContent>
// //               </DropdownMenu>
// //             )}

// //             {isSuperadmin && (
// //               <Select value={tenantFilter} onValueChange={(v) => setTenantFilter(v)}>
// //                 <SelectTrigger className="h-9 w-full rounded-lg border-slate-200 bg-white sm:w-48 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
// //                   <span className="flex items-center gap-2">
// //                     <Building2 className="h-4 w-4 text-slate-500 dark:text-slate-300" />
// //                     <SelectValue placeholder="Tenant" />
// //                   </span>
// //                 </SelectTrigger>
// //                 <SelectContent>
// //                   <SelectItem value="all">All tenants</SelectItem>
// //                   {tenants?.map((t) => (
// //                     <SelectItem key={t.id} value={String(t.id)}>{tenantLabel(t)}</SelectItem>
// //                   ))}
// //                 </SelectContent>
// //               </Select>
// //             )}

// //             <Button
// //               className="relative h-9 rounded-lg bg-blue-600 px-4 text-white shadow-sm hover:bg-blue-700 dark:border dark:border-violet-500 dark:bg-slate-900/80 dark:shadow-[0_0_0_3px_rgba(139,92,246,0.22)] dark:hover:bg-slate-800"
// //               onClick={() => setFiltersOpen((o) => !o)}
// //             >
// //               <Filter className="mr-2 h-4 w-4" />
// //               Filter
// //               <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
// //               {activeFilterCount > 0 && (
// //                 <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
// //                   {activeFilterCount}
// //                 </span>
// //               )}
// //             </Button>
// //           </div>

// //           {filtersOpen && (
// //             <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white shadow-sm dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-950/80">
// //               <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 px-4 py-3.5 sm:px-5 dark:border-slate-800">
// //                 <div className="flex items-center gap-3">
// //                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
// //                     <SlidersHorizontal className="h-4 w-4" />
// //                   </div>
// //                   <div>
// //                     <div className="text-sm font-semibold text-slate-900 dark:text-white">Filters</div>
// //                     <div className="text-xs text-muted-foreground">
// //                       Narrow down leads by status, priority and created date
// //                     </div>
// //                   </div>
// //                 </div>
// //                 <Button
// //                   variant="ghost"
// //                   size="icon"
// //                   className="h-7 w-7 shrink-0 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
// //                   aria-label="Close filters"
// //                   onClick={() => setFiltersOpen(false)}
// //                 >
// //                   <X className="h-4 w-4" />
// //                 </Button>
// //               </div>

// //               <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
// //                 <FilterField icon={CircleDot} label="Status">
// //                   <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
// //                     <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Status" /></SelectTrigger>
// //                     <SelectContent>
// //                       <SelectItem value="all">All statuses</SelectItem>
// //                       {STATUS_OPTIONS.map((s) => (
// //                         <SelectItem key={s.value} value={s.value}>{leadLabels[s.value] || s.label}</SelectItem>
// //                       ))}
// //                     </SelectContent>
// //                   </Select>
// //                 </FilterField>

// //                 <FilterField icon={Flag} label="Priority">
// //                   <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v)}>
// //                     <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Priority" /></SelectTrigger>
// //                     <SelectContent>
// //                       <SelectItem value="all">All priorities</SelectItem>
// //                       <SelectItem value="low">Low</SelectItem>
// //                       <SelectItem value="medium">Medium</SelectItem>
// //                       <SelectItem value="high">High</SelectItem>
// //                       <SelectItem value="urgent">Urgent</SelectItem>
// //                     </SelectContent>
// //                   </Select>
// //                 </FilterField>

// //                 <FilterField icon={CalendarDays} label="Created from" htmlFor="date-from">
// //                   <Input
// //                     id="date-from"
// //                     type="date"
// //                     className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
// //                     value={dateFrom}
// //                     max={dateTo || undefined}
// //                     onChange={(e) => setDateFrom(e.target.value)}
// //                   />
// //                 </FilterField>

// //                 <FilterField icon={CalendarDays} label="Created to" htmlFor="date-to">
// //                   <Input
// //                     id="date-to"
// //                     type="date"
// //                     className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
// //                     value={dateTo}
// //                     min={dateFrom || undefined}
// //                     onChange={(e) => setDateTo(e.target.value)}
// //                   />
// //                 </FilterField>
// //               </div>

// //               <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 bg-slate-50/60 px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-900/40">
// //                 <span className="text-xs text-muted-foreground">
// //                   <span className="font-semibold text-slate-700 dark:text-slate-200">{totalFiltered}</span> leads match
// //                 </span>
// //                 {activeFilterCount > 0 && (
// //                   <Button
// //                     variant="outline"
// //                     size="sm"
// //                     className="h-7 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
// //                     onClick={clearFilters}
// //                   >
// //                     <X className="mr-1 h-3.5 w-3.5" /> Clear filters
// //                   </Button>
// //                 )}
// //               </div>
// //             </div>
// //           )}

// //           {loadAllMode && !loadingAll && (
// //             <div className="mb-3 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
// //               <span>All <b>{items.length}</b> leads loaded in one table.</span>
// //               <Button
// //                 variant="ghost"
// //                 size="sm"
// //                 className="h-7"
// //                 onClick={() => { setLoadAllMode(false); setSelectedIds(new Set()); }}
// //               >
// //                 Back to pages
// //               </Button>
// //             </div>
// //           )}

// //           <div className={`rounded-xl border border-slate-200/70 overflow-hidden dark:border-slate-800 ${loadAllMode ? "max-h-[65vh] overflow-y-auto" : ""}`}>
// //             <Table className="min-w-225">
// //               <TableHeader>
// //                 <TableRow className="bg-slate-50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900/60">
// //                   {canBulk && (
// //                     <TableHead className="w-10 text-left">
// //                       <Popover open={selectMenuOpen} onOpenChange={handleSelectMenuOpenChange}>
// //                         <PopoverTrigger asChild>
// //                           <span className="inline-flex">
// //                             <input
// //                               type="checkbox"
// //                               className="h-4 w-4 accent-primary cursor-pointer"
// //                               checked={allSelected}
// //                               ref={(el) => { if (el) el.indeterminate = someSelected; }}
// //                               onChange={() => { }}
// //                               aria-label="Select leads"
// //                             />
// //                           </span>
// //                         </PopoverTrigger>
// //                         <PopoverContent
// //                           align="start"
// //                           className="w-72 rounded-xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
// //                         >
// //                           <button
// //                             type="button"
// //                             onClick={selectThisPage}
// //                             className="block w-full rounded-t-xl px-4 pt-4 pb-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
// //                           >
// //                             <div className="text-sm font-semibold text-slate-900 dark:text-white">Select entries on this page</div>
// //                             <div className="mt-0.5 text-xs text-muted-foreground">Select only the currently displayed leads</div>
// //                           </button>
// //                           <button
// //                             type="button"
// //                             onClick={selectAllEntries}
// //                             className="block w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
// //                           >
// //                             <div className="text-sm font-semibold text-slate-900 dark:text-white">Select all entries</div>
// //                             <div className="mt-0.5 text-xs text-muted-foreground">Load all leads into one scrollable table</div>
// //                           </button>
// //                           <div className="flex justify-end border-t border-slate-200 px-4 py-3 dark:border-slate-700">
// //                             <Button variant="outline" size="sm" className="rounded-full" onClick={() => setSelectMenuOpen(false)}>
// //                               Cancel
// //                             </Button>
// //                           </div>
// //                         </PopoverContent>
// //                       </Popover>
// //                     </TableHead>
// //                   )}
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Name</TableHead>
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Contact</TableHead>
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Status</TableHead>
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Priority</TableHead>
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Value</TableHead>
// //                   <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Source</TableHead>
// //                   {!isExecutive && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Assigned To</TableHead>}
// //                   {isSuperadmin && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">Tenant</TableHead>}
// //                   {canWrite && <TableHead className="w-32 text-left font-medium text-slate-500 dark:text-slate-300">Actions</TableHead>}
// //                 </TableRow>
// //               </TableHeader>
// //               <TableBody>
// //                 {showLoading && (
// //                   <TableRow>
// //                     <TableCell colSpan={colCount} className="text-center py-10">
// //                       <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
// //                     </TableCell>
// //                   </TableRow>
// //                 )}

// //                 {error && (
// //                   <TableRow>
// //                     <TableCell colSpan={colCount} className="text-center py-10">
// //                       <div className="text-red-600">
// //                         <p className="font-semibold">Error loading leads</p>
// //                         <p className="text-sm mt-1">{String(error)}</p>
// //                       </div>
// //                     </TableCell>
// //                   </TableRow>
// //                 )}

// //                 {!showLoading && !error && items.length === 0 && (
// //                   <TableRow>
// //                     <TableCell colSpan={colCount} className="text-center py-16">
// //                       <Users className="h-9 w-10 mx-auto text-muted-foreground mb-2" />
// //                       <p className="text-sm text-muted-foreground">No leads found.</p>
// //                     </TableCell>
// //                   </TableRow>
// //                 )}

// //                 {!showLoading && !error && items.map((lead) => {
// //                   const amount = getLeadAmount(lead);
// //                   const assigneeName = getUserDisplayName(lead.assigned_to, users);
// //                   const assigneeUser = lead.assigned_to
// //                     ? userDirectory.find((x) => String(x.id) === String(lead.assigned_to)) ?? null
// //                     : null;
// //                   const isPrioritized = Boolean(lead.custom_fields?.on_priority);
// //                   return (
// //                     <TableRow
// //                       key={lead.id}
// //                       className={`cursor-pointer border-slate-100 transition-colors hover:bg-blue-50/40 dark:border-slate-800/80 dark:hover:bg-slate-800/40 ${selectedIds.has(lead.id) ? "bg-blue-50/60 dark:bg-blue-500/10" : ""}`}
// //                       onClick={() => setView360Id(lead.id)}
// //                     >
// //                       {canBulk && (
// //                         <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
// //                           <input
// //                             type="checkbox"
// //                             className="h-4 w-4 accent-primary cursor-pointer"
// //                             checked={selectedIds.has(lead.id)}
// //                             onChange={() => toggleOne(lead.id)}
// //                             aria-label={`Select ${lead.name ?? "lead"}`}
// //                           />
// //                         </TableCell>
// //                       )}
// //                       <TableCell className="text-left">
// //                         <div className="flex items-center justify-start gap-3">
// //                           <div
// //                             className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColors[lead.id % avatarColors.length]}`}
// //                           >
// //                             {getInitials(lead.name, lead.email)}
// //                           </div>
// //                           <div className="min-w-0 text-left">
// //                             <div className="font-medium text-slate-800 dark:text-white">{lead.name || "—"}</div>
// //                             {(lead.company || lead.company_name) && (
// //                               <div className="text-xs text-muted-foreground">{lead.company || lead.company_name}</div>
// //                             )}
// //                           </div>
// //                         </div>
// //                       </TableCell>
// //                       <TableCell className="text-left">
// //                         <div className="flex items-center justify-start gap-1.5 text-sm text-slate-700 dark:text-slate-200">
// //                           <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
// //                           {lead.email || "—"}
// //                         </div>
// //                         {lead.phone && (
// //                           <div className="mt-0.5 flex items-center justify-start gap-1.5 text-xs text-muted-foreground">
// //                             <Phone className="h-3 w-3 shrink-0 text-slate-400" />
// //                             {lead.phone}
// //                           </div>
// //                         )}
// //                       </TableCell>

// //                       {/* ⭐ STATUS — clickable dropdown */}
// //                       <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
// //                         {canQuickAct ? (
// //                           <DropdownMenu>
// //                             <DropdownMenuTrigger asChild>
// //                               <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change status">
// //                                 <StatusBadge status={lead.status} customLabel={leadLabels[lead.status]} />
// //                               </button>
// //                             </DropdownMenuTrigger>
// //                             <DropdownMenuContent align="start" className={PILL_MENU}>
// //                               {STATUS_OPTIONS.map((s) => (
// //                                 <DropdownMenuItem
// //                                   key={s.value}
// //                                   onClick={() => {
// //                                     if (lead.status !== s.value)
// //                                       changeStatus.mutate({ id: lead.id, status: s.value });
// //                                   }}
// //                                   className={PILL_ITEM}
// //                                 >
// //                                   <MenuPill kind="status" value={s.value} label={leadLabels[s.value] || s.label} />
// //                                   {lead.status === s.value && <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />}
// //                                 </DropdownMenuItem>
// //                               ))}
                              
// //                               <DropdownMenuSeparator />
                              
// //                               {/* ⭐ EDIT/RENAME STATUS BUTTON */}
// //                               <DropdownMenuItem 
// //                                 className="text-blue-600 font-medium cursor-pointer"
// //                                 onClick={(e) => {
// //                                   e.preventDefault();
// //                                   const currentLabel = leadLabels[lead.status] || statusLabel(lead.status);
// //                                   const newName = prompt(`Rename "${currentLabel}" globally for all leads:`, currentLabel);
// //                                   if (newName && newName.trim() !== "" && newName !== currentLabel) {
// //                                     updateStatusLabel.mutate({ module: "lead", statusKey: lead.status, customName: newName.trim() });
// //                                   }
// //                                 }}
// //                               >
// //                                 <Pencil className="mr-2 h-4 w-4" /> Rename Status
// //                               </DropdownMenuItem>
// //                             </DropdownMenuContent>
// //                           </DropdownMenu>
// //                         ) : (
// //                           <StatusBadge status={lead.status} customLabel={leadLabels[lead.status]} />
// //                         )}
// //                       </TableCell>

// //                       {/* ⭐ PRIORITY — clickable dropdown */}
// //                       <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
// //                         {canQuickAct ? (
// //                           <DropdownMenu>
// //                             <DropdownMenuTrigger asChild>
// //                               <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change priority">
// //                                 <PriorityBadge priority={lead.priority} />
// //                               </button>
// //                             </DropdownMenuTrigger>
// //                             <DropdownMenuContent align="start" className={PILL_MENU}>
// //                               {PRIORITY_OPTIONS.map((o) => (
// //                                 <DropdownMenuItem
// //                                   key={o.value}
// //                                   onClick={() => {
// //                                     if (lead.priority !== o.value)
// //                                       changePriority.mutate({ id: lead.id, priority: o.value });
// //                                   }}
// //                                   className={PILL_ITEM}
// //                                 >
// //                                   <MenuPill kind="priority" value={o.value} label={o.label} />
// //                                   {lead.priority === o.value && <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />}
// //                                 </DropdownMenuItem>
// //                               ))}
// //                             </DropdownMenuContent>
// //                           </DropdownMenu>
// //                         ) : (
// //                           <PriorityBadge priority={lead.priority} />
// //                         )}
// //                       </TableCell>
// //                       <TableCell className="text-left text-sm font-semibold text-slate-800 dark:text-white">
// //                         {amount > 0 ? currencyFormatter.format(amount) : "—"}
// //                       </TableCell>
// //                       <TableCell className="text-left">
// //                         <span
// //                           className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-medium capitalize ${sourceColors[(lead.source || "").toLowerCase()] || "bg-slate-100 text-slate-600"
// //                             }`}
// //                         >
// //                           {lead.source}
// //                         </span>
// //                       </TableCell>

// //                       {/* ⭐ ASSIGNED TO — searchable dropdown */}
// //                       {!isExecutive && (
// //                         <TableCell className="text-left text-sm" onClick={(e) => e.stopPropagation()}>
// //                           {canAssign ? (
// //                             <AssigneeCell
// //                               lead={lead}
// //                               options={assigneeOptions}
// //                               currentUserId={currentUserId}
// //                               assigneeName={assigneeName}
// //                               assignee={assigneeUser}
// //                               onAssign={(id) => assignLead.mutate({ id: lead.id, assigned_to: id })}
// //                             />
// //                           ) : assigneeName || lead.assigned_to ? (
// //                             <div className="flex items-center justify-start gap-2 text-slate-700 dark:text-slate-200">
// //                               <AssigneeAvatar id={lead.assigned_to} name={assigneeName ?? `User #${lead.assigned_to}`} />
// //                               <div className="min-w-0">
// //                                 <div className="font-medium">{assigneeName ?? `User #${lead.assigned_to}`}</div>
// //                                 <AssigneeContact user={assigneeUser} />
// //                               </div>
// //                             </div>
// //                           ) : (
// //                             <span className="text-muted-foreground">—</span>
// //                           )}
// //                         </TableCell>
// //                       )}

// //                       {isSuperadmin && (
// //                         <TableCell className="text-left">
// //                           <span className="inline-block rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
// //                             {(() => {
// //                               const t = tenants?.find((t) => t.id === lead.tenant_id);
// //                               return t ? tenantLabel(t) : lead.tenant_id;
// //                             })()}
// //                           </span>
// //                         </TableCell>
// //                       )}

// //                       {/* ⭐ ACTIONS — only direct buttons, no dropdown */}
// //                       {canWrite && (
// //                         <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
// //                           <div className="flex items-center justify-start gap-1.5">
// //                             {/* View 360° — now a direct button */}
// //                             <Button
// //                               variant="ghost"
// //                               size="icon"
// //                               className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/30 dark:hover:text-blue-200"
// //                               title="View 360°"
// //                               aria-label="View 360°"
// //                               onClick={() => setView360Id(lead.id)}
// //                             >
// //                               <Eye className="h-3.5 w-3.5" />
// //                             </Button>

// //                             {/* Edit — now a direct button */}
// //                             <Button
// //                               variant="ghost"
// //                               size="icon"
// //                               className="h-7 w-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
// //                               title="Edit lead"
// //                               aria-label="Edit lead"
// //                               onClick={() => openEditFromRow(lead)}
// //                             >
// //                               <Pencil className="h-3.5 w-3.5" />
// //                             </Button>

// //                             {canQuickAct && (
// //                               <>
// //                                 {/* Schedule */}
// //                                 <Button
// //                                   variant="ghost"
// //                                   size="icon"
// //                                   className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30 dark:hover:text-indigo-200"
// //                                   title="Schedule activity"
// //                                   aria-label="Schedule activity"
// //                                   onClick={() => openScheduleDialog(lead)}
// //                                 >
// //                                   <CalendarClock className="h-3.5 w-3.5" />
// //                                 </Button>

// //                                 {/* Priority toggle */}
// //                                 <Button
// //                                   variant="ghost"
// //                                   size="icon"
// //                                   className={`h-7 w-7 rounded-lg ${isPrioritized
// //                                     ? "bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 dark:hover:bg-amber-500/30"
// //                                     : "bg-slate-50 hover:bg-amber-50 dark:bg-slate-800 dark:hover:bg-slate-700"
// //                                     }`}
// //                                   title={isPrioritized ? "Remove priority" : "Mark as priority"}
// //                                   aria-label={isPrioritized ? "Remove priority" : "Mark as priority"}
// //                                   disabled={pendingPriorityId === lead.id}
// //                                   onClick={() => togglePriority.mutate({ lead, on: !isPrioritized })}
// //                                 >
// //                                   {pendingPriorityId === lead.id ? (
// //                                     <Loader2 className="h-3.5 w-3.5 animate-spin" />
// //                                   ) : (
// //                                     <Star
// //                                       className={`h-3.5 w-3.5 ${isPrioritized
// //                                         ? "fill-amber-400 text-amber-500"
// //                                         : "text-slate-400"
// //                                         }`}
// //                                     />
// //                                   )}
// //                                 </Button>
// //                               </>
// //                             )}
// //                           </div>
// //                         </TableCell>
// //                       )}
// //                     </TableRow>
// //                   );
// //                 })}
// //               </TableBody>
// //             </Table>
// //           </div>

// //           {totalFiltered > 0 && !loadAllMode && (
// //             <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
// //               {/* LEFT: showing + rows per page */}
// //               <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
// //                 <span>
// //                   Showing{" "}
// //                   <span className="font-semibold text-slate-900 dark:text-white">
// //                     {rangeStart}–{rangeEnd}
// //                   </span>{" "}
// //                   of{" "}
// //                   <span className="font-semibold text-slate-900 dark:text-white">{totalFiltered}</span>{" "}
// //                   leads
// //                 </span>

// //                 <span className="hidden h-4 w-px bg-slate-300 dark:bg-slate-700 sm:block" />

// //                 <div className="flex items-center gap-2">
// //                   <span>Rows per page</span>
// //                   <Select
// //                     value={String(pageSize)}
// //                     onValueChange={(v) => {
// //                       setPageSize(Number(v));
// //                       setPage(0);
// //                     }}
// //                   >
// //                     <SelectTrigger className="h-9 w-24 rounded-xl border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
// //                       <SelectValue />
// //                     </SelectTrigger>
// //                     <SelectContent>
// //                       {PAGE_SIZE_OPTIONS.map((n) => (
// //                         <SelectItem key={n} value={String(n)}>{n}</SelectItem>
// //                       ))}
// //                     </SelectContent>
// //                   </Select>
// //                 </div>
// //               </div>

// //               {/* RIGHT: Prev  1 2  Next */}
// //               <div className="flex items-center gap-1.5">
// //                 <Button
// //                   variant="outline"
// //                   className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-700 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
// //                   disabled={safePage === 0}
// //                   onClick={() => setPage(safePage - 1)}
// //                 >
// //                   <ChevronLeft className="h-4 w-4" />
// //                   Prev
// //                 </Button>

// //                 {pageNumbers.map((p) => (
// //                   <Button
// //                     key={p}
// //                     variant="outline"
// //                     className={`h-9 w-9 rounded-xl p-0 font-medium shadow-none ${p === safePage
// //                       ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
// //                       : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
// //                       }`}
// //                     onClick={() => setPage(p)}
// //                   >
// //                     {p + 1}
// //                   </Button>
// //                 ))}

// //                 <Button
// //                   variant="outline"
// //                   className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-900 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
// //                   disabled={safePage + 1 >= totalPages}
// //                   onClick={() => setPage(safePage + 1)}
// //                 >
// //                   Next
// //                   <ChevronRight className="h-4 w-4" />
// //                 </Button>
// //               </div>
// //             </div>
// //           )}
// //         </CardContent>
// //       </Card>

// //       {/* View Lead Dialog */}
// //       <Dialog open={!!viewingLead} onOpenChange={(open) => { if (!open) setViewingLead(null); }}>
// //         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
// //           {viewingLead && (
// //             <>
// //               <DialogHeader>
// //                 <DialogTitle className="flex items-center gap-2">
// //                   {viewingLead.name || "Lead"}
// //                   {viewLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
// //                 </DialogTitle>
// //                 <DialogDescription>
// //                   {[viewingLead.designation, viewingLead.company].filter(Boolean).join(" · ") || "Lead details"}
// //                 </DialogDescription>
// //               </DialogHeader>

// //               <div className="flex gap-2">
// //                 <Badge className={`${statusColors[viewingLead.status] || "bg-gray-100 text-gray-700"} border-0`}>
// //                   {leadLabels[viewingLead.status] || statusLabel(viewingLead.status)}
// //                 </Badge>
// //                 <Badge className={`${priorityColors[viewingLead.priority] || "bg-gray-100 text-gray-700"} border-0 capitalize`}>
// //                   {viewingLead.priority || "—"}
// //                 </Badge>
// //               </div>

// //               <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-2">
// //                 <DetailRow label="Email" value={viewingLead.email} />
// //                 <DetailRow label="Phone" value={viewingLead.phone} />
// //                 <DetailRow label="Company" value={viewingLead.company} />
// //                 <DetailRow label="Designation" value={viewingLead.designation} />
// //                 <DetailRow label="Industry" value={getExtra(viewingLead, "industry")} />
// //                 <DetailRow
// //                   label="Location"
// //                   value={[getExtra(viewingLead, "city"), getExtra(viewingLead, "country")].filter(Boolean).join(", ")}
// //                 />
// //                 <DetailRow label="Source" value={viewingLead.source} />
// //                 <DetailRow
// //                   label="Value"
// //                   value={getLeadAmount(viewingLead) > 0 ? currencyFormatter.format(getLeadAmount(viewingLead)) : null}
// //                 />
// //                 {viewingLead.assigned_to && (
// //                   <DetailRow
// //                     label="Assigned To"
// //                     value={
// //                       getUserDisplayName(viewingLead.assigned_to, users) ||
// //                       `User #${viewingLead.assigned_to}`
// //                     }
// //                   />
// //                 )}
// //                 <DetailRow
// //                   label="Created"
// //                   value={new Date(viewingLead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
// //                 />
// //                 <div className="col-span-2">
// //                   <DetailRow label="Message" value={viewingLead.message} />
// //                 </div>
// //               </div>

// //               <DialogFooter>
// //                 <Button variant="outline" onClick={() => setViewingLead(null)}>Close</Button>
// //                 {canWrite && (
// //                   <Button
// //                     disabled={viewLoading}
// //                     onClick={() => {
// //                       const lead = viewingLead;
// //                       setViewingLead(null);
// //                       openEditDialog(lead);
// //                     }}
// //                   >
// //                     <Pencil className="mr-2 h-4 w-4" /> Edit
// //                   </Button>
// //                 )}
// //               </DialogFooter>
// //             </>
// //           )}
// //         </DialogContent>
// //       </Dialog>

// //       {/* Edit Lead Dialog */}
// //       <Dialog open={!!editingLead} onOpenChange={(open) => { if (!open) closeEditDialog(); }}>
// //         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
// //           {editingLead && editForm && (
// //             <form onSubmit={handleUpdateSubmit}>
// //               <DialogHeader><DialogTitle>Edit Lead</DialogTitle></DialogHeader>
// //               <div className="grid gap-4 py-4">
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="edit-name">Name</Label>
// //                   <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm((f) => f && { ...f, name: e.target.value })} placeholder="Jane Doe" />
// //                 </div>
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="edit-email">Email</Label>
// //                   <Input id="edit-email" type="email" value={editForm.email} onChange={(e) => setEditForm((f) => f && { ...f, email: e.target.value })} placeholder="jane@example.com" />
// //                 </div>
// //                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-phone">Phone</Label>
// //                     <Input id="edit-phone" value={editForm.phone} onChange={(e) => setEditForm((f) => f && { ...f, phone: e.target.value })} placeholder="9876543210" />
// //                   </div>
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-company">Company</Label>
// //                     <Input id="edit-company" value={editForm.company} onChange={(e) => setEditForm((f) => f && { ...f, company: e.target.value })} placeholder="Acme Inc." />
// //                   </div>
// //                 </div>
// //                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-industry">Industry</Label>
// //                     <Input id="edit-industry" value={editForm.industry} onChange={(e) => setEditForm((f) => f && { ...f, industry: e.target.value })} placeholder="e.g. IT" />
// //                   </div>
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-city">City</Label>
// //                     <Input id="edit-city" value={editForm.city} onChange={(e) => setEditForm((f) => f && { ...f, city: e.target.value })} placeholder="e.g. Noida" />
// //                   </div>
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-country">Country</Label>
// //                     <Input id="edit-country" value={editForm.country} onChange={(e) => setEditForm((f) => f && { ...f, country: e.target.value })} placeholder="e.g. India" />
// //                   </div>
// //                 </div>
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="edit-designation">Designation</Label>
// //                   <Input id="edit-designation" value={editForm.designation} onChange={(e) => setEditForm((f) => f && { ...f, designation: e.target.value })} placeholder="e.g. Marketing Manager" />
// //                 </div>
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="edit-message">Message</Label>
// //                   <Textarea id="edit-message" value={editForm.message} onChange={(e) => setEditForm((f) => f && { ...f, message: e.target.value })} rows={3} />
// //                 </div>
// //                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-status">Status</Label>
// //                     <Select value={editForm.status} onValueChange={(v) => setEditForm((f) => f && { ...f, status: v })}>
// //                       <SelectTrigger id="edit-status"><SelectValue placeholder="Status" /></SelectTrigger>
// //                       <SelectContent>
// //                         {STATUS_OPTIONS.map((s) => (
// //                           <SelectItem key={s.value} value={s.value}>{leadLabels[s.value] || s.label}</SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-priority">Priority</Label>
// //                     <Select value={editForm.priority} onValueChange={(v) => setEditForm((f) => f && { ...f, priority: v })}>
// //                       <SelectTrigger id="edit-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
// //                       <SelectContent>
// //                         <SelectItem value="low">Low</SelectItem>
// //                         <SelectItem value="medium">Medium</SelectItem>
// //                         <SelectItem value="high">High</SelectItem>
// //                         <SelectItem value="urgent">Urgent</SelectItem>
// //                       </SelectContent>
// //                     </Select>
// //                   </div>
// //                   <div className="grid gap-2">
// //                     <Label htmlFor="edit-value">Value (₹)</Label>
// //                     <Input id="edit-value" type="text" inputMode="decimal" value={editForm.value} onChange={(e) => setEditForm((f) => f && { ...f, value: sanitizeNumericInput(e.target.value) })} placeholder="0" />
// //                   </div>
// //                 </div>
// //               </div>

// //               <DialogFooter className="flex items-center justify-between sm:justify-between">
// //                 <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
// //                   <AlertDialogTrigger asChild>
// //                     <Button type="button" variant="destructive" size="sm">
// //                       <Trash2 className="mr-2 h-4 w-4" /> Delete
// //                     </Button>
// //                   </AlertDialogTrigger>
// //                   <AlertDialogContent>
// //                     <AlertDialogHeader>
// //                       <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
// //                       <AlertDialogDescription>
// //                         This will permanently delete {editingLead.name || "this lead"}. This action cannot be undone.
// //                       </AlertDialogDescription>
// //                     </AlertDialogHeader>
// //                     <AlertDialogFooter>
// //                       <AlertDialogCancel>Cancel</AlertDialogCancel>
// //                       <AlertDialogAction onClick={handleDeleteConfirmed} disabled={deleteLead.isPending} className="bg-red-600 hover:bg-red-700">
// //                         {deleteLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
// //                         Delete
// //                       </AlertDialogAction>
// //                     </AlertDialogFooter>
// //                   </AlertDialogContent>
// //                 </AlertDialog>

// //                 <div className="flex gap-2">
// //                   <Button type="button" variant="outline" onClick={closeEditDialog}>Cancel</Button>
// //                   <Button type="submit" disabled={updateLead.isPending}>
// //                     {updateLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
// //                     Save Changes
// //                   </Button>
// //                 </div>
// //               </DialogFooter>
// //             </form>
// //           )}
// //         </DialogContent>
// //       </Dialog>

// //       {/* Schedule Activity Dialog */}
// //       <Dialog open={!!scheduleFor} onOpenChange={(open) => { if (!open) closeScheduleDialog(); }}>
// //         <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
// //           <form onSubmit={handleScheduleSubmit}>
// //             <DialogHeader>
// //               <DialogTitle>Schedule Activity</DialogTitle>
// //               <DialogDescription>
// //                 Schedule an activity for <strong>{scheduleFor?.name || scheduleFor?.email || "this lead"}</strong>. You'll get a reminder before it starts.
// //               </DialogDescription>
// //             </DialogHeader>

// //             <div className="grid gap-4 py-4">
// //               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="sch-type">Activity Type</Label>
// //                   <Select
// //                     value={scheduleForm.activity_type}
// //                     onValueChange={(v) => setScheduleForm((f) => ({ ...f, activity_type: v }))}
// //                   >
// //                     <SelectTrigger id="sch-type"><SelectValue placeholder="Type" /></SelectTrigger>
// //                     <SelectContent>
// //                       {ACTIVITY_TYPES.map((t) => (
// //                         <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
// //                       ))}
// //                     </SelectContent>
// //                   </Select>
// //                 </div>
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="sch-priority">Priority</Label>
// //                   <Select
// //                     value={scheduleForm.priority}
// //                     onValueChange={(v) => setScheduleForm((f) => ({ ...f, priority: v }))}
// //                   >
// //                     <SelectTrigger id="sch-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
// //                     <SelectContent>
// //                       <SelectItem value="low">Low</SelectItem>
// //                       <SelectItem value="medium">Medium</SelectItem>
// //                       <SelectItem value="high">High</SelectItem>
// //                       <SelectItem value="urgent">Urgent</SelectItem>
// //                     </SelectContent>
// //                   </Select>
// //                 </div>
// //               </div>

// //               <div className="grid gap-2">
// //                 <Label htmlFor="sch-title">Title</Label>
// //                 <Input
// //                   id="sch-title"
// //                   value={scheduleForm.title}
// //                   onChange={(e) => setScheduleForm((f) => ({ ...f, title: e.target.value }))}
// //                   placeholder="e.g. Product demo call"
// //                 />
// //               </div>

// //               <div className="grid gap-2">
// //                 <Label htmlFor="sch-meeting-url">
// //                   Meeting URL <span className="text-xs font-normal text-muted-foreground">(optional)</span>
// //                 </Label>
// //                 <div className="relative">
// //                   <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //                   <Input
// //                     id="sch-meeting-url"
// //                     type="url"
// //                     inputMode="url"
// //                     value={scheduleForm.meeting_url}
// //                     onChange={(e) => setScheduleForm((f) => ({ ...f, meeting_url: e.target.value }))}
// //                     placeholder="https://meet.google.com/... or https://zoom.us/j/..."
// //                     className="h-9 pl-9"
// //                   />
// //                 </div>
// //               </div>

// //               <div className="grid gap-2">
// //                 <Label htmlFor="sch-when">Date & Time</Label>
// //                 <div className="relative">
// //                   <Input
// //                     id="sch-when"
// //                     type="datetime-local"
// //                     value={scheduleForm.scheduled_at}
// //                     onChange={(e) => setScheduleForm((f) => ({ ...f, scheduled_at: e.target.value }))}
// //                     className="h-9 pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
// //                   />
// //                   <CalendarClock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //                 </div>
// //               </div>

// //               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="sch-duration">Duration (minutes)</Label>
// //                   <Input
// //                     id="sch-duration"
// //                     inputMode="numeric"
// //                     value={scheduleForm.duration_minutes}
// //                     onChange={(e) =>
// //                       setScheduleForm((f) => ({ ...f, duration_minutes: sanitizeIntInput(e.target.value) }))
// //                     }
// //                     placeholder="30"
// //                   />
// //                 </div>
// //                 <div className="grid gap-2">
// //                   <Label htmlFor="sch-reminder">Remind before (minutes)</Label>
// //                   <Input
// //                     id="sch-reminder"
// //                     inputMode="numeric"
// //                     value={scheduleForm.reminder_minutes_before}
// //                     onChange={(e) =>
// //                       setScheduleForm((f) => ({ ...f, reminder_minutes_before: sanitizeIntInput(e.target.value) }))
// //                     }
// //                     placeholder="15"
// //                   />
// //                 </div>
// //               </div>

// //               <div className="grid gap-2">
// //                 <Label htmlFor="sch-notes">Notes</Label>
// //                 <Textarea
// //                   id="sch-notes"
// //                   rows={3}
// //                   value={scheduleForm.notes}
// //                   onChange={(e) => setScheduleForm((f) => ({ ...f, notes: e.target.value }))}
// //                   placeholder="Agenda, talking points..."
// //                 />
// //               </div>

// //               <div className="grid gap-2">
// //                 <Label htmlFor="sch-file">Attachment (optional, max 10 MB)</Label>
// //                 <input
// //                   id="sch-file"
// //                   ref={scheduleFileRef}
// //                   type="file"
// //                   accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.txt,.csv,.zip"
// //                   className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm"
// //                   onChange={(e) => {
// //                     const f = e.target.files?.[0] ?? null;
// //                     if (f && f.size > 10 * 1024 * 1024) {
// //                       toast.error("File too large (max 10 MB)");
// //                       e.target.value = "";
// //                       setScheduleFile(null);
// //                       return;
// //                     }
// //                     setScheduleFile(f);
// //                   }}
// //                 />
// //               </div>
// //             </div>

// //             <DialogFooter>
// //               <Button type="button" variant="outline" onClick={closeScheduleDialog}>Cancel</Button>
// //               <Button type="submit" disabled={createSchedule.isPending}>
// //                 {createSchedule.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
// //                 Schedule
// //               </Button>
// //             </DialogFooter>
// //           </form>
// //         </DialogContent>
// //       </Dialog>

// //       {/* Import Result Dialog */}
// //       <Dialog open={importResultOpen} onOpenChange={setImportResultOpen}>
// //         <DialogContent className="sm:max-w-md">
// //           <DialogHeader>
// //             <DialogTitle>Import Complete</DialogTitle>
// //             <DialogDescription>Here's a summary of your CSV import.</DialogDescription>
// //           </DialogHeader>
// //           {importResult && (
// //             <div className="space-y-4 py-2">
// //               <div className="grid grid-cols-3 gap-3">
// //                 <div className="rounded-lg border p-3 text-center">
// //                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Total Rows</div>
// //                   <div className="text-xl font-bold mt-1">{importResult.total_rows}</div>
// //                 </div>
// //                 <div className="rounded-lg border p-3 text-center">
// //                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Imported</div>
// //                   <div className="text-xl font-bold mt-1 text-green-600">{importResult.imported}</div>
// //                 </div>
// //                 <div className="rounded-lg border p-3 text-center">
// //                   <div className="text-xs text-muted-foreground uppercase tracking-wide">Failed</div>
// //                   <div className="text-xl font-bold mt-1 text-red-600">{importResult.failed}</div>
// //                 </div>
// //               </div>
// //               {importResult.errors.length > 0 && (
// //                 <div className="rounded-lg border p-3 max-h-48 overflow-y-auto">
// //                   <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Errors</div>
// //                   <ul className="space-y-1 text-sm text-red-600 list-disc list-inside">
// //                     {importResult.errors.map((err, i) => (<li key={i}>{String(err)}</li>))}
// //                   </ul>
// //                 </div>
// //               )}
// //             </div>
// //           )}
// //           <DialogFooter>
// //             <Button onClick={() => setImportResultOpen(false)}>Close</Button>
// //           </DialogFooter>
// //         </DialogContent>
// //       </Dialog>

// //       {/* ⭐ 360° Lead View — right-side panel (see components/leads/Lead360Dialog.tsx) */}
// //       <Lead360Dialog
// //         leadId={view360Id}
// //         open={!!view360Id}
// //         onOpenChange={(v) => { if (!v) setView360Id(null); }}
// //         onEdit={async (profile) => {
// //           const found = items.find((l) => l.id === profile.id);
// //           if (found) {
// //             await openEditFromRow(found);
// //           }
// //         }}
// //         onSchedule={(profile) => {
// //           const found = items.find((l) => l.id === profile.id);
// //           if (found) {
// //             openScheduleDialog(found);
// //           }
// //         }}
// //       />
// //     </div>
// //   );
// // }

// // // ============ HELPER ============
// // const statTones: Record<string, { card: string; icon: string }> = {
// //   blue: {
// //     card: "from-blue-50 to-white border-blue-100 dark:from-blue-950 dark:to-slate-950 dark:border-blue-500/40",
// //     icon: "bg-blue-100 text-blue-600 dark:bg-blue-500/25 dark:text-blue-300",
// //   },
// //   teal: {
// //     card: "from-teal-50 to-white border-teal-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
// //     icon: "bg-teal-500 text-white dark:bg-emerald-500",
// //   },
// //   orange: {
// //     card: "from-orange-50 to-white border-orange-100 dark:from-orange-950 dark:to-slate-950 dark:border-orange-500/40",
// //     icon: "bg-orange-100 text-orange-600 dark:bg-orange-500/30 dark:text-orange-300",
// //   },
// //   violet: {
// //     card: "from-violet-50 to-white border-violet-100 dark:from-violet-950 dark:to-slate-950 dark:border-violet-500/40",
// //     icon: "bg-violet-500 text-white",
// //   },
// //   green: {
// //     card: "from-green-50 to-white border-green-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
// //     icon: "bg-green-100 text-green-600 dark:bg-emerald-500/25 dark:text-emerald-300",
// //   },
// //   red: {
// //     card: "from-red-50 to-white border-red-100 dark:from-red-950 dark:to-slate-950 dark:border-red-500/40",
// //     icon: "bg-red-500 text-white",
// //   },
// // };

// // function StatCard({
// //   label, value, icon: Icon, tone, onClick,
// // }: {
// //   label: string;
// //   value: number;
// //   icon: IconType;
// //   tone: keyof typeof statTones;
// //   onClick?: () => void; // <-- Add this
// // }) {
// //   const t = statTones[tone];
// //   return (
// //     <div 
// //       onClick={onClick}
// //       className={`flex items-center gap-3 sm:gap-4 rounded-2xl border bg-linear-to-br p-3 sm:p-4 shadow-sm transition-all ${
// //         onClick ? "cursor-pointer hover:shadow-md" : ""
// //       } ${t.card}`}
// //     >
// //       <div className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full ${t.icon}`}>
// //         <Icon className="h-5 w-5" />
// //       </div>
// //       <div className="min-w-0">
// //         <div className="truncate text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-300">{label}</div>
// //         <div className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">{value}</div>
// //       </div>
// //     </div>
// //   );
// // }

// // const PILL_BASE = "inline-flex items-center rounded-full text-xs font-semibold";

// // function StatusBadge({ status, customLabel }: { status: string; customLabel?: string }) {
// //   const Icon = statusIcons[status];
// //   return (
// //     <span className={`${PILL_BASE} ${statusColors[status] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
// //       {Icon && <Icon className="h-3 w-3" />}
// //       {customLabel || statusLabel(status)}
// //     </span>
// //   );
// // }

// // function PriorityBadge({ priority }: { priority: string }) {
// //   const Icon = priorityIcons[priority];
// //   return (
// //     <span className={`${PILL_BASE} ${priorityColors[priority] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
// //       {Icon && <Icon className="h-3 w-3" />}
// //       {priority || "—"}
// //     </span>
// //   );
// // }

// // /** Plain pill used inside the status / priority popovers (no icon, like the reference). */
// // function MenuPill({ kind, value, label }: { kind: "status" | "priority"; value: string; label: string }) {
// //   const cls = kind === "status" ? statusColors[value] : priorityColors[value];
// //   return (
// //     <span className={`${PILL_BASE} ${cls || "bg-gray-100 text-gray-700"} px-3 py-0.5`}>
// //       {label}
// //     </span>
// //   );
// // }

// // function pickPhone(u: any): string | null {
// //   if (!u) return null;
// //   const v =
// //     u.phone ?? u.mobile ?? u.phone_number ?? u.mobile_number ?? u.contact_number ??
// //     u.phoneNumber ?? u.mobileNumber ?? u.contact_phone ??
// //     u.profile?.phone ?? u.profile?.mobile ?? null;
// //   return v ? String(v) : null;
// // }

// // /** Email + phone of an assignee, shown under the name. Renders nothing if the API sent neither. */
// // function AssigneeContact({ user }: { user?: any }) {
// //   if (!user) return null;
// //   const email = user.email as string | undefined;
// //   const phone = pickPhone(user) ?? undefined;
// //   if (!email && !phone) return null;
// //   return (
// //     <span className="mt-0.5 block space-y-0.5 text-xs font-normal text-muted-foreground">
// //       {email && (
// //         <span className="flex items-center gap-1.5">
// //           <Mail className="h-3 w-3 shrink-0 text-slate-400" />
// //           <span className="truncate">{email}</span>
// //         </span>
// //       )}
// //       {phone && (
// //         <span className="flex items-center gap-1.5">
// //           <Phone className="h-3 w-3 shrink-0 text-slate-400" />
// //           {phone}
// //         </span>
// //       )}
// //     </span>
// //   );
// // }

// // function AssigneeAvatar({ id, name, size = "sm" }: { id: number | string | null | undefined; name: string; size?: "sm" | "md" }) {
// //   const color = ASSIGNEE_AVATAR_COLORS[Math.abs(Number(id) || 0) % ASSIGNEE_AVATAR_COLORS.length];
// //   const dim = size === "md" ? "h-9 w-9 text-xs" : "h-8 w-8 text-[11px]";
// //   return (
// //     <span className={`flex ${dim} shrink-0 items-center justify-center rounded-full font-semibold text-white ${color}`}>
// //       {getInitials(name)}
// //     </span>
// //   );
// // }

// // function AssigneeCell({
// //   lead, options, currentUserId, assigneeName, assignee, onAssign,
// // }: {
// //   lead: Lead;
// //   options: any[];
// //   currentUserId: number | null;
// //   assigneeName: string | null;
// //   assignee?: any;
// //   onAssign: (id: number | null) => void;
// // }) {
// //   const [open, setOpen] = useState(false);
// //   const [q, setQ] = useState("");

// //   const shown = useMemo(() => {
// //     const needle = q.trim().toLowerCase();
// //     if (!needle) return options;
// //     return options.filter((u: any) =>
// //       [u.full_name, u.name, u.email, u.role].some((v) => String(v ?? "").toLowerCase().includes(needle))
// //     );
// //   }, [options, q]);

// //   const label = assigneeName ?? (lead.assigned_to ? `User #${lead.assigned_to}` : null);

// //   return (
// //     <DropdownMenu open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }}>
// //       <DropdownMenuTrigger asChild>
// //         <button
// //           type="button"
// //           title="Change assignee"
// //           className={CELL_TRIGGER + " flex items-center gap-2 rounded-lg px-1.5 py-1 text-left"}
// //         >
// //           {label ? (
// //             <>
// //               <AssigneeAvatar id={lead.assigned_to} name={label} />
// //               <span className="min-w-0">
// //                 <span className="block font-medium text-slate-800 dark:text-slate-100">{label}</span>
// //                 <AssigneeContact user={assignee} />
// //               </span>
// //             </>
// //           ) : (
// //             <span className="flex items-center gap-1.5 text-muted-foreground">
// //               <UserPlus className="h-3.5 w-3.5" /> Assign
// //             </span>
// //           )}
// //         </button>
// //       </DropdownMenuTrigger>

// //       <DropdownMenuContent
// //         align="start"
// //         className="w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
// //         onCloseAutoFocus={(e) => e.preventDefault()}
// //       >
// //         <div className="relative mb-2">
// //           <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //           <input
// //             autoFocus
// //             value={q}
// //             onChange={(e) => setQ(e.target.value)}
// //             onKeyDown={(e) => e.stopPropagation()}
// //             placeholder="Search members..."
// //             className="h-10 w-full rounded-xl border border-blue-500 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none ring-2 ring-blue-500/15 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100"
// //           />
// //         </div>

// //         <div className="max-h-64 space-y-0.5 overflow-y-auto">
// //           {shown.length === 0 && (
// //             <div className="px-3 py-4 text-center text-sm text-muted-foreground">No members found</div>
// //           )}
// //           {shown.map((u: any) => {
// //             const name = u.full_name || u.name || u.email;
// //             const active = String(lead.assigned_to) === String(u.id);
// //             const isMe = currentUserId != null && Number(u.id) === currentUserId;
// //             return (
// //               <DropdownMenuItem
// //                 key={u.id}
// //                 onClick={() => { if (!active) onAssign(Number(u.id)); }}
// //                 className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 focus:bg-slate-50 dark:focus:bg-slate-800"
// //               >
// //                 <span className="flex min-w-0 items-center gap-3">
// //                   <AssigneeAvatar id={u.id} name={name} size="md" />
// //                   <span className="min-w-0 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
// //                     {name}{isMe ? " (You)" : ""}
// //                     {u.role && <span className="ml-2 text-xs font-normal text-muted-foreground">{u.role}</span>}
// //                   </span>
// //                 </span>
// //                 {active && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
// //               </DropdownMenuItem>
// //             );
// //           })}
// //         </div>

// //         {lead.assigned_to && (
// //           <>
// //             <DropdownMenuSeparator />
// //             <DropdownMenuItem
// //               onClick={() => onAssign(null)}
// //               className="cursor-pointer rounded-lg text-destructive focus:text-destructive"
// //             >
// //               Unassign
// //             </DropdownMenuItem>
// //           </>
// //         )}
// //       </DropdownMenuContent>
// //     </DropdownMenu>
// //   );
// // }

// // function DetailRow({ label, value }: { label: string; value?: string | null }) {
// //   return (
// //     <div>
// //       <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
// //       <div className="text-sm mt-1 wrap-break-word whitespace-pre-wrap">{value || "—"}</div>
// //     </div>
// //   );
// // }

// // function FilterField({
// //   icon: Icon, label, htmlFor, children,
// // }: {
// //   icon: IconType;
// //   label: string;
// //   htmlFor?: string;
// //   children: React.ReactNode;
// // }) {
// //   return (
// //     <div className="grid gap-2">
// //       <Label
// //         htmlFor={htmlFor}
// //         className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
// //       >
// //         <Icon className="h-3.5 w-3.5" /> {label}
// //       </Label>
// //       {children}
// //     </div>
// //   );
// // }







import { useCustomForm } from "@/hooks/use-custom-form";
import { useColumnPreferences } from "@/hooks/use-column-preferences";
import { ColumnCustomizer, ExtraColumnHeaders, ExtraColumnCells } from "@/components/dynamic/ColumnCustomizer";
import { CustomFormFields } from "@/components/forms/CustomFormFields";
import { defineRoute, useNavigate } from "@/lib/router-compat";
import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiFetch, apiUpload, apiDownload } from "@/lib/api";
import { activeTenantId } from "@/lib/tenant-context";
import { useAuth } from "@/hooks/use-auth";
import { CountrySelect, StateSelect, CitySelect } from "@/components/forms/LocationSelect";
import { DesignationSelect } from "@/components/forms/DesignationSelect";
import { useCurrency } from "@/hooks/use-currency";
import { usePermissions } from "@/contexts/PermissionsContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ImportLeadsFormatDialog } from "@/components/leads/ImportLeadsFormatDialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Command, CommandInput, CommandList, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Building2, Loader2, Users, RefreshCw, Plus, Trash2, Upload, Download,
  Pencil, UserPlus, ChevronDown, Star,
  CalendarClock, Filter, X, Search, Mail, Phone, User,
  ArrowUp, ArrowDown, Minus, Flame, Sparkles, PhoneCall, BadgeCheck,
  FileText, Trophy, XCircle, MessageSquare, ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight, SlidersHorizontal, CalendarDays, Flag, CircleDot,
  Eye, Check, PhoneMissed, PhoneForwarded,
} from "lucide-react";
import { toast } from "sonner";
import { Lead360Dialog } from "@/components/leads/Lead360Dialog";
import { ExportLeadsDialog } from "@/components/leads/ExportLeadsDialog";
import { StageFlow, type Move } from "@/components/leads/StageFlow";
import { CopyField } from "@/components/dynamic/ColumnCustomizer";

const VALID_STATUSES = ["new", "attempt_to_call", "call_again", "contacted", "qualified", "proposal_sent", "won", "lost"];

const PRIORITY_TAG = "priority";
const MANAGER_ROLES = ["manager", "sales_manager"];
const EXECUTIVE_ROLES = ["executive", "sales_executive"];
const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "attempt_to_call", label: "Attempt to Call" },
  { value: "call_again", label: "Call Again" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal_sent", label: "Proposal Sent" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

const statusLabel = (
  s: string,
  customLabels: Record<string, string> = {}
) =>
  customLabels[s] ||
  STATUS_OPTIONS.find((o) => o.value === s)?.label ||
  s.replace(/_/g, " ");

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

// Clickable cell triggers: NO background change on hover — only the border lights up.
const CELL_TRIGGER =
  "cursor-pointer border border-transparent bg-transparent outline-none transition-[border-color,box-shadow] " +
  "hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 " +
  "focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/30 " +
  "data-[state=open]:border-blue-500 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/20";

// Status / priority popover (pill list with a check on the active row)
const PILL_MENU =
  "w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900";
const PILL_ITEM =
  "flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 focus:bg-slate-50 dark:focus:bg-slate-800";

const ASSIGNEE_AVATAR_COLORS = [
  "bg-violet-500", "bg-pink-500", "bg-indigo-500", "bg-rose-500",
  "bg-emerald-500", "bg-orange-500", "bg-teal-500", "bg-sky-500",
];

const ACTIVITY_TYPES = [
  { value: "call", label: "Call" },
  { value: "email", label: "Mail" },
  { value: "meeting", label: "Meeting" },
  { value: "whatsapp", label: "WhatsApp" },
];

export const Route = defineRoute("/_authenticated/leads")({
  head: () => ({ meta: [{ title: "Leads — DigiCRM AI" }] }),
  validateSearch: (search: Record<string, unknown>): { status?: string } => ({
    status:
      typeof search.status === "string" && VALID_STATUSES.includes(search.status)
        ? search.status
        : undefined,
  }),
  component: LeadsPage,
});

interface Lead {
  alternate_phone?: string | null;
  id: number;
  tenant_id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  company_name?: string | null;
  designation: string | null;
  message: string | null;
  source: string;
  status: string;
  priority: string;
  value: string | number;
  estimated_value: string | number;
  assigned_to: number | null;
  assigned_to_name?: string | null;
  contact_id?: number | null;
  industry?: string | null;
  city?: string | null;
  country?: string | null;
  state?: string | null;
  score: number;
  custom_fields: Record<string, any>;
  created_at: string;
  updated_at: string;
}

type LeadsResponse = Lead[];

interface Tenant {
  id: number;
  name?: string;
  company_name?: string;
}

interface ContactLite {
  id: number;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  designation: string | null;
  company_id?: number | null;
}

interface ContactFull extends ContactLite {
  tags?: string[];
}

interface CompanyLite {
  id: number;
  name: string;
}

interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  proposal_sent?: number;
  won: number;
  lost: number;
}

interface LeadsPaginatedResponse {
  items: Lead[];
  meta: {
    total_items: number;
    total_pages: number;
    current_page: number;
    page_size: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

interface CreateLeadPayload {
  name: string;
  email: string;
  phone: string;
  alternate_phone: string;
  company: string;
  industry: string;
  city: string;
  country: string;
  state: string;
  designation: string;
  message: string;
  source: string;
  priority: string;
  value: string;
  assigned_to?: string;
}

interface UpdateLeadPayload {
  name: string;
  email: string;
  phone: string;
  alternate_phone: string;
  company: string;
  industry: string;
  city: string;
  country: string;
  state: string;
  designation: string;
  message: string;
  status: string;
  priority: string;
  value: string;
}

interface ImportLeadsResult {
  total_rows: number;
  imported: number;
  failed: number;
  errors: string[];
}

interface ScheduleForm {
  activity_type: string;
  title: string;
  notes: string;
  scheduled_at: string;
  duration_minutes: string;
  reminder_minutes_before: string;
  priority: string;
}

const PAGE_SIZE_OPTIONS = [50, 100, 500];
const DEFAULT_PAGE_SIZE = 50;
const FETCH_MAX_BATCHES = 50;

// ════════════════════════════════════════════════════════════
// STATUS COLORS — 6 visibly distinct hues
// new       → sky blue
// contacted → amber/orange
// qualified → fuchsia/magenta
// proposal  → indigo/violet
// won       → emerald/green
// lost      → rose/red
// ════════════════════════════════════════════════════════════
const statusColors: Record<string, string> = {
  new:
    "bg-sky-100 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
  attempt_to_call:
    "bg-lime-100 text-lime-800 ring-1 ring-lime-200 dark:bg-lime-500/15 dark:text-lime-300 dark:ring-lime-500/30",
  call_again:
    "bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30",
  contacted:
    "bg-amber-100 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
  qualified:
    "bg-fuchsia-100 text-fuchsia-700 ring-1 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:ring-fuchsia-500/30",
  proposal_sent:
    "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
  won:
    "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  lost:
    "bg-rose-100 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
};

// ════════════════════════════════════════════════════════════
// PRIORITY COLORS — 4 distinctly different from status palette
// low    → slate/gray
// medium → teal
// high   → orange (different from status "contacted" amber by
//          using solid orange tones + flame icon)
// urgent → red (distinct from "lost" rose by using solid red)
// ════════════════════════════════════════════════════════════
const priorityColors: Record<string, string> = {
  low:
    "bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
  medium:
    "bg-teal-100 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30",
  high:
    "bg-orange-500 text-white ring-1 ring-orange-600 dark:bg-orange-500/90 dark:text-white dark:ring-orange-400/40",
  urgent:
    "bg-red-600 text-white ring-1 ring-red-700 dark:bg-red-600 dark:text-white dark:ring-red-400/40",
};

type IconType = React.ComponentType<{ className?: string }>;

const statusIcons: Record<string, IconType> = {
  new: Sparkles,
  attempt_to_call: PhoneMissed,
  call_again: PhoneForwarded,
  contacted: PhoneCall,
  qualified: BadgeCheck,
  proposal_sent: FileText,
  won: Trophy,
  lost: XCircle,
};

const priorityIcons: Record<string, IconType> = {
  low: ArrowDown,
  medium: Minus,
  high: ArrowUp,
  urgent: Flame,
};

const sourceColors: Record<string, string> = {
  referral: "bg-sky-50 text-sky-600 dark:bg-violet-500/20 dark:text-violet-300",
  webhook: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
  manual: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
  website: "bg-violet-50 text-violet-600 dark:bg-blue-500/20 dark:text-blue-300",
};

const avatarColors = [
  "bg-blue-100 text-blue-700 dark:bg-blue-600 dark:text-white",
  "bg-pink-100 text-pink-700 dark:bg-pink-600 dark:text-white",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-600 dark:text-white",
  "bg-orange-100 text-orange-700 dark:bg-orange-600 dark:text-white",
  "bg-violet-100 text-violet-700 dark:bg-violet-600 dark:text-white",
  "bg-teal-100 text-teal-700 dark:bg-teal-600 dark:text-white",
  "bg-rose-100 text-rose-700 dark:bg-rose-600 dark:text-white",
  "bg-amber-100 text-amber-700 dark:bg-amber-600 dark:text-white",
];

function getInitials(name: string | null | undefined, fallback?: string | null): string {
  const src = (name || fallback || "?").trim();
  const parts = src.split(/\s+/);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

const emptyForm: CreateLeadPayload = {
  name: "", email: "", phone: "", alternate_phone: "", company: "",
  industry: "", city: "", country: "", state: "", designation: "",
  message: "", source: "manual", priority: "medium", value: "",
  assigned_to: "",
};

const emptyScheduleForm: ScheduleForm = {
  activity_type: "call",
  title: "",
  notes: "",
  scheduled_at: "",
  duration_minutes: "30",
  reminder_minutes_before: "15",
  priority: "medium",
};

function getLeadAmount(lead: Lead): number {
  const est = Number(lead.estimated_value);
  if (Number.isFinite(est) && est > 0) return est;
  const val = Number(lead.value);
  if (Number.isFinite(val) && val > 0) return val;
  return 0;
}

function resolveLead(lead: Lead): Lead {
  const cf = lead.custom_fields ?? {};
  return {
    ...lead,
    company: lead.company || lead.company_name || cf.company || null,
    designation: lead.designation || cf.designation || null,
    custom_fields: cf,
  };
}

function getExtra(lead: Lead, key: "industry" | "city" | "country" | "state"): string {
  const v = lead[key] ?? lead.custom_fields?.[key];
  return typeof v === "string" ? v : "";
}

async function fetchLeadDetail(lead: Lead): Promise<Lead> {
  let full: Lead = lead;
  try {
    const detail = await apiFetch<Lead>(`/api/v1/leads/${lead.id}`);
    full = { ...lead, ...detail };
  } catch { }
  full = resolveLead(full);
  if (!full.designation && full.contact_id) {
    try {
      const c = await apiFetch<ContactLite>(`/api/v1/contacts/${full.contact_id}`);
      if (c?.designation) full = { ...full, designation: c.designation };
    } catch { }
  }
  return full;
}

function toUpdatePayload(input: Lead): UpdateLeadPayload {
  const lead = resolveLead(input);
  const amount = getLeadAmount(lead);
  return {
    name: lead.name ?? "",
    email: lead.email ?? "",
    phone: lead.phone ?? "",
    alternate_phone: lead.alternate_phone ?? "",
    company: lead.company ?? "",
    industry: getExtra(lead, "industry"),
    city: getExtra(lead, "city"),
    country: getExtra(lead, "country"),
    state: getExtra(lead, "state"),
    designation: lead.designation ?? "",
    message: lead.message ?? "",
    status: lead.status ?? "new",
    priority: lead.priority ?? "medium",
    value: amount > 0 ? String(amount) : "",
  };
}

const sanitizeNumericInput = (raw: string) => {
  let cleaned = raw.replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot !== -1) {
    cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
  }
  return cleaned;
};

const sanitizeIntInput = (raw: string) => raw.replace(/[^0-9]/g, "");

const toNumber = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const tenantLabel = (t: Tenant) =>
  t.name ?? t.company_name ?? `Tenant #${t.id}`;

function getUserDisplayName(
  userId: number | null | undefined,
  users: any[]
): string | null {
  if (!userId) return null;
  const u = users.find((x: any) => String(x.id) === String(userId));
  if (!u) return null;
  return u.full_name || u.name || u.email || null;
}


async function findContactForLead(lead: Lead): Promise<ContactFull | null> {
  if (lead.contact_id) {
    try {
      return await apiFetch<ContactFull>(`/api/v1/contacts/${lead.contact_id}`);
    } catch { }
  }
  const email = lead.email?.trim();
  if (!email) return null;
  try {
    const res = await apiFetch<ContactFull[] | { items: ContactFull[] }>(
      `/api/v1/contacts?search=${encodeURIComponent(email)}&limit=50`
    );
    const list = Array.isArray(res) ? res : res.items ?? [];
    return list.find((c) => c.email?.toLowerCase() === email.toLowerCase()) ?? null;
  } catch {
    return null;
  }
}

async function setLeadPriority(lead: Lead, on: boolean): Promise<void> {
  const full = await fetchLeadDetail(lead);
  const contact = full.status === "won" ? await findContactForLead(full) : null;
  if (contact) {
    const tags = (contact.tags ?? []).filter(t => t !== PRIORITY_TAG);
    if (on) tags.push(PRIORITY_TAG);
    await apiFetch(`/api/v1/contacts/${contact.id}`, {method:"PUT",body:JSON.stringify({tags})});
  }
  await apiFetch(`/api/v1/leads/${lead.id}`, {
    method: "PUT",
    body: JSON.stringify({
      custom_fields: { ...(full.custom_fields ?? {}), on_priority: on },
    }),
  });
}

function LeadsPage() {
  const qc = useQueryClient();
  const { format: formatCurrency } = useCurrency();
  const { hasRole, loading: authLoading, user } = useAuth();
  const { role: permissionsRole } = usePermissions();

  // PermissionsContext login ke baad late load hota hai, isliye useAuth ke user.role ko fallback rakho
  const normalizeRole = (r: unknown) =>
    String(r ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  const role = normalizeRole(permissionsRole) || normalizeRole((user as any)?.role);
  const isSuperadmin = hasRole("super_admin");
  
  // const isExecutive = role === "sales_executive" || role === "executive";
  // const isAdminOrManager = role === "admin" || role === "manager" || role === "sales_manager" || isSuperadmin;
  const isAdminOrManager = role === "admin" || role === "manager" || role === "sales_manager" || isSuperadmin;
  const isExecutive = !isAdminOrManager && role !== "";

  const canWrite = !authLoading && !isSuperadmin;
  const canEditLead = canWrite;
  const currentUserId = user?.id ? Number(user.id) : null;
const [editingStatusKey, setEditingStatusKey] = useState<string | null>(null);
const [statusDraft, setStatusDraft] = useState("");

const { data: statusLabelsData } = useQuery({
  queryKey: ["lead-status-labels"],
  queryFn: () =>
    apiFetch<{ labels: Record<string, string> }>(
      "/api/v1/leads/status-labels"
    ),
  enabled: !authLoading && !isSuperadmin,
});

const statusLabels = statusLabelsData?.labels ?? {};

const renameLeadStatus = useMutation({
  mutationFn: ({
    status,
    label,
  }: {
    status: string;
    label: string;
  }) =>
    apiFetch<{ labels: Record<string, string> }>(
      "/api/v1/leads/status-labels",
      {
        method: "PUT",
        body: JSON.stringify({ status, label }),
      }
    ),

  onSuccess: (result) => {
    qc.setQueryData(["lead-status-labels"], result);
    setEditingStatusKey(null);
    setStatusDraft("");
    toast.success("Status name updated");
  },

  onError: (err) => {
    toast.error(
      err instanceof Error ? err.message : "Failed to rename status"
    );
  },
});

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const { status: urlStatus } = Route.useSearch();
  const landing = new URLSearchParams(window.location.search);
  const drill = (key: string) => landing.has("dashboard") ? landing.get(key) || "" : "";
  const [dashboardFilter, setDashboardFilter] = useState(() => {
    const p = new URLSearchParams();
    if (drill("owner")) p.set("dashboard_owner", drill("owner"));
    if (drill("assignment")) p.set("dashboard_assignment", drill("assignment"));
    if (drill("source")) p.set("source", drill("source"));
    return p.toString();
  });
  const initialStatus = drill("status") || urlStatus || "all";
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  useEffect(() => {
    setStatusFilter(initialStatus);
    setPage(0);
  }, [initialStatus]);
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [assigneeOpen, setAssigneeOpen] = useState(false);
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [assigneeText, setAssigneeText] = useState("");
  const [priorityFilter, setPriorityFilter] = useState(drill("priority") || "all");
  // Tenant scope is supplied globally by apiFetch via X-Tenant-ID.
  const selectedTenantId = activeTenantId();
  useEffect(() => {
    const timer = setTimeout(() => setAssigneeFilter(assigneeText.trim()), 300);
    return () => clearTimeout(timer);
  }, [assigneeText]);

  const suggestionTerm = assigneeId === null ? assigneeFilter : "";
  const suggestions = useQuery({
    queryKey: ["lead-assignee-suggestions", user?.id, selectedTenantId, suggestionTerm],
    enabled: assigneeOpen && !authLoading && !!user,
    queryFn: () => apiFetch<{ id: number; full_name: string }[]>(
      `/api/v1/leads/assignee-suggestions?search=${encodeURIComponent(suggestionTerm)}`
    ),
  });

  const selectAssignee = (id: number | null, name: string) => {
    setAssigneeText(name);
    setAssigneeFilter(name.trim());
    setAssigneeId(id);
    setAssigneeOpen(false);
  };
  const [dateFrom, setDateFrom] = useState(drill("start"));
  const [dateTo, setDateTo] = useState(drill("end"));
  const [filtersOpen, setFiltersOpen] = useState(landing.has("dashboard"));

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<CreateLeadPayload>(emptyForm);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const columnPrefs = useColumnPreferences("leads", ["name","contact","status","priority","value","source",...(!isExecutive?["assigned_to"]:[]),...(isSuperadmin?["tenant"]:[])]);
  const leadCreateFields = useCustomForm({ formKey: "leads", open: createOpen });
  const leadEditFields = useCustomForm({ formKey: "leads", open: !!editingLead, recordId: editingLead?.id, stored: editingLead?.custom_fields });
  const [editForm, setEditForm] = useState<UpdateLeadPayload | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [view360Id, setView360Id] = useState<number | null>(null);
  const [moves, setMoves] = useState<Move[]>([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const {data: companyNames = []} = useQuery({
    queryKey: ["lead-company-names", user?.id, selectedTenantId],
    queryFn: () => apiFetch<string[]>("/api/v1/leads/company-suggestions"),
    enabled: !authLoading,
  });

  const navigateSchedule = useNavigate();
  const [activityDetails, setActivityDetails] = useState(false);
  const [scheduleFor, setScheduleFor] = useState<Lead | null>(null);
  const scheduleFields = useCustomForm({ formKey: "lead_schedules", open: !!scheduleFor });
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>(emptyScheduleForm);
  const [scheduleFile, setScheduleFile] = useState<File | null>(null);
  const scheduleFileRef = useRef<HTMLInputElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importResultOpen, setImportResultOpen] = useState(false);
  const [importGuideOpen, setImportGuideOpen] = useState(false);
  const [importResult, setImportResult] = useState<ImportLeadsResult | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [selectMenuOpen, setSelectMenuOpen] = useState(false);
  const [loadAllMode, setLoadAllMode] = useState(false);
  const pendingSelectAll = useRef(false);

  const { data: leadsData, isLoading, isFetching, error } = useQuery({
    queryKey: ["leads", isSuperadmin, page, pageSize, search, companyFilter, statusFilter, priorityFilter, assigneeFilter, assigneeId, dashboardFilter, landing.has("dashboard"), selectedTenantId, dateFrom, dateTo],
    enabled: !authLoading,
    queryFn: async () => {
      const base = "/api/v1/leads";
      const params = new URLSearchParams();

      params.append("page", String(page + 1));
      params.append("size", String(pageSize));

      if (assigneeId !== null) params.set("assignee_id", String(assigneeId));
      else if (assigneeFilter) params.set("assignee_name", assigneeFilter);
      if (companyFilter) params.set("company_filter", companyFilter);
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      new URLSearchParams(dashboardFilter).forEach((v, k) => params.set(k, v));
      if (dateFrom) params.append("from_date", dateFrom);
      if (dateTo) params.append("to_date", dateTo);


      const res = await apiFetch<LeadsPaginatedResponse>(`${base}?${params.toString()}`);

      // Backward compatibility fallback (Agar backend purana array bhej raha ho)
      if (Array.isArray(res)) {
        return { items: res, meta: { total_items: res.length, total_pages: 1, current_page: 1, page_size: 100, has_next: false, has_previous: false } };
      }

      return res;
    },
  });
  const { data: allLeadsItems, isFetching: loadingAll } = useQuery({
    queryKey: ["leads", "all", isSuperadmin, search, companyFilter, statusFilter, priorityFilter, assigneeFilter, assigneeId, dashboardFilter, landing.has("dashboard"), selectedTenantId, dateFrom, dateTo],
    enabled: !authLoading && loadAllMode,
    queryFn: async () => {
      const base = "/api/v1/leads";
      const all: Lead[] = [];
      for (let p = 1; p <= FETCH_MAX_BATCHES; p++) {
        const params = new URLSearchParams({ page: String(p), size: "100" });
        if (assigneeId !== null) params.set("assignee_id", String(assigneeId));
        else if (assigneeFilter) params.set("assignee_name", assigneeFilter);
        if (companyFilter) params.set("company_filter", companyFilter);
      if (search.trim()) params.set("search", search.trim());
        if (statusFilter !== "all") params.append("status", statusFilter);
        if (priorityFilter !== "all") params.append("priority", priorityFilter);
        new URLSearchParams(dashboardFilter).forEach((v, k) => params.set(k, v));
      if (dateFrom) params.append("from_date", dateFrom);
        if (dateTo) params.append("to_date", dateTo);
        const res = await apiFetch<LeadsPaginatedResponse | Lead[]>(`${base}?${params.toString()}`);
        if (Array.isArray(res)) return res;
        all.push(...res.items);
        if (!res.meta?.has_next) break;
      }
      return all;
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["leads", "stats", user?.id, selectedTenantId],
    queryFn: () => apiFetch<LeadStats>("/api/v1/leads/stats"),
    enabled: !authLoading,
  });

  const { data: tenants } = useQuery({
    queryKey: ["superadmin", "clients"],
    queryFn: async () => {
      const res = await apiFetch<Tenant[] | { items: Tenant[] }>("/api/v1/superadmin/clients");
      return Array.isArray(res) ? res : res.items ?? [];
    },
    enabled: isSuperadmin,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users-list"],
    queryFn: async () => {
      const res = await apiFetch<any>("/api/v1/users/assignees");
      return Array.isArray(res) ? res : res?.data ?? res?.items ?? [];
    },
  });

  // /users/assignees may not include phone numbers — try the full users list and merge by id.
  const { data: usersFull = [] } = useQuery({
    queryKey: ["users-full-directory"],
    enabled: !authLoading && isAdminOrManager,
    queryFn: async () => {
      try {
        const res = await apiFetch<any>("/api/v1/users");
        return Array.isArray(res) ? res : res?.data ?? res?.items ?? res?.users ?? [];
      } catch {
        return [];
      }
    },
    retry: false,
  });

  const userDirectory = useMemo(() => {
    const byId = new Map<string, any>();
    for (const u of usersFull as any[]) byId.set(String(u.id), u);
    return (users as any[]).map((u) => ({
      ...(byId.get(String(u.id)) ?? {}), ...u,
      phone: pickPhone(u) ?? pickPhone(byId.get(String(u.id)))
    }));
  }, [users, usersFull]);

  const isAdminRole = role === "admin";
  const isManagerRole = role === "manager" || role === "sales_manager";
  const canBulk = !isSuperadmin && (isAdminOrManager || isExecutive);
  const canAssign = !isSuperadmin && (isAdminRole || isManagerRole);
  const canQuickAct = !isSuperadmin;
  const canChangeStatus = canWrite;

  // const assignableUsers = useMemo(() => {
  //   const allowed = isAdminRole
  //     ? [...MANAGER_ROLES, ...EXECUTIVE_ROLES]
  //     : isManagerRole
  //       ? EXECUTIVE_ROLES
  //       : [];
  //   return (users as any[]).filter((u) => allowed.includes(String(u.role)));
  // }, [users, isAdminRole, isManagerRole]);
  const BUILTIN_ROLE_NAMES = [
    "super_admin", "admin", "manager", "sales_manager", "executive", "sales_executive",
  ];

  const assignableUsers = useMemo(() => {
      const isCustom = (r: unknown) => !BUILTIN_ROLE_NAMES.includes(normalizeRole(r));
    const allowed = isAdminRole
      ? [...MANAGER_ROLES, ...EXECUTIVE_ROLES]
      : isManagerRole
        ? EXECUTIVE_ROLES
        : [];
    return (users as any[]).filter(
      (u) =>
        (isAdminRole || isManagerRole) &&
        (allowed.includes(String(u.role)) || isCustom(u.role))
    );
  }, [users, isAdminRole, isManagerRole]);

  const assigneeOptions = useMemo(() => {
    const list = [...assignableUsers];
    if (currentUserId && !list.some((u: any) => Number(u.id) === currentUserId)) {
      const me = (users as any[]).find((u) => Number(u.id) === currentUserId);
      if (me) list.unshift(me);
    }
    return list;
  }, [assignableUsers, users, currentUserId]);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const invalidateLeadRelated = () => {
    qc.invalidateQueries({ queryKey: ["leads"] });
    qc.invalidateQueries({ queryKey: ["contacts"] });
    qc.invalidateQueries({ queryKey: ["companies"] });
    qc.invalidateQueries({ queryKey: ["lead-company-names"] });
    qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
    qc.invalidateQueries({ queryKey: ["kpi"] });
  };

  const bulkAction = useMutation({
    mutationFn: async (args: {
      kind: "assign" | "priority";
      leads: Lead[];
      value: any;
    }) => {
      const results = await Promise.allSettled(
        args.leads.map((l) => {
          if (args.kind === "assign")
            return apiFetch(`/api/v1/leads/${l.id}`, {
              method: "PUT", body: JSON.stringify({ assigned_to: args.value }),
            });
          return setLeadPriority(l, Boolean(args.value));
        })
      );
      const ok = results.filter((r) => r.status === "fulfilled").length;
      return { ok, failed: results.length - ok };
    },
    onSuccess: ({ ok, failed }) => {
      if (failed > 0) toast.warning(`${ok} lead(s) updated, ${failed} failed`);
      else toast.success(`${ok} lead(s) updated`);
      setSelectedIds(new Set());
      invalidateLeadRelated();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Bulk action failed"),
  });

  const togglePriority = useMutation({
    mutationFn: ({ lead, on }: { lead: Lead; on: boolean }) => setLeadPriority(lead, on),
    onSuccess: (_d, { on }) => {
      toast.success(on ? "Marked as priority" : "Priority removed");
      invalidateLeadRelated();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to update priority"),
  });

    
  const changePriority = useMutation({
    mutationFn: ({ id, priority }: { id: number; priority: string }) =>
      apiFetch(`/api/v1/leads/${id}`, {
        method: "PUT", body: JSON.stringify({ priority }),
      }),
    onSuccess: () => {
      toast.success("Priority updated");
      invalidateLeadRelated();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to update priority"),
  });

  const createSchedule = useMutation({
    mutationFn: async ({ lead, form, file }: { lead: Lead; form: ScheduleForm; file: File | null }) => {
      const configured = scheduleFields.getPayload();
      let attachment_url: string | undefined;
      let attachment_name: string | undefined;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        const up = await apiUpload<{ url: string; name: string }>(
          "/api/v1/lead-schedules/upload", fd
        );
        attachment_url = up.url;
        attachment_name = up.name;
      }
      const typeLabel =
        ACTIVITY_TYPES.find((t) => t.value === form.activity_type)?.label ?? form.activity_type;
      return apiFetch("/api/v1/lead-schedules", {
        method: "POST",
        body: JSON.stringify({
          ...configured,
          lead_id: lead.id,
          activity_type: form.activity_type,
          activity_label: typeLabel,
          title: form.title.trim(),
          notes: form.notes.trim() || null,
          attachment_url,
          attachment_name,
          scheduled_at: new Date(form.scheduled_at).toISOString(),
          duration_minutes: toNumber(form.duration_minutes) || 30,
          reminder_minutes_before: toNumber(form.reminder_minutes_before),
          priority: form.priority,
        }),
      });
    },
    onSuccess: () => {
      toast.success("Activity scheduled");
      closeScheduleDialog();
      qc.invalidateQueries({ queryKey: ["lead-schedules"] });
      qc.invalidateQueries({ queryKey: ["lead-360"] });
      qc.invalidateQueries({ queryKey: ["calendar"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to schedule activity"),
  });

  const openScheduleDialog = (lead: Lead) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    now.setSeconds(0, 0);
    now.setMinutes(Math.ceil(now.getMinutes() / 5) * 5);
    const pad = (n: number) => String(n).padStart(2, "0");
    const localNow =
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
      `T${pad(now.getHours())}:${pad(now.getMinutes())}`;

    setActivityDetails(false);
    setView360Id(null);
    setScheduleFor(lead);
    setScheduleForm({ ...emptyScheduleForm, title: "", scheduled_at: localNow });
    setScheduleFile(null);
  };

  const closeScheduleDialog = () => {
    setScheduleFor(null);
    setScheduleForm(emptyScheduleForm);
    setScheduleFile(null);
    if (scheduleFileRef.current) scheduleFileRef.current.value = "";
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleFor) return;
    const type = ACTIVITY_TYPES.find(t => t.value === scheduleForm.activity_type);
    if (!type || createSchedule.isPending) return;
    if (!activityDetails) {
      if (type.value === "meeting") {
        closeScheduleDialog();
        navigateSchedule("/meetings", { state: { scheduleLeadId: scheduleFor.id } });
        return;
      }
      setActivityDetails(true);
      return;
    }
    if (!scheduleForm.scheduled_at) {
      toast.error("Please choose a date and time");
      return;
    }
    const reminder = Number(scheduleForm.reminder_minutes_before);
    const due = Date.parse(scheduleForm.scheduled_at) - reminder * 60000;
    if (!scheduleForm.reminder_minutes_before || !Number.isInteger(reminder) ||
        reminder < 0 || reminder > 525600 || !Number.isFinite(due) || due <= Date.now()) {
      toast.error("Choose an activity time and reminder that are both in the future");
      return;
    }
    const title = scheduleForm.title.trim() || `${type.label} · ${scheduleFor.name || "Lead #" + scheduleFor.id}`.slice(0, 255);
    createSchedule.mutate({ lead: scheduleFor, form: { ...scheduleForm, title }, file: scheduleFile });
  };

  const createLead = useMutation({
    mutationFn: async (payload: CreateLeadPayload) => {
      const numericValue = toNumber(payload.value);
      const created = await apiFetch<Lead>("/api/v1/leads", {
        method: "POST",
        body: JSON.stringify({
          ...leadCreateFields.getPayload(),
          ...payload,
          company: payload.company.trim(),
          company_name: payload.company.trim(),
          state: undefined,
          estimated_value: numericValue,
          assigned_to: payload.assigned_to ? Number(payload.assigned_to) : null,
          custom_fields: {
            designation: payload.designation.trim(),
            industry: payload.industry.trim(),
            city: payload.city.trim(),
            country: payload.country.trim(),
            state: payload.state.trim(),
          },
        }),
      });
      const newLead: Lead = {
        ...created,
        name: created.name || payload.name || null,
        email: created.email || payload.email || null,
        phone: created.phone || payload.phone || null,
        company: created.company || payload.company || null,
        designation: created.designation || payload.designation || null,
        message: created.message || payload.message || null,
      };
      return newLead;
    },
    onSuccess: () => {
      toast.success("Lead created");
      setForm(emptyForm);
      setCreateOpen(false);
      invalidateLeadRelated();
      qc.invalidateQueries({ queryKey: ["companies-lite"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create lead");
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() && !form.email.trim() && !form.phone.trim()) {
      toast.error("Add at least a name, email, or phone");
      return;
    }
    createLead.mutate(form);
  };

  const updateLead = useMutation({
    mutationFn: async ({ id, payload, customFields, nextStage }: {
      id: number;
      payload: UpdateLeadPayload;
      customFields?: Record<string, any>;
      nextStage?: string;
    }) => {
      const numericValue = toNumber(payload.value);
      const saved = await apiFetch<Lead>(`/api/v1/leads/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...leadEditFields.getPayload(),
          ...payload,
          state: undefined,
          company: payload.company.trim(),
          company_name: payload.company.trim(),
          estimated_value: nextStage ? undefined : numericValue,
          custom_fields: {
            ...(customFields ?? {}),
            designation: payload.designation.trim(),
            industry: payload.industry.trim(),
            city: payload.city.trim(),
            country: payload.country.trim(),
            state: payload.state.trim(),
          },
        }),
      });
      const updated: Lead = {
        ...saved,
        name: saved.name || payload.name || null,
        email: saved.email || payload.email || null,
        phone: saved.phone || payload.phone || null,
        company: saved.company || payload.company || null,
        designation: saved.designation || payload.designation || null,
        message: saved.message || payload.message || null,
      };
      return updated;
    },
    onSuccess: (updated, variables) => {
      toast.success("Lead updated");
      setEditingLead(null);
      setEditForm(null);
      invalidateLeadRelated();
      qc.invalidateQueries({ queryKey: ["lead-360"] });
      qc.invalidateQueries({ queryKey: ["companies-lite"] });

      if (variables.nextStage) setMoves([{id:updated.id,target:variables.nextStage,label:statusLabel(variables.nextStage,statusLabels),initialAmount:editForm?.value}]);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update lead");
    },
  });

  const deleteLead = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ message: string }>(`/api/v1/leads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Lead deleted");
      setDeleteConfirmOpen(false);
      setEditingLead(null);
      setEditForm(null);
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["pipeline-deals"] });
      qc.invalidateQueries({ queryKey: ["kpi"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete lead");
    },
  });

  const assignLead = useMutation({
    mutationFn: ({ id, assigned_to }: { id: number; assigned_to: number | null }) =>
      apiFetch(`/api/v1/leads/${id}`, {
        method: "PUT",
        body: JSON.stringify({ assigned_to }),
      }),
    onSuccess: () => {
      toast.success("Lead assigned");
      qc.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to assign lead"),
  });

  const importLeads = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiUpload<ImportLeadsResult>("/api/v1/leads/import", formData);
    },
    onSuccess: (result) => {
      setImportResult(result);
      setImportResultOpen(true);
      invalidateLeadRelated();
      qc.invalidateQueries({ queryKey: ["companies-lite"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to import leads");
    },
  });

  const exportLeads = useMutation({
    mutationFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      const query = params.toString();
      const filename = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
      return apiDownload(`/api/v1/leads/export${query ? `?${query}` : ""}`, filename);
    },
    onSuccess: () => toast.success("Export downloaded"),
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to export leads"),
  });

  const openEditDialog = (lead: Lead) => {
    if (!canWrite) return;
    setEditingLead(lead);
    setEditForm(toUpdatePayload(lead));
  };

  const openViewDialog = async (lead: Lead) => {
    setViewingLead(resolveLead(lead));
    setViewLoading(true);
    const full = await fetchLeadDetail(lead);
    setViewingLead((cur) => (cur && cur.id === lead.id ? full : cur));
    setViewLoading(false);
  };

  const openEditFromRow = async (lead: Lead) => {
    if (!canWrite) return;
    const full = await fetchLeadDetail(lead);
    openEditDialog(full);
  };

  const closeEditDialog = () => {
    setEditingLead(null);
    setEditForm(null);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || !editingLead || !editForm) return;

    const changing = editingLead.status !== editForm.status;
    updateLead.mutate({
      id: editingLead.id,
      payload: changing ? {...editForm, status:editingLead.status, value:String(getLeadAmount(editingLead))} : editForm,
      customFields: editingLead.custom_fields,
      nextStage: changing ? editForm.status : undefined,
    });
  };

  const handleDeleteConfirmed = () => {
    if (!canWrite || !editingLead) return;
    deleteLead.mutate(editingLead.id);
  };

  const handleImportClick = () => { fileInputRef.current?.click(); };
  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importLeads.mutate(file);
    e.target.value = "";
  };

  // ✅ Backend se aaya hua data
  const pageItems = leadsData?.items ?? [];
  const items = loadAllMode ? (allLeadsItems ?? []) : pageItems;
  const meta = leadsData?.meta;

  const activeFilterCount = (companyFilter ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (priorityFilter !== "all" ? 1 : 0) +
    (assigneeFilter.trim() ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const clearFilters = () => {
    setCompanyFilter("");
    setDashboardFilter("");
    setStatusFilter("all");
    setPriorityFilter("all");
    selectAssignee(null, "");
    setDateFrom("");
    setDateTo("");
    setPage(0);
  };

  // ✅ Backend Meta se Pagination Details
  const totalFiltered = loadAllMode ? items.length : meta?.total_items ?? items.length;
  const totalPages = meta?.total_pages ?? 1;
  const safePage = meta?.current_page ? meta.current_page - 1 : 0;
  const rangeStart = totalFiltered === 0 ? 0 : safePage * pageSize + 1;
  const rangeEnd = Math.min(totalFiltered, (safePage + 1) * pageSize);

  const pageNumbers = useMemo(() => {
    const maxButtons = 5;
    let startP = Math.max(0, safePage - Math.floor(maxButtons / 2));
    const endP = Math.min(totalPages, startP + maxButtons);
    startP = Math.max(0, endP - maxButtons);
    const nums: number[] = [];
    for (let i = startP; i < endP; i++) nums.push(i);
    return nums;
  }, [safePage, totalPages]);

  useEffect(() => {
    setPage(0);
  }, [search, companyFilter, statusFilter, priorityFilter, assigneeFilter, assigneeId, dashboardFilter, landing.has("dashboard"), selectedTenantId, dateFrom, dateTo, pageSize]);

  useEffect(() => {
    setSelectedIds(new Set());
    setLoadAllMode(false);
  }, [search, companyFilter, statusFilter, priorityFilter, assigneeFilter, assigneeId, dashboardFilter, landing.has("dashboard"), selectedTenantId, dateFrom, dateTo, page, pageSize]);

  // all rows load hone ke baad sabko select kar do
  useEffect(() => {
    if (loadAllMode && allLeadsItems && pendingSelectAll.current) {
      setSelectedIds(new Set(allLeadsItems.map((l) => l.id)));
      pendingSelectAll.current = false;
      toast.success(`${allLeadsItems.length} leads selected`);
    }
  }, [allLeadsItems, loadAllMode]);

  const selectedLeads = items.filter((l) => selectedIds.has(l.id));

  const handleSelectMenuOpenChange = (o: boolean) => {
    // kuch selected hai to checkbox click = clear selection
    if (o && selectedLeads.length > 0) {
      setSelectedIds(new Set());
      setLoadAllMode(false);
      return;
    }
    setSelectMenuOpen(o);
  };

  const selectThisPage = () => {
    setLoadAllMode(false);
    setSelectedIds(new Set(pageItems.map((l) => l.id)));
    setSelectMenuOpen(false);
  };

  const selectAllEntries = () => {
    pendingSelectAll.current = true;
    setLoadAllMode(true);
    setSelectMenuOpen(false);
  };


  const allSelected =
    items.length > 0 && selectedLeads.length === items.length;
  const someSelected = selectedLeads.length > 0 && !allSelected;
  const allPrioritized =
    selectedLeads.length > 0 &&
    selectedLeads.every((l) => l.custom_fields?.on_priority);

  const toggleOne = (id: number) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelectedIds(allSelected ? new Set() : new Set(items.map((l) => l.id)));

  const total = isSuperadmin ? items.length : stats?.total ?? items.length;
  const colCount = columnPrefs.visible.length + (canBulk ? 1 : 0) + ((canWrite || isSuperadmin) ? 1 : 0);
  const showLoading = isLoading || authLoading || (loadAllMode && loadingAll);

  const handleRefresh = () => {
    qc.invalidateQueries({ queryKey: ["leads"] });
    if (isSuperadmin) qc.invalidateQueries({ queryKey: ["superadmin"] });
    toast.success("Refreshed");
  };

  const pendingPriorityId =
    togglePriority.isPending ? togglePriority.variables?.lead.id : null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-11 w-11 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm dark:border dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
            <Users className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Leads</h1>
              {isExecutive ? (
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium dark:bg-blue-500/15 dark:text-blue-300">
                  My Leads
                </span>
              ) : (
                <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium dark:bg-slate-800 dark:text-slate-300">
                  All Leads
                </span>
              )}
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">
              Track and convert your pipeline.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button intent="outline" variant="outline" className="h-9 rounded-lg border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800" onClick={handleRefresh}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          {canWrite && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileSelected}
              />
              <Button intent="import" variant="outline" className="h-9 rounded-lg border-0 bg-violet-600 text-white shadow-sm hover:bg-violet-700 hover:text-white dark:border dark:border-violet-400/50 dark:bg-violet-600/30 dark:hover:bg-violet-600/50" onClick={() => setImportGuideOpen(true)} disabled={importLeads.isPending}>
                {importLeads.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Import
              </Button>
            </>
          )}

          <Button intent="export" variant="outline" onClick={() => setExportOpen(true)} className="h-9 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 dark:hover:text-emerald-200" >
            {exportLeads.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export
          </Button>

          <ExportLeadsDialog open={exportOpen} onOpenChange={setExportOpen} />

          {canWrite && (
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button intent="primary" className="h-9 rounded-lg bg-blue-600 text-white shadow-sm hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Lead
                </Button>
              </DialogTrigger>
              <DialogContent formLayout>
                <form onSubmit={handleCreateSubmit}>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2.5"><span className="crm-form-icon"><Users /></span>Create Lead</DialogTitle>
                    <DialogDescription>
                      Add a new lead manually. A company is created automatically if a company name is provided, and a contact is created if an email is provided.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="crm-form-grid">
                    {leadCreateFields.standardVisible("name") && <div className="grid min-w-0 content-start gap-1.5">
                      <Label htmlFor="name">{leadCreateFields.standardLabel("name", "Name")}{leadCreateFields.standardRequired("name") && <span className="text-destructive"> *</span>}</Label>
                      <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" />
                    </div>}

                    {leadCreateFields.standardVisible("email") && <div className="grid min-w-0 content-start gap-1.5">
                      <Label htmlFor="email">{leadCreateFields.standardLabel("email", "Email")}{leadCreateFields.standardRequired("email") && <span className="text-destructive"> *</span>}</Label>
                      <Input id="email" type="email" required={leadCreateFields.standardRequired("email")} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="jane@example.com" />
                    </div>}

                    <div className="contents">
                      {leadCreateFields.standardVisible("phone") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="phone">{leadCreateFields.standardLabel("phone", "Phone")}{leadCreateFields.standardRequired("phone") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="9876543210" />
                      </div>}
                      {leadCreateFields.standardVisible("alternate_phone") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="alternate_phone">{leadCreateFields.standardLabel("alternate_phone", "Alternate Number")}{leadCreateFields.standardRequired("alternate_phone") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="alternate_phone" value={form.alternate_phone} onChange={(e) => setForm((f) => ({ ...f, alternate_phone: e.target.value }))} placeholder="9876543210" />
                      </div>}
                      {leadCreateFields.standardVisible("company") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="company">{leadCreateFields.standardLabel("company", "Company")}{leadCreateFields.standardRequired("company") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="company" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Acme Inc." />
                      </div>}
                    </div>

                    <div className="contents">
                      {leadCreateFields.standardVisible("industry") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="industry">{leadCreateFields.standardLabel("industry", "Industry")}{leadCreateFields.standardRequired("industry") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="industry" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} placeholder="e.g. IT" />
                      </div>}
                      {leadCreateFields.standardVisible("country") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="country">{leadCreateFields.standardLabel("country", "Country")}{leadCreateFields.standardRequired("country") && <span className="text-destructive"> *</span>}</Label>
                        <CountrySelect id="country" value={form.country} required={leadCreateFields.standardRequired("country")} onValueChange={(value) => setForm((f) => ({ ...f, country: value, state: "", city: "" }))} />
                      </div>}
                      {leadCreateFields.standardVisible("state") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="state">{leadCreateFields.standardLabel("state", "State")}{leadCreateFields.standardRequired("state") && <span className="text-destructive"> *</span>}</Label>
                        <StateSelect id="state" value={form.state} country={form.country} disabled={!form.country} required={leadCreateFields.standardRequired("state")} onValueChange={(value) => setForm((f) => ({ ...f, state: value, city: "" }))} />
                      </div>}
                    </div>

                    {leadCreateFields.standardVisible("city") && <div className="grid min-w-0 content-start gap-1.5">
                      <Label htmlFor="city">{leadCreateFields.standardLabel("city", "City")}{leadCreateFields.standardRequired("city") && <span className="text-destructive"> *</span>}</Label>
                      <CitySelect id="city" country={form.country} state={form.state} value={form.city} required={leadCreateFields.standardRequired("city")} onValueChange={(value) => setForm((f) => ({ ...f, city: value }))} onLocationChange={(location) => setForm((f) => ({ ...f, ...location }))} />
                    </div>}

                    {leadCreateFields.standardVisible("designation") && <div className="grid min-w-0 content-start gap-1.5">
                      <Label htmlFor="designation">{leadCreateFields.standardLabel("designation", "Designation")}{leadCreateFields.standardRequired("designation") && <span className="text-destructive"> *</span>}</Label>
                      <DesignationSelect id="designation" value={form.designation} required={leadCreateFields.standardRequired("designation")} onValueChange={(value) => setForm((f) => ({ ...f, designation: value }))} />
                    </div>}

                    <div className="contents">
                      {leadCreateFields.standardVisible("source") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="source">{leadCreateFields.standardLabel("source", "Source")}{leadCreateFields.standardRequired("source") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="source" value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))} placeholder="manual" />
                      </div>}
                      {leadCreateFields.standardVisible("priority") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="priority">{leadCreateFields.standardLabel("priority", "Priority")}{leadCreateFields.standardRequired("priority") && <span className="text-destructive"> *</span>}</Label>
                        <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                          <SelectTrigger id="priority"><SelectValue placeholder="Priority" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>}
                      {leadCreateFields.standardVisible("value") && <div className="grid min-w-0 content-start gap-1.5">
                        <Label htmlFor="value">{leadCreateFields.standardLabel("value", "Amount")}{leadCreateFields.standardRequired("value") && <span className="text-destructive"> *</span>}</Label>
                        <Input id="value" type="text" inputMode="decimal" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: sanitizeNumericInput(e.target.value) }))} placeholder="0" />
                      </div>}
                    </div>

                    {leadCreateFields.standardVisible("message") && <div className="grid min-w-0 content-start gap-1.5 crm-form-field-wide">
                      <Label htmlFor="message">{leadCreateFields.standardLabel("message", "Message")}{leadCreateFields.standardRequired("message") && <span className="text-destructive"> *</span>}</Label>
                      <Textarea id="message" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Interested in..." rows={3} />
                    </div>}

                    {isAdminOrManager && (
                      (leadCreateFields.standardVisible("assigned_to") && <div className="grid min-w-0 content-start gap-1.5 crm-form-field-wide">
                        <Label htmlFor="assigned_to">{leadCreateFields.standardLabel("assigned_to", "Assign To")}{leadCreateFields.standardRequired("assigned_to") && <span className="text-destructive"> *</span>}</Label>
                        <Select value={form.assigned_to || "__self__"} onValueChange={(v) => setForm((f) => ({ ...f, assigned_to: v === "__self__" ? "" : v }))}>
                          <SelectTrigger id="assigned_to"><SelectValue placeholder="Assign to me (default)" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__self__">— Assign to me —</SelectItem>
                            {users.map((u: any) => (
                              <SelectItem key={u.id} value={String(u.id)}>
                                {u.full_name || u.email} · {u.role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>)
                    )}
                  </div>

                  <CustomFormFields controller={leadCreateFields} title="Lead" />
                  <DialogFooter>
                    <Button intent="secondary" type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                    <Button intent="primary" type="submit" disabled={createLead.isPending}>
                      {createLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Lead
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

            {dashboardFilter && <Button variant="outline" onClick={() => { setDashboardFilter(""); setPage(0); }}>
        {Array.from(new URLSearchParams(dashboardFilter), ([k,v]) => k.replace("dashboard_", "") + " = " + v).join(" · ")} ×
      </Button>}
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard 
            label="Total" 
            value={stats.total} 
            icon={Users} 
            tone="blue" 
            onClick={() => { setStatusFilter("all"); setPage(0); }} 
          />
          <StatCard 
            label="New" 
            value={stats.new} 
            icon={Plus} 
            tone="teal" 
            onClick={() => { setStatusFilter("new"); setPage(0); }} 
          />
          <StatCard 
            label="Contacted" 
            value={stats.contacted} 
            icon={MessageSquare} 
            tone="orange" 
            onClick={() => { setStatusFilter("contacted"); setPage(0); }} 
          />
          <StatCard 
            label="Qualified" 
            value={stats.qualified} 
            icon={Star} 
            tone="violet" 
            onClick={() => { setStatusFilter("qualified"); setPage(0); }} 
          />
          <StatCard 
            label="Won" 
            value={stats.won} 
            icon={Trophy} 
            tone="green" 
            onClick={() => { setStatusFilter("won"); setPage(0); }} 
          />
          <StatCard 
            label="Lost" 
            value={stats.lost} 
            icon={X} 
            tone="red" 
            onClick={() => { setStatusFilter("lost"); setPage(0); }} 
          />
        </div>
      )}

      {/* Filters + Table */}
      <Card className="rounded-2xl border-slate-200/70 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
        <CardContent className="p-3 sm:p-4">
          <div className="flex gap-3 flex-wrap mb-4">
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search name, company, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 rounded-lg border-slate-200 bg-slate-50/60 pl-9 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <ColumnCustomizer controller={columnPrefs} />
            {canBulk && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 gap-2 rounded-xl border-slate-200 bg-white px-4 font-medium text-slate-800 shadow-sm hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800"
                    disabled={selectedLeads.length === 0 || bulkAction.isPending}
                  >
                    {bulkAction.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Actions
                    {selectedLeads.length > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
                        {selectedLeads.length}
                      </span>
                    )}
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <RefreshCw className="mr-2 h-4 w-4" /> Status Change
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      {STATUS_OPTIONS.map((s) => (
                        <DropdownMenuItem
                          key={s.value}
                          onClick={() => {
                            setMoves(selectedLeads.map(l=>({id:l.id,target:s.value,label:statusLabel(s.value,statusLabels)})));
                            setSelectedIds(new Set());
                          }}
                        >
                          {statusLabel(s.value, statusLabels)}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {canAssign && (
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <UserPlus className="mr-2 h-4 w-4" /> Assign To
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="max-h-64 overflow-y-auto">
                        {assignableUsers.length === 0 && (
                          <DropdownMenuItem disabled>No team members</DropdownMenuItem>
                        )}
                        {assignableUsers.map((u: any) => (
                          <DropdownMenuItem
                            key={u.id}
                            onClick={() =>
                              bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: Number(u.id) })
                            }
                          >
                            {u.full_name || u.email}
                            {u.role && <span className="text-xs text-muted-foreground ml-2">{u.role}</span>}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() =>
                            bulkAction.mutate({ kind: "assign", leads: selectedLeads, value: null })
                          }
                        >
                          Unassign
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  )}

                  <DropdownMenuItem
                    onClick={() =>
                      bulkAction.mutate({ kind: "priority", leads: selectedLeads, value: !allPrioritized })
                    }
                  >
                    <Star className="mr-2 h-4 w-4" />
                    {allPrioritized ? "Remove Priority" : "OnPriority"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}


            <Button
              className="relative h-9 rounded-lg bg-blue-600 px-4 text-white shadow-sm hover:bg-blue-700 dark:border dark:border-violet-500 dark:bg-slate-900/80 dark:shadow-[0_0_0_3px_rgba(139,92,246,0.22)] dark:hover:bg-slate-800"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filter
              <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
              {activeFilterCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {filtersOpen && (
            <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white shadow-sm dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-950/80">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 px-4 py-3.5 sm:px-5 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Filters</div>
                    <div className="text-xs text-muted-foreground">
                      Filter by status, priority, assignee or date
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  aria-label="Close filters"
                  onClick={() => setFiltersOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3 xl:grid-cols-6">
                <FilterField icon={CircleDot} label="Status">
                  <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
                    <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      {statusFilter !== "all" && !VALID_STATUSES.includes(statusFilter) && <SelectItem value={statusFilter}>{statusFilter}</SelectItem>}
                      {STATUS_OPTIONS.map((s) => (
  <SelectItem key={s.value} value={s.value}>
    {statusLabel(s.value, statusLabels)}
  </SelectItem>
))}
                    </SelectContent>
                  </Select>
                </FilterField>

                <FilterField icon={Flag} label="Priority">
                  <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v)}>
                    <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"><SelectValue placeholder="Priority" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All priorities</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </FilterField>

                <FilterField icon={Building2} label="Company" htmlFor="lead-company-filter">
                  <Select value={companyFilter ? "name:" + companyFilter : "all"}
                    onValueChange={v => { setCompanyFilter(v === "all" ? "" : v.slice(5)); setPage(0); }}>
                    <SelectTrigger id="lead-company-filter" className="h-9 w-full min-w-0 rounded-lg">
                      <SelectValue placeholder="All Companies" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Companies</SelectItem>
                      {companyNames.map(name => <SelectItem key={name} value={"name:" + name}>{name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FilterField>

                <FilterField icon={Users} label="Assignee" htmlFor="lead-assignee-filter">
                  <Popover open={assigneeOpen} onOpenChange={setAssigneeOpen}>
                    <PopoverTrigger asChild>
                      <Button id="lead-assignee-filter" type="button" variant="outline"
                        className="h-9 w-full min-w-0 justify-between rounded-lg px-3 font-normal">
                        <span className="truncate">{assigneeText || "All assignees"}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-56 p-0">
                      <Command shouldFilter={false}>
                        <CommandInput placeholder="Search assignee..." aria-label="Search assignee"
                          value={assigneeId === null ? assigneeText : ""}
                          onValueChange={(text) => {
                            if (assigneeId !== null) setAssigneeFilter(text.trim());
                            setAssigneeId(null);
                            setAssigneeText(text);
                          }} />
                        <CommandList className="max-h-56">
                          {suggestions.isFetching || assigneeText.trim() !== assigneeFilter ? (
                            <div className="p-3 text-sm text-muted-foreground">Searching…</div>
                          ) : suggestions.error ? (
                            <div className="p-3 text-sm text-destructive">Unable to load assignees</div>
                          ) : !suggestions.data?.length ? (
                            <div className="p-3 text-sm text-muted-foreground">No assignee found</div>
                          ) : suggestions.data.map(person => (
                            <CommandItem key={person.id} value={String(person.id)}
                              onSelect={() => selectAssignee(person.id, person.full_name)}>
                              <span className="truncate">{person.full_name}</span>
                              <span className="ml-auto text-xs text-muted-foreground">#{person.id}</span>
                              {assigneeId === person.id && <span className="text-blue-600">✓</span>}
                            </CommandItem>
                          ))}
                        </CommandList>
                      </Command>
                      <Button type="button" variant="ghost" className="w-full justify-start border-t"
                        onClick={() => selectAssignee(null, "")}>All assignees</Button>
                    </PopoverContent>
                  </Popover>
                </FilterField>

                <FilterField icon={CalendarDays} label="Created from" htmlFor="date-from">
                  <Input
                    id="date-from"
                    type="date"
                    className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </FilterField>

                <FilterField icon={CalendarDays} label="Created to" htmlFor="date-to">
                  <Input
                    id="date-to"
                    type="date"
                    className="h-9 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:scheme-dark"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </FilterField>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 bg-slate-50/60 px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-900/40">
                <span className="text-xs text-muted-foreground">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{totalFiltered}</span> leads match
                </span>
                {activeFilterCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    onClick={clearFilters}
                  >
                    <X className="mr-1 h-3.5 w-3.5" /> Clear filters
                  </Button>
                )}
              </div>
            </div>
          )}

          {loadAllMode && !loadingAll && (
            <div className="mb-3 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
              <span>All <b>{items.length}</b> leads loaded in one table.</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7"
                onClick={() => { setLoadAllMode(false); setSelectedIds(new Set()); }}
              >
                Back to pages
              </Button>
            </div>
          )}

          <div className={`rounded-xl border border-slate-200/70 overflow-hidden dark:border-slate-800 ${loadAllMode ? "max-h-[65vh] overflow-y-auto" : ""}`}>
            <Table className="w-full">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900/60">
                  {canBulk && (
                    <TableHead className="w-10 text-left">
                      <Popover open={selectMenuOpen} onOpenChange={handleSelectMenuOpenChange}>
                        <PopoverTrigger asChild>
                          <span className="inline-flex">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-primary cursor-pointer"
                              checked={allSelected}
                              ref={(el) => { if (el) el.indeterminate = someSelected; }}
                              onChange={() => { }}
                              aria-label="Select leads"
                            />
                          </span>
                        </PopoverTrigger>
                        <PopoverContent
                          align="start"
                          className="w-72 rounded-xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                        >
                          <button
                            type="button"
                            onClick={selectThisPage}
                            className="block w-full rounded-t-xl px-4 pt-4 pb-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">Select entries on this page</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">Select only the currently displayed leads</div>
                          </button>
                          <button
                            type="button"
                            onClick={selectAllEntries}
                            className="block w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">Select all entries</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">Load all leads into one scrollable table</div>
                          </button>
                          <div className="flex justify-end border-t border-slate-200 px-4 py-3 dark:border-slate-700">
                            <Button intent="secondary" variant="outline" size="sm" className="rounded-full" onClick={() => setSelectMenuOpen(false)}>
                              Cancel
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </TableHead>
                  )}
                  {columnPrefs.has("name") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("name", "Name")}</TableHead>}
                  {columnPrefs.has("contact") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("contact", "Contact")}</TableHead>}
                  {columnPrefs.has("status") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("status", "Status")}</TableHead>}
                  {columnPrefs.has("priority") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("priority", "Priority")}</TableHead>}
                  {columnPrefs.has("value") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("value", "Amount")}</TableHead>}
                  {columnPrefs.has("source") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("source", "Source")}</TableHead>}
                  {!isExecutive && (columnPrefs.has("assigned_to") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("assigned_to", "Assigned To")}</TableHead>)}
                  {isSuperadmin && (columnPrefs.has("tenant") && <TableHead className="text-left font-medium text-slate-500 dark:text-slate-300">{columnPrefs.label("tenant", "Tenant")}</TableHead>)}
                  <ExtraColumnHeaders controller={columnPrefs} fixed={["name","contact","status","priority","value","source","assigned_to","tenant"]} />
                      {(canWrite || isSuperadmin) && <TableHead className="w-32 text-left font-medium text-slate-500 dark:text-slate-300 crm-table-action">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {showLoading && (
                  <TableRow>
                    <TableCell colSpan={colCount} className="text-center py-10">
                      <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}

                {error && (
                  <TableRow>
                    <TableCell colSpan={colCount} className="text-center py-10">
                      <div className="text-red-600">
                        <p className="font-semibold">Error loading leads</p>
                        <p className="text-sm mt-1">{String(error)}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}

                {!showLoading && !error && items.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={colCount} className="text-center py-16">
                      <Users className="h-9 w-10 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No leads found.</p>
                    </TableCell>
                  </TableRow>
                )}

                {!showLoading && !error && items.map((lead) => {
                  const amount = getLeadAmount(lead);
                  const assigneeName = lead.assigned_to_name || getUserDisplayName(lead.assigned_to, users);
                  const assigneeUser = lead.assigned_to
                    ? userDirectory.find((x) => String(x.id) === String(lead.assigned_to)) ?? null
                    : null;
                  const isPrioritized = Boolean(lead.custom_fields?.on_priority);
                  return (
                    <TableRow
                      key={lead.id}
                      className={`border-slate-100 transition-colors hover:bg-blue-50/40 dark:border-slate-800/80 dark:hover:bg-slate-800/40 ${selectedIds.has(lead.id) ? "bg-blue-50/60 dark:bg-blue-500/10" : ""}`}
                    >
                      {canBulk && (
                        <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-primary cursor-pointer"
                            checked={selectedIds.has(lead.id)}
                            onChange={() => toggleOne(lead.id)}
                            aria-label={`Select ${lead.name ?? "lead"}`}
                          />
                        </TableCell>
                      )}
                      {columnPrefs.has("name") && <TableCell className="text-left">
                        <div className="flex items-center justify-start gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColors[lead.id % avatarColors.length]}`}
                          >
                            {getInitials(lead.name, lead.email)}
                          </div>
                          <div className="min-w-0 text-left">
                            <div className="font-medium text-slate-800 dark:text-white">{lead.name || "—"}</div>
                            {(lead.company || lead.company_name) && (
                              <div className="text-xs text-muted-foreground">{lead.company || lead.company_name}</div>
                            )}
                          </div>
                        </div>
                      </TableCell>}
                      {columnPrefs.has("contact") && <TableCell className="text-left">
                        <div className="flex items-center justify-start gap-1.5 text-sm text-slate-700 dark:text-slate-200">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <CopyField value={lead.email} />
                        </div>
                        {lead.phone && (
                          <div className="mt-0.5 flex items-center justify-start gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                            <CopyField value={lead.phone} phone />
                          </div>
                        )}
                      </TableCell>}

                      {/* ⭐ STATUS — clickable dropdown */}
                      {columnPrefs.has("status") && <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
                        {canChangeStatus ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change status">
                                <StatusBadge status={lead.status} labels={statusLabels} />
                              </button>
                            </DropdownMenuTrigger>
                           <DropdownMenuContent align="start" className={PILL_MENU}>
  {STATUS_OPTIONS.map((s) => (
    <div
      key={s.value}
      className="flex items-center gap-1 rounded-lg px-1 py-1 hover:bg-slate-50 dark:hover:bg-slate-800"
    >
      {editingStatusKey === s.value ? (
        <>
          <Input
            autoFocus
            value={statusDraft}
            maxLength={40}
            onChange={(e) => setStatusDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();

                const label = statusDraft.trim();

                if (!label) {
                  toast.error("Status name cannot be empty");
                  return;
                }

                renameLeadStatus.mutate({
                  status: s.value,
                  label,
                });
              }

              if (e.key === "Escape") {
                setEditingStatusKey(null);
                setStatusDraft("");
              }
            }}
            className="h-8 min-w-0 flex-1"
          />

          <button
            type="button"
            disabled={renameLeadStatus.isPending}
            onClick={() => {
              const label = statusDraft.trim();

              if (!label) {
                toast.error("Status name cannot be empty");
                return;
              }

              renameLeadStatus.mutate({
                status: s.value,
                label,
              });
            }}
            className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 dark:hover:bg-emerald-500/10"
            title="Save status name"
          >
            <Check className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingStatusKey(null);
              setStatusDraft("");
            }}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
            title="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
  setMoves([{id:lead.id,target:s.value,label:statusLabel(s.value,statusLabels)}]);
}}
            className={`${PILL_ITEM} min-w-0 flex-1`}
          >
            <MenuPill
              kind="status"
              value={s.value}
              label={statusLabel(s.value, statusLabels)}
            />

            {lead.status === s.value && (
              <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingStatusKey(s.value);
              setStatusDraft(statusLabel(s.value, statusLabels));
            }}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
            title={`Rename ${statusLabel(s.value, statusLabels)}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </>
      )}
    </div>
  ))}
</DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <StatusBadge status={lead.status} labels={statusLabels} />
                        )}
                      </TableCell>}

                      {/* ⭐ PRIORITY — clickable dropdown */}
                      {columnPrefs.has("priority") && <TableCell className="text-left" onClick={(e) => e.stopPropagation()}>
                        {canQuickAct ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button type="button" className={CELL_TRIGGER + " rounded-full p-0.5"} title="Change priority">
                                <PriorityBadge priority={lead.priority} />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className={PILL_MENU}>
                              {PRIORITY_OPTIONS.map((o) => (
                                <DropdownMenuItem
                                  key={o.value}
                                  onClick={() => {
                                    if (lead.priority !== o.value)
                                      changePriority.mutate({ id: lead.id, priority: o.value });
                                  }}
                                  className={PILL_ITEM}
                                >
                                  <MenuPill kind="priority" value={o.value} label={o.label} />
                                  {lead.priority === o.value && <Check className="h-4 w-4 text-slate-700 dark:text-slate-200" />}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <PriorityBadge priority={lead.priority} />
                        )}
                      </TableCell>}
                      {columnPrefs.has("value") && <TableCell className="text-left text-sm font-semibold text-slate-800 dark:text-white">
                        {amount > 0 ? formatCurrency(amount) : "—"}
                      </TableCell>}
                      {columnPrefs.has("source") && <TableCell className="text-left">
                        <span
                          className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-medium capitalize ${sourceColors[(lead.source || "").toLowerCase()] || "bg-slate-100 text-slate-600"
                            }`}
                        >
                          {lead.source}
                        </span>
                      </TableCell>}

                      {/* ⭐ ASSIGNED TO — searchable dropdown */}
                      {!isExecutive && (
                        (columnPrefs.has("assigned_to") && <TableCell className="text-left text-sm" onClick={(e) => e.stopPropagation()}>
                          {canAssign ? (
                            <AssigneeCell
                              lead={lead}
                              options={assigneeOptions}
                              currentUserId={currentUserId}
                              assigneeName={assigneeName}
                              assignee={assigneeUser}
                              onAssign={(id) => assignLead.mutate({ id: lead.id, assigned_to: id })}
                            />
                          ) : assigneeName || lead.assigned_to ? (
                            <div className="flex items-center justify-start gap-2 text-slate-700 dark:text-slate-200">
                              <AssigneeAvatar id={lead.assigned_to} name={assigneeName ?? `User #${lead.assigned_to}`} />
                              <div className="min-w-0">
                                <div className="font-medium">{assigneeName ?? `User #${lead.assigned_to}`}</div>
                                <AssigneeContact user={assigneeUser} />
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>)
                      )}

                      {isSuperadmin && (
                        (columnPrefs.has("tenant") && <TableCell className="text-left">
                          <span className="inline-block rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
                            {(() => {
                              const t = tenants?.find((t) => t.id === lead.tenant_id);
                              return t ? tenantLabel(t) : lead.tenant_id;
                            })()}
                          </span>
                        </TableCell>)
                      )}

                      {/* ⭐ ACTIONS — only direct buttons, no dropdown */}
                      <ExtraColumnCells controller={columnPrefs} fixed={["name","contact","status","priority","value","source","assigned_to","tenant"]} record={lead} />
                      {(canWrite || isSuperadmin) && (
                        <TableCell className="text-left crm-table-action" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-start gap-1.5">
                            {/* View 360° — now a direct button */}
                            <Button intent="view"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/30 dark:hover:text-blue-200"
                              title="View 360°"
                              aria-label="View 360°"
                              onClick={() => setView360Id(lead.id)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>

                            {/* Edit — now a direct button */}
                           {canEditLead && (
  <Button intent="edit"
    variant="ghost"
    size="icon"
    onClick={() => openEditFromRow(lead)}
  >
    <Pencil />
  </Button>
)}

                            {canQuickAct && (
                              <>
                                {/* Schedule */}
                                <Button intent="schedule"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30 dark:hover:text-indigo-200"
                                  title="Schedule activity"
                                  aria-label="Schedule activity"
                                  onClick={() => openScheduleDialog(lead)}
                                >
                                  <CalendarClock className="h-3.5 w-3.5" />
                                </Button>

                                {/* Priority toggle */}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`crm-row-icon ${isPrioritized
                                    ? "bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 dark:hover:bg-amber-500/30"
                                    : "bg-slate-50 hover:bg-amber-50 dark:bg-slate-800 dark:hover:bg-slate-700"
                                    }`}
                                  title={isPrioritized ? "Remove priority" : "Mark as priority"}
                                  aria-label={isPrioritized ? "Remove priority" : "Mark as priority"}
                                  disabled={pendingPriorityId === lead.id}
                                  onClick={() => togglePriority.mutate({ lead, on: !isPrioritized })}
                                >
                                  {pendingPriorityId === lead.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Star
                                      className={`h-3.5 w-3.5 ${isPrioritized
                                        ? "fill-amber-400 text-amber-500"
                                        : "text-slate-400"
                                        }`}
                                    />
                                  )}
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {totalFiltered > 0 && !loadAllMode && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              {/* LEFT: showing + rows per page */}
              <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
                <span>
                  Showing{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {rangeStart}–{rangeEnd}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">{totalFiltered}</span>{" "}
                  leads
                </span>

                <span className="hidden h-4 w-px bg-slate-300 dark:bg-slate-700 sm:block" />

                <div className="flex items-center gap-2">
                  <span>Rows per page</span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(v) => {
                      setPageSize(Number(v));
                      setPage(0);
                    }}
                  >
                    <SelectTrigger className="h-9 w-24 rounded-xl border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZE_OPTIONS.map((n) => (
                        <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* RIGHT: Prev  1 2  Next */}
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-700 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  disabled={safePage === 0}
                  onClick={() => setPage(safePage - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>

                {pageNumbers.map((p) => (
                  <Button
                    key={p}
                    variant="outline"
                    className={`h-9 w-9 rounded-xl p-0 font-medium shadow-none ${p === safePage
                      ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
                      : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    onClick={() => setPage(p)}
                  >
                    {p + 1}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  className="h-9 gap-1 rounded-xl border-slate-200 bg-white px-3 font-medium text-slate-900 shadow-none hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  disabled={safePage + 1 >= totalPages}
                  onClick={() => setPage(safePage + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Lead Dialog */}
      <Dialog open={!!viewingLead} onOpenChange={(open) => { if (!open) setViewingLead(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          {viewingLead && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {viewingLead.name || "Lead"}
                  {viewLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </DialogTitle>
                <DialogDescription>
                  {[viewingLead.designation, viewingLead.company].filter(Boolean).join(" · ") || "Lead details"}
                </DialogDescription>
              </DialogHeader>

              <div className="flex gap-2">
                <Badge className={`${statusColors[viewingLead.status] || "bg-gray-100 text-gray-700"} border-0`}>
                  {statusLabel(viewingLead.status, statusLabels)}
                </Badge>
                <Badge className={`${priorityColors[viewingLead.priority] || "bg-gray-100 text-gray-700"} border-0 capitalize`}>
                  {viewingLead.priority || "—"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-2">
                <DetailRow label="Email" value={viewingLead.email} />
                <DetailRow label="Phone" value={viewingLead.phone} />
                <DetailRow label="Company" value={viewingLead.company} />
                <DetailRow label="Designation" value={viewingLead.designation} />
                <DetailRow label="Industry" value={getExtra(viewingLead, "industry")} />
                <DetailRow
                  label="Location"
                  value={[getExtra(viewingLead, "city"), getExtra(viewingLead, "country")].filter(Boolean).join(", ")}
                />
                <DetailRow label="Source" value={viewingLead.source} />
                <DetailRow
                  label="Amount"
                  value={getLeadAmount(viewingLead) > 0 ? formatCurrency(getLeadAmount(viewingLead)) : null}
                />
                {viewingLead.assigned_to && (
                  <DetailRow
                    label="Assigned To"
                    value={
                      getUserDisplayName(viewingLead.assigned_to, users) ||
                      `User #${viewingLead.assigned_to}`
                    }
                  />
                )}
                <DetailRow
                  label="Created"
                  value={new Date(viewingLead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                />
                <div className="col-span-2">
                  <DetailRow label="Message" value={viewingLead.message} />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewingLead(null)}>Close</Button>
                {canWrite && (
                  <Button
                    disabled={viewLoading}
                    onClick={() => {
                      const lead = viewingLead;
                      setViewingLead(null);
                      openEditDialog(lead);
                    }}
                  >
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Lead Dialog */}
      <Dialog open={!!editingLead} onOpenChange={(open) => { if (!open) closeEditDialog(); }}>
        <DialogContent formLayout>
          {editingLead && editForm && (
            <form onSubmit={handleUpdateSubmit}>
              <DialogHeader><DialogTitle className="flex items-center gap-2.5"><span className="crm-form-icon"><Pencil /></span>Edit Lead</DialogTitle></DialogHeader>
              <div className="crm-form-grid">
                {leadEditFields.standardVisible("name") && <div className="grid gap-2">
                  <Label htmlFor="edit-name">{leadEditFields.standardLabel("name", "Name")}{leadEditFields.standardRequired("name") && <span className="text-destructive"> *</span>}</Label>
                  <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm((f) => f && { ...f, name: e.target.value })} placeholder="Jane Doe" />
                </div>}
                {leadEditFields.standardVisible("email") && <div className="grid gap-2">
                  <Label htmlFor="edit-email">{leadEditFields.standardLabel("email", "Email")}{leadEditFields.standardRequired("email") && <span className="text-destructive"> *</span>}</Label>
                  <Input id="edit-email" type="email" required={leadEditFields.standardRequired("email")} value={editForm.email} onChange={(e) => setEditForm((f) => f && { ...f, email: e.target.value })} placeholder="jane@example.com" />
                </div>}
                <div className="contents">
                  {leadEditFields.standardVisible("phone") && <div className="grid gap-2">
                    <Label htmlFor="edit-phone">{leadEditFields.standardLabel("phone", "Phone")}{leadEditFields.standardRequired("phone") && <span className="text-destructive"> *</span>}</Label>
                    <Input id="edit-phone" value={editForm.phone} onChange={(e) => setEditForm((f) => f && { ...f, phone: e.target.value })} placeholder="9876543210" />
                  </div>}
                  {leadEditFields.standardVisible("alternate_phone") && <div className="grid gap-2">
                    <Label htmlFor="edit-alternate_phone">{leadEditFields.standardLabel("alternate_phone", "Alternate Number")}{leadEditFields.standardRequired("alternate_phone") && <span className="text-destructive"> *</span>}</Label>
                    <Input id="edit-alternate_phone" value={editForm.alternate_phone} onChange={(e) => setEditForm((f) => f && { ...f, alternate_phone: e.target.value })} placeholder="9876543210" />
                  </div>}
                  {leadEditFields.standardVisible("company") && <div className="grid gap-2">
                    <Label htmlFor="edit-company">{leadEditFields.standardLabel("company", "Company")}{leadEditFields.standardRequired("company") && <span className="text-destructive"> *</span>}</Label>
                    <Input id="edit-company" value={editForm.company} onChange={(e) => setEditForm((f) => f && { ...f, company: e.target.value })} placeholder="Acme Inc." />
                  </div>}
                </div>
                <div className="contents">
                  {leadEditFields.standardVisible("industry") && <div className="grid gap-2">
                    <Label htmlFor="edit-industry">{leadEditFields.standardLabel("industry", "Industry")}{leadEditFields.standardRequired("industry") && <span className="text-destructive"> *</span>}</Label>
                    <Input id="edit-industry" value={editForm.industry} onChange={(e) => setEditForm((f) => f && { ...f, industry: e.target.value })} placeholder="e.g. IT" />
                  </div>}
                  {leadEditFields.standardVisible("country") && <div className="grid gap-2">
                    <Label htmlFor="edit-country">{leadEditFields.standardLabel("country", "Country")}{leadEditFields.standardRequired("country") && <span className="text-destructive"> *</span>}</Label>
                    <CountrySelect id="edit-country" value={editForm.country} required={leadEditFields.standardRequired("country")} onValueChange={(value) => setEditForm((f) => f && { ...f, country: value, state: "", city: "" })} />
                  </div>}
                {leadEditFields.standardVisible("state") && <div className="grid gap-2">
                  <Label htmlFor="edit-state">{leadEditFields.standardLabel("state", "State")}{leadEditFields.standardRequired("state") && <span className="text-destructive"> *</span>}</Label>
                  <StateSelect id="edit-state" country={editForm.country} value={editForm.state} disabled={!editForm.country} required={leadEditFields.standardRequired("state")} onValueChange={(value) => setEditForm((f) => f && { ...f, state: value, city: "" })} />
                </div>}
                  {leadEditFields.standardVisible("city") && <div className="grid gap-2">
                    <Label htmlFor="edit-city">{leadEditFields.standardLabel("city", "City")}{leadEditFields.standardRequired("city") && <span className="text-destructive"> *</span>}</Label>
                    <CitySelect id="edit-city" country={editForm.country} state={editForm.state} value={editForm.city} required={leadEditFields.standardRequired("city")} onValueChange={(value) => setEditForm((f) => f && { ...f, city: value })} onLocationChange={(location) => setEditForm((f) => f && { ...f, ...location })} />
                  </div>}
                </div>
                {leadEditFields.standardVisible("designation") && <div className="grid gap-2">
                  <Label htmlFor="edit-designation">{leadEditFields.standardLabel("designation", "Designation")}{leadEditFields.standardRequired("designation") && <span className="text-destructive"> *</span>}</Label>
                  <DesignationSelect id="edit-designation" value={editForm.designation} required={leadEditFields.standardRequired("designation")} onValueChange={(value) => setEditForm((f) => f && { ...f, designation: value })} />
                </div>}
                {leadEditFields.standardVisible("message") && <div className="grid gap-2 crm-form-field-wide">
                  <Label htmlFor="edit-message">{leadEditFields.standardLabel("message", "Message")}{leadEditFields.standardRequired("message") && <span className="text-destructive"> *</span>}</Label>
                  <Textarea id="edit-message" value={editForm.message} onChange={(e) => setEditForm((f) => f && { ...f, message: e.target.value })} rows={3} />
                </div>}
                <div className="contents">
                  {leadEditFields.standardVisible("status") && <div className="grid gap-2">
                    <Label htmlFor="edit-status">{leadEditFields.standardLabel("status", "Status")}{leadEditFields.standardRequired("status") && <span className="text-destructive"> *</span>}</Label>
                    <Select value={editForm.status} onValueChange={(v) => setEditForm((f) => f && { ...f, status: v })}>
                      <SelectTrigger id="edit-status"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
  <SelectItem key={s.value} value={s.value}>
    {statusLabel(s.value, statusLabels)}
  </SelectItem>
))}
                      </SelectContent>
                    </Select>
                  </div>}
                  {leadEditFields.standardVisible("priority") && <div className="grid gap-2">
                    <Label htmlFor="edit-priority">{leadEditFields.standardLabel("priority", "Priority")}{leadEditFields.standardRequired("priority") && <span className="text-destructive"> *</span>}</Label>
                    <Select value={editForm.priority} onValueChange={(v) => setEditForm((f) => f && { ...f, priority: v })}>
                      <SelectTrigger id="edit-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>}
                  {leadEditFields.standardVisible("value") && <div className="grid gap-2">
                    <Label htmlFor="edit-value">{leadEditFields.standardLabel("value", "Amount")}{leadEditFields.standardRequired("value") && <span className="text-destructive"> *</span>}</Label>
                    <Input id="edit-value" type="text" inputMode="decimal" value={editForm.value} onChange={(e) => setEditForm((f) => f && { ...f, value: sanitizeNumericInput(e.target.value) })} placeholder="0" />
                  </div>}
                </div>
              </div>

              <CustomFormFields controller={leadEditFields} title="Lead" />
              <DialogFooter className="flex items-center justify-between sm:justify-between">
                {isAdminOrManager && <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                  <AlertDialogTrigger asChild>
                    <Button intent="danger" type="button" variant="destructive" size="sm">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete {editingLead.name || "this lead"}. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteConfirmed} disabled={deleteLead.isPending} className="bg-red-600 hover:bg-red-700">
                        {deleteLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>}

                <div className="flex gap-2">
                  <Button intent="secondary" type="button" variant="outline" onClick={closeEditDialog}>Cancel</Button>
                  <Button intent="primary" type="submit" disabled={updateLead.isPending}>
                    {updateLead.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </div>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Schedule Activity Dialog */}
      <Dialog open={!!scheduleFor} onOpenChange={(open) => { if (!open) closeScheduleDialog(); }}>
        <DialogContent formLayout>
          <form onSubmit={handleScheduleSubmit}>
            <DialogHeader>
              <DialogTitle>Schedule Activity</DialogTitle>
              <DialogDescription>
                Schedule an activity for <strong>{scheduleFor?.name || scheduleFor?.email || "this lead"}</strong>. You'll get a reminder before it starts.
              </DialogDescription>
            </DialogHeader>

            {!activityDetails ? <>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="sch-type">Activity Type</Label>
                  <Select
                    value={scheduleForm.activity_type}
                    onValueChange={(v) => setScheduleForm((f) => ({ ...f, activity_type: v }))}
                  >
                    <SelectTrigger id="sch-type"><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeScheduleDialog}>Cancel</Button>
                <Button type="submit">Next</Button>
              </DialogFooter>
            </> : <>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="sch-when">{ACTIVITY_TYPES.find(t => t.value === scheduleForm.activity_type)?.label} scheduled time <span className="text-destructive" aria-hidden="true">*</span></Label>
                <div className="relative">
                  <Input
                    id="sch-when"
                    type="datetime-local"
                    value={scheduleForm.scheduled_at}
                    onChange={(e) => setScheduleForm((f) => ({ ...f, scheduled_at: e.target.value }))}
                    className="h-9 pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                  />
                  <CalendarClock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="sch-duration">Duration (minutes)</Label>
                  <Input
                    id="sch-duration"
                    inputMode="numeric"
                    value={scheduleForm.duration_minutes}
                    onChange={(e) =>
                      setScheduleForm((f) => ({ ...f, duration_minutes: sanitizeIntInput(e.target.value) }))
                    }
                    placeholder="30"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="sch-reminder">Remind me (minutes before)</Label>
                  <Input
                    id="sch-reminder"
                    inputMode="numeric"
                    value={scheduleForm.reminder_minutes_before}
                    onChange={(e) =>
                      setScheduleForm((f) => ({ ...f, reminder_minutes_before: sanitizeIntInput(e.target.value) }))
                    }
                    placeholder="15"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <div className="grid gap-2">
                  <Label htmlFor="sch-priority">Priority</Label>
                  <Select
                    value={scheduleForm.priority}
                    onValueChange={(v) => setScheduleForm((f) => ({ ...f, priority: v }))}
                  >
                    <SelectTrigger id="sch-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sch-title">Title (optional)</Label>
                <Input
                  id="sch-title"
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Defaults to activity and lead name" maxLength={255}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sch-notes">Notes</Label>
                <Textarea
                  id="sch-notes"
                  rows={3}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Agenda, talking points..."
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sch-file">Attachment (optional, max 10 MB)</Label>
                <input
                  id="sch-file"
                  ref={scheduleFileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.txt,.csv,.zip"
                  className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (f && f.size > 10 * 1024 * 1024) {
                      toast.error("File too large (max 10 MB)");
                      e.target.value = "";
                      setScheduleFile(null);
                      return;
                    }
                    setScheduleFile(f);
                  }}
                />
              </div>
            </div>

            <CustomFormFields controller={scheduleFields} title="Lead schedule" />
            <DialogFooter>
              <Button intent="secondary" type="button" variant="outline" disabled={createSchedule.isPending} onClick={() => setActivityDetails(false)}>Back</Button>
              <Button type="submit" disabled={createSchedule.isPending}>
                {createSchedule.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Schedule
              </Button>
            </DialogFooter>
            </>}
          </form>
        </DialogContent>
      </Dialog>

      {/* Import Result Dialog */}
      <Dialog open={importResultOpen} onOpenChange={setImportResultOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Import Complete</DialogTitle>
            <DialogDescription>Here's a summary of your CSV import.</DialogDescription>
          </DialogHeader>
          {importResult && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Total Rows</div>
                  <div className="text-xl font-bold mt-1">{importResult.total_rows}</div>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Imported</div>
                  <div className="text-xl font-bold mt-1 text-green-600">{importResult.imported}</div>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Failed</div>
                  <div className="text-xl font-bold mt-1 text-red-600">{importResult.failed}</div>
                </div>
              </div>
              {importResult.errors.length > 0 && (
                <div className="rounded-lg border p-3 max-h-48 overflow-y-auto">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Errors</div>
                  <ul className="space-y-1 text-sm text-red-600 list-disc list-inside">
                    {importResult.errors.map((err, i) => (<li key={i}>{String(err)}</li>))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setImportResultOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImportLeadsFormatDialog
        open={importGuideOpen}
        onOpenChange={setImportGuideOpen}
        onChooseFile={() => { setImportGuideOpen(false); handleImportClick(); }}
      />
      {moves.length > 0 && <StageFlow key={moves[0].id} move={moves[0]}
        close={advance=>setMoves(prev=>advance?prev.slice(1):[])} />}
      {/* ⭐ 360° Lead View — right-side panel (see components/leads/Lead360Dialog.tsx) */}
      <Lead360Dialog
        leadId={view360Id}
        open={!!view360Id}
        onOpenChange={(v) => { if (!v) setView360Id(null); }}
        onEdit={async (profile) => {
  if (!canEditLead) return;

  const found = items.find((l) => l.id === profile.id);
  if (found) {
    await openEditFromRow(found);
  }
}}
        onSchedule={(profile) => {
          const found = items.find((l) => l.id === profile.id);
          if (found) {
            openScheduleDialog(found);
          }
        }}
      />
    </div>
  );
}

// ============ HELPER ============
const statTones: Record<string, { card: string; icon: string }> = {
  blue: {
    card: "from-blue-50 to-white border-blue-100 dark:from-blue-950 dark:to-slate-950 dark:border-blue-500/40",
    icon: "bg-blue-100 text-blue-600 dark:bg-blue-500/25 dark:text-blue-300",
  },
  teal: {
    card: "from-teal-50 to-white border-teal-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
    icon: "bg-teal-500 text-white dark:bg-emerald-500",
  },
  orange: {
    card: "from-orange-50 to-white border-orange-100 dark:from-orange-950 dark:to-slate-950 dark:border-orange-500/40",
    icon: "bg-orange-100 text-orange-600 dark:bg-orange-500/30 dark:text-orange-300",
  },
  violet: {
    card: "from-violet-50 to-white border-violet-100 dark:from-violet-950 dark:to-slate-950 dark:border-violet-500/40",
    icon: "bg-violet-500 text-white",
  },
  green: {
    card: "from-green-50 to-white border-green-100 dark:from-emerald-950 dark:to-slate-950 dark:border-emerald-500/40",
    icon: "bg-green-100 text-green-600 dark:bg-emerald-500/25 dark:text-emerald-300",
  },
  red: {
    card: "from-red-50 to-white border-red-100 dark:from-red-950 dark:to-slate-950 dark:border-red-500/40",
    icon: "bg-red-500 text-white",
  },
};

function StatCard({
  label, value, icon: Icon, tone, onClick,
}: {
  label: string;
  value: number;
  icon: IconType;
  tone: keyof typeof statTones;
  onClick?: () => void; // <-- Add this
}) {
  const t = statTones[tone];
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-3 sm:gap-4 rounded-2xl border bg-linear-to-br p-3 sm:p-4 shadow-sm transition-all ${
        onClick ? "cursor-pointer hover:shadow-md" : ""
      } ${t.card}`}
    >
      <div className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full ${t.icon}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="truncate text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-300">{label}</div>
        <div className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">{value}</div>
      </div>
    </div>
  );
}

const PILL_BASE = "inline-flex items-center rounded-full text-xs font-semibold";

function StatusBadge({
  status,
  labels = {},
}: {
  status: string;
  labels?: Record<string, string>;
}) {
  const Icon = statusIcons[status];
  return (
    <span className={`${PILL_BASE} ${statusColors[status] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
      {Icon && <Icon className="h-3 w-3" />}
      {statusLabel(status, labels)}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const Icon = priorityIcons[priority];
  return (
    <span className={`${PILL_BASE} ${priorityColors[priority] || "bg-gray-100 text-gray-700"} gap-1 px-2.5 py-0.5 capitalize`}>
      {Icon && <Icon className="h-3 w-3" />}
      {priority || "—"}
    </span>
  );
}

/** Plain pill used inside the status / priority popovers (no icon, like the reference). */
function MenuPill({ kind, value, label }: { kind: "status" | "priority"; value: string; label: string }) {
  const cls = kind === "status" ? statusColors[value] : priorityColors[value];
  return (
    <span className={`${PILL_BASE} ${cls || "bg-gray-100 text-gray-700"} px-3 py-0.5`}>
      {label}
    </span>
  );
}

function pickPhone(u: any): string | null {
  if (!u) return null;
  const v =
    u.phone ?? u.mobile ?? u.phone_number ?? u.mobile_number ?? u.contact_number ??
    u.phoneNumber ?? u.mobileNumber ?? u.contact_phone ??
    u.profile?.phone ?? u.profile?.mobile ?? null;
  return v ? String(v) : null;
}

/** Email + phone of an assignee, shown under the name. Renders nothing if the API sent neither. */
function AssigneeContact({ user }: { user?: any }) {
  if (!user) return null;
  const email = user.email as string | undefined;
  const phone = pickPhone(user) ?? undefined;
  if (!email && !phone) return null;
  return (
    <span className="mt-0.5 block space-y-0.5 text-xs font-normal text-muted-foreground">
      {email && (
        <span className="flex items-center gap-1.5">
          <Mail className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{email}</span>
        </span>
      )}
      {phone && (
        <span className="flex items-center gap-1.5">
          <Phone className="h-3 w-3 shrink-0 text-slate-400" />
          {phone}
        </span>
      )}
    </span>
  );
}

function AssigneeAvatar({ id, name, size = "sm" }: { id: number | string | null | undefined; name: string; size?: "sm" | "md" }) {
  const color = ASSIGNEE_AVATAR_COLORS[Math.abs(Number(id) || 0) % ASSIGNEE_AVATAR_COLORS.length];
  const dim = size === "md" ? "h-9 w-9 text-xs" : "h-8 w-8 text-[11px]";
  return (
    <span className={`flex ${dim} shrink-0 items-center justify-center rounded-full font-semibold text-white ${color}`}>
      {getInitials(name)}
    </span>
  );
}

function AssigneeCell({
  lead, options, currentUserId, assigneeName, assignee, onAssign,
}: {
  lead: Lead;
  options: any[];
  currentUserId: number | null;
  assigneeName: string | null;
  assignee?: any;
  onAssign: (id: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((u: any) =>
      [u.full_name, u.name, u.email, u.role].some((v) => String(v ?? "").toLowerCase().includes(needle))
    );
  }, [options, q]);

  const label = assigneeName ?? (lead.assigned_to ? `User #${lead.assigned_to}` : null);

  return (
    <DropdownMenu open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title="Change assignee"
          className={CELL_TRIGGER + " flex items-center gap-2 rounded-lg px-1.5 py-1 text-left"}
        >
          {label ? (
            <>
              <AssigneeAvatar id={lead.assigned_to} name={label} />
              <span className="min-w-0">
                <span className="block font-medium text-slate-800 dark:text-slate-100">{label}</span>
                <AssigneeContact user={assignee} />
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <UserPlus className="h-3.5 w-3.5" /> Assign
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="Search members..."
            className="h-10 w-full rounded-xl border border-blue-500 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none ring-2 ring-blue-500/15 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="max-h-64 space-y-0.5 overflow-y-auto">
          {shown.length === 0 && (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">No members found</div>
          )}
          {shown.map((u: any) => {
            const name = u.full_name || u.name || u.email;
            const active = String(lead.assigned_to) === String(u.id);
            const isMe = currentUserId != null && Number(u.id) === currentUserId;
            return (
              <DropdownMenuItem
                key={u.id}
                onClick={() => { if (!active) onAssign(Number(u.id)); }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 focus:bg-slate-50 dark:focus:bg-slate-800"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <AssigneeAvatar id={u.id} name={name} size="md" />
                  <span className="min-w-0 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    {name}{isMe ? " (You)" : ""}
                    {u.role && <span className="ml-2 text-xs font-normal text-muted-foreground">{u.role}</span>}
                  </span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
              </DropdownMenuItem>
            );
          })}
        </div>

        {lead.assigned_to && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onAssign(null)}
              className="cursor-pointer rounded-lg text-destructive focus:text-destructive"
            >
              Unassign
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="text-sm mt-1 wrap-break-word whitespace-pre-wrap">{value || "—"}</div>
    </div>
  );
}

function FilterField({
  icon: Icon, label, htmlFor, children,
}: {
  icon: IconType;
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label
        htmlFor={htmlFor}
        className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
      >
        <Icon className="h-3.5 w-3.5" /> {label}
      </Label>
      {children}
    </div>
  );
}

