// // // src/routes/_authenticated/fintech.applications.tsx — Applications + persistent Loan 360 panel
// // import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// // import { defineRoute } from "@/lib/router-compat";
// // import {
// //   Search, Plus, X, FileStack, Clock, CheckCircle2, IndianRupee, Upload, Download, Trash2,
// //   Check, Ban, ArrowRightLeft, ChevronDown, Pencil, UserPlus, FileText,
// // } from "lucide-react";
// // import {
// //   api, downloadKyc, downloadSanctionLetter, useApi, useLoanStats, STAGES, LOAN_TYPES, EMPLOYMENT_TYPES,
// //   DOC_TYPES, PAN_RE, Loan, Lender, Loan360, LoanStage, EligibleLender, BulkResult, detailText,
// //   inr, inrCompact, fmtDate, fmtDateTime, label,
// // } from "@/lib/fintech-api";
// // import {
// //   PageHeader, StatCard, Card, StageBadge, StatusBadge, Modal, Field, Tabs, Loading, Empty, ErrorBox, Notice,
// //   PromptModal, inputCls, btnPrimary, btnGhost, th, td,
// // } from "@/components/fintech/ui";
// // import { StageModal } from "@/components/fintech/stage-modal";
// // import { cn } from "@/lib/utils";

// // export const Route = defineRoute("/_authenticated/fintech/applications")({
// //   head: () => ({ meta: [{ title: "Applications — Fintech DSA" }] }),
// //   component: ApplicationsPage,
// // });

// // const PAGE = 20;
// // const BULK_STAGES = STAGES.filter((s) => !["sanctioned", "disbursed"].includes(s.value)); // need per-loan amounts

// // function ApplicationsPage() {
// //   const [rows, setRows] = useState<Loan[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [more, setMore] = useState(true);
// //   const [error, setError] = useState("");
// //   const [search, setSearch] = useState("");
// //   const [q, setQ] = useState("");
// //   const [stage, setStage] = useState("");
// //   const [loanType, setLoanType] = useState("");
// //   const [lenderId, setLenderId] = useState("");
// //   const [agentId, setAgentId] = useState("");
// //   const [dateFrom, setDateFrom] = useState("");
// //   const [dateTo, setDateTo] = useState("");
// //   const [selected, setSelected] = useState<number[]>([]);
// //   const [active, setActive] = useState<number | null>(null);
// //   const [creating, setCreating] = useState(false);
// //   const [editing, setEditing] = useState<Loan | null>(null);
// //   const [fromLead, setFromLead] = useState(false);
// //   const [bulkStage, setBulkStage] = useState<LoanStage | "">("");
// //   const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
// //   const [stageFor, setStageFor] = useState<Loan | null>(null);
// //   const [nonce, setNonce] = useState(0); // bump → 360 panel reloads

// //   const stats = useLoanStats();
// //   const lenders = useApi<Lender[]>("/lenders", { limit: 500 });
// //   const lenderName = useMemo(() => Object.fromEntries((lenders.data ?? []).map((l) => [l.id, l.name])), [lenders.data]);
// //   const appNo = useMemo(() => Object.fromEntries(rows.map((r) => [r.id, r.application_number])), [rows]);

// //   useEffect(() => { const t = setTimeout(() => setQ(search), 300); return () => clearTimeout(t); }, [search]);

// //   const fetchPage = useCallback(async (skip: number, replace: boolean) => {
// //     setLoading(true); setError("");
// //     try {
// //       const data = await api<Loan[]>("/loans", {
// //         query: {
// //           stage, loan_type: loanType, lender_id: lenderId, search: q, agent_id: agentId,
// //           date_from: dateFrom ? `${dateFrom}T00:00:00` : "", date_to: dateTo ? `${dateTo}T23:59:59` : "",
// //           skip, limit: PAGE,
// //         },
// //       });
// //       setRows((p) => (replace ? data : [...p, ...data]));
// //       setMore(data.length === PAGE);
// //     } catch (e: any) { setError(e.message); } finally { setLoading(false); }
// //   }, [stage, loanType, lenderId, q, agentId, dateFrom, dateTo]);

// //   useEffect(() => { setSelected([]); fetchPage(0, true); }, [fetchPage]);

// //   const patchRow = (l: Loan) => setRows((p) => p.map((r) => (r.id === l.id ? { ...r, ...l } : r)));
// //   const allChecked = rows.length > 0 && selected.length === rows.length;
// //   const hasFilters = !!(stage || loanType || lenderId || search || agentId || dateFrom || dateTo);
// //   const clearFilters = () => { setSearch(""); setStage(""); setLoanType(""); setLenderId(""); setAgentId(""); setDateFrom(""); setDateTo(""); };

// //   async function applyBulk() {
// //     if (!bulkStage || !selected.length) return;
// //     let rejection_reason: string | undefined;
// //     if (bulkStage === "rejected") {
// //       rejection_reason = window.prompt("Rejection reason for all selected applications?")?.trim();
// //       if (!rejection_reason) return;
// //     }
// //     try {
// //       const r = await api<BulkResult>("/loans/bulk-stage-update", {
// //         method: "POST", body: { loan_ids: selected, stage: bulkStage, rejection_reason },
// //       });
// //       setBulkResult(r); setBulkStage(""); setSelected([]);
// //       fetchPage(0, true); stats.reload(); setNonce((n) => n + 1);
// //     } catch (e: any) { setError(e.message); }
// //   }

// //   const c = (k: string) => stats.counts[k] ?? 0;

// //   return (
// //     <div className="flex h-full min-h-0">
// //       {/* ───── Main ───── */}
// //       <div className="flex-1 min-w-0 overflow-auto p-6 space-y-5">
// //         <PageHeader
// //           title="Applications"
// //           subtitle="Manage and track every loan application"
// //           actions={<>
// //             <button className={btnGhost} onClick={() => setFromLead(true)}><UserPlus className="h-4 w-4" />From Won Lead</button>
// //             <button className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" />New Application</button>
// //           </>}
// //         />

// //         <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
// //           <StatCard icon={<FileStack className="h-5 w-5" />} label="Total" value={stats.total} tone="blue" />
// //           <StatCard icon={<Clock className="h-5 w-5" />} label="Docs Pending" value={c("docs_pending")} tone="amber" />
// //           <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Sanctioned" value={c("sanctioned")} tone="purple" />
// //           <StatCard icon={<IndianRupee className="h-5 w-5" />} label="Disbursed" value={c("disbursed")} tone="green" />
// //         </div>

// //         {bulkResult && (
// //           <Notice tone={bulkResult.failed.length ? "warn" : "success"}>
// //             <div className="flex justify-between gap-2">
// //               <span>
// //                 {bulkResult.updated.length} moved to {label(bulkResult.stage)}
// //                 {bulkResult.failed.length ? `, ${bulkResult.failed.length} could not be moved:` : ""}
// //               </span>
// //               <button onClick={() => setBulkResult(null)}><X className="h-4 w-4" /></button>
// //             </div>
// //             {bulkResult.failed.length > 0 && (
// //               <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
// //                 {bulkResult.failed.map((f, i) => <li key={i}>{appNo[f.loan_id] ?? `#${f.loan_id}`}: {detailText(f.error)}</li>)}
// //               </ul>
// //             )}
// //           </Notice>
// //         )}

// //         <Card>
// //           <div className="p-4 space-y-3 border-b">
// //             <div className="relative">
// //               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
// //               <input className={inputCls + " pl-9"} placeholder="Search by name, phone, email, PAN, application no…" value={search} onChange={(e) => setSearch(e.target.value)} />
// //             </div>
// //             <div className="flex flex-wrap gap-2 items-center">
// //               <select className={inputCls + " !w-auto"} value={stage} onChange={(e) => setStage(e.target.value)}>
// //                 <option value="">All stages</option>
// //                 {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
// //               </select>
// //               <select className={inputCls + " !w-auto"} value={loanType} onChange={(e) => setLoanType(e.target.value)}>
// //                 <option value="">All loan types</option>
// //                 {LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}
// //               </select>
// //               <select className={inputCls + " !w-auto"} value={lenderId} onChange={(e) => setLenderId(e.target.value)}>
// //                 <option value="">All lenders</option>
// //                 {(lenders.data ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
// //               </select>
// //               <input className={inputCls + " !w-28"} type="number" placeholder="Agent ID" value={agentId} onChange={(e) => setAgentId(e.target.value)} />
// //               <input type="date" className={inputCls + " !w-auto"} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="Created from" />
// //               <span className="text-muted-foreground text-sm">to</span>
// //               <input type="date" className={inputCls + " !w-auto"} value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="Created to" />
// //               {hasFilters && <button onClick={clearFilters} className="text-sm text-primary hover:underline">Clear</button>}
// //             </div>
// //             {selected.length > 0 && (
// //               <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-sm flex-wrap">
// //                 <span className="font-medium">{selected.length} selected</span>
// //                 <select className={inputCls + " !w-auto !h-8"} value={bulkStage} onChange={(e) => setBulkStage(e.target.value as LoanStage)}>
// //                   <option value="">Move to stage…</option>
// //                   {BULK_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
// //                 </select>
// //                 <button className={btnPrimary + " !h-8"} onClick={applyBulk} disabled={!bulkStage}>Apply</button>
// //                 <span className="text-xs text-muted-foreground">Sanction / disburse need amounts — open the application and use Move Stage.</span>
// //                 <button className="ml-auto text-muted-foreground hover:text-foreground" onClick={() => setSelected([])}>Clear selection</button>
// //               </div>
// //             )}
// //           </div>

// //           {error && <div className="p-4"><ErrorBox message={error} /></div>}

// //           <div className="overflow-x-auto">
// //             <table className="w-full">
// //               <thead className="bg-muted/40">
// //                 <tr>
// //                   <th className={th}><input type="checkbox" checked={allChecked} onChange={() => setSelected(allChecked ? [] : rows.map((r) => r.id))} /></th>
// //                   <th className={th}>Applicant</th><th className={th}>Application #</th><th className={th}>Lender</th>
// //                   <th className={th}>Type</th><th className={th}>Amount</th><th className={th}>Stage</th><th className={th}>Created</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {rows.map((r) => (
// //                   <tr
// //                     key={r.id}
// //                     onClick={() => setActive(r.id)}
// //                     className={cn("border-t cursor-pointer hover:bg-muted/40 transition-colors", active === r.id && "bg-primary/5")}
// //                   >
// //                     <td className={td} onClick={(e) => e.stopPropagation()}>
// //                       <input type="checkbox" checked={selected.includes(r.id)} onChange={() => setSelected((p) => p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id])} />
// //                     </td>
// //                     <td className={td}>
// //                       <div className="flex items-center gap-2.5">
// //                         <div className="h-8 w-8 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
// //                           {(r.applicant_name ?? "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
// //                         </div>
// //                         <div>
// //                           <p className="font-medium leading-tight">{r.applicant_name ?? "—"}</p>
// //                           <p className="text-xs text-muted-foreground">{r.applicant_phone ?? r.applicant_email ?? ""}</p>
// //                         </div>
// //                       </div>
// //                     </td>
// //                     <td className={td + " font-mono text-xs"}>{r.application_number}</td>
// //                     <td className={td}>{r.lender_id ? lenderName[r.lender_id] ?? `#${r.lender_id}` : "—"}</td>
// //                     <td className={td}>{r.loan_type ?? "—"}</td>
// //                     <td className={td + " font-medium"}>{inrCompact(r.loan_amount)}</td>
// //                     <td className={td}><StageBadge stage={r.stage} /></td>
// //                     <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
// //                   </tr>
// //                 ))}
// //               </tbody>
// //             </table>
// //             {!loading && rows.length === 0 && <Empty text="No applications match your filters" />}
// //             {loading && <Loading />}
// //           </div>

// //           <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-muted-foreground">
// //             <span>Showing {rows.length} application{rows.length === 1 ? "" : "s"}</span>
// //             {more && !loading && (
// //               <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>
// //                 Load More <ChevronDown className="h-4 w-4" />
// //               </button>
// //             )}
// //           </div>
// //         </Card>
// //       </div>

// //       {/* ───── Persistent Loan 360 panel (fixed width, content scrolls, footer pinned) ───── */}
// //       {active && (
// //         <Loan360Panel
// //           loanId={active}
// //           lenderName={lenderName}
// //           reloadKey={nonce}
// //           onClose={() => setActive(null)}
// //           onChanged={patchRow}
// //           onDeleted={() => { setRows((p) => p.filter((r) => r.id !== active)); setActive(null); stats.reload(); }}
// //           onMove={setStageFor}
// //           onEdit={setEditing}
// //         />
// //       )}

// //       <LoanFormModal
// //         open={creating || !!editing} loan={editing} lenders={lenders.data ?? []}
// //         onClose={() => { setCreating(false); setEditing(null); }}
// //         onSaved={(l, wasEdit) => {
// //           if (wasEdit) { patchRow(l); setNonce((n) => n + 1); } else { setRows((p) => [l, ...p]); setActive(l.id); }
// //           setCreating(false); setEditing(null); stats.reload();
// //         }}
// //       />
// //       <FromLeadModal open={fromLead} onClose={() => setFromLead(false)}
// //         onCreated={(l) => { setFromLead(false); setRows((p) => [l, ...p]); setActive(l.id); stats.reload(); }} />
// //       <StageModal loan={stageFor} onClose={() => setStageFor(null)}
// //         onDone={(l) => { patchRow(l); setStageFor(null); setNonce((n) => n + 1); stats.reload(); }} />
// //     </div>
// //   );
// // }

// // // ═══════════════════════════ 360 PANEL ═══════════════════════════
// // type PTab = "overview" | "documents" | "timeline" | "commission" | "credit";

// // function Loan360Panel({
// //   loanId, lenderName, reloadKey, onClose, onChanged, onDeleted, onMove, onEdit,
// // }: {
// //   loanId: number; lenderName: Record<number, string>; reloadKey: number; onClose: () => void;
// //   onChanged: (l: Loan) => void; onDeleted: () => void; onMove: (l: Loan) => void; onEdit: (l: Loan) => void;
// // }) {
// //   const { data, loading, error, reload } = useApi<Loan360>(`/loans/${loanId}/360`);
// //   const d = data && data.loan.id === loanId ? data : null; // never show the previous loan while loading
// //   const [tab, setTab] = useState<PTab>("overview");
// //   const [err, setErr] = useState("");
// //   const first = useRef(true);

// //   useEffect(() => { setTab("overview"); setErr(""); }, [loanId]);
// //   useEffect(() => { if (first.current) { first.current = false; return; } reload(); /* eslint-disable-next-line */ }, [reloadKey]);
// //   useEffect(() => { if (d?.loan) onChanged(d.loan); /* eslint-disable-next-line */ }, [d?.loan]);

// //   async function remove() {
// //     if (!confirm("Delete this application? This cannot be undone.")) return;
// //     try { await api(`/loans/${loanId}`, { method: "DELETE" }); onDeleted(); } catch (e: any) { setErr(e.message); }
// //   }

// //   const loan = d?.loan;
// //   const canDelete = loan && !["sanctioned", "disbursed"].includes(loan.stage);
// //   const canEdit = loan && loan.stage !== "disbursed";
// //   return (
// //     <aside className="w-[400px] shrink-0 border-l bg-card flex flex-col h-full">
// //       <div className="p-4 border-b">
// //         <div className="flex items-start justify-between gap-2">
// //           <div className="flex items-center gap-3 min-w-0">
// //             <div className="h-11 w-11 rounded-full gradient-primary text-primary-foreground flex items-center justify-center font-semibold shrink-0">
// //               {(loan?.applicant_name ?? "?")[0]}
// //             </div>
// //             <div className="min-w-0">
// //               <div className="flex items-center gap-2 flex-wrap">
// //                 <h3 className="font-bold truncate">{loan?.applicant_name ?? "Loading…"}</h3>
// //                 {loan && <StageBadge stage={loan.stage} />}
// //               </div>
// //               <p className="text-xs text-muted-foreground font-mono">{loan?.application_number}</p>
// //               <p className="text-xs text-muted-foreground">Created: {fmtDateTime(loan?.created_at)}</p>
// //             </div>
// //           </div>
// //           <button onClick={onClose} className="p-1 rounded-md hover:bg-muted"><X className="h-4 w-4" /></button>
// //         </div>
// //         {d && (
// //           <div className="grid grid-cols-3 gap-2 mt-4">
// //             <MiniStat tone="bg-blue-500/10" label="Amount" value={inrCompact(loan?.loan_amount)} />
// //             <MiniStat tone="bg-violet-500/10" label="Docs verified" value={`${d.summary.docs_verified}/${d.documents.length}`} />
// //             <MiniStat tone="bg-orange-500/10" label="Days in stage" value={String(d.summary.days_in_stage)} />
// //           </div>
// //         )}
// //       </div>

// //       <Tabs<PTab> value={tab} onChange={setTab} tabs={[
// //         { key: "overview", label: "Overview" }, { key: "documents", label: "Docs" }, { key: "timeline", label: "Timeline" },
// //         { key: "commission", label: "Payout" }, { key: "credit", label: "Credit" },
// //       ]} />

// //       <div className="flex-1 overflow-y-auto p-4 space-y-4">
// //         {error && <ErrorBox message={error} />}
// //         {err && <ErrorBox message={err} />}
// //         {loading && !d && <Loading />}
// //         {d && tab === "overview" && <OverviewTab d={d} lenderName={lenderName} onChange={reload} />}
// //         {d && tab === "documents" && <DocumentsTab d={d} onChange={reload} />}
// //         {d && tab === "timeline" && <TimelineTab d={d} />}
// //         {d && tab === "commission" && <CommissionTab d={d} />}
// //         {d && tab === "credit" && <CreditTab d={d} onChange={reload} />}
// //       </div>

// //       <div className="p-3 border-t flex gap-2 bg-card">
// //         {canDelete && <button className={btnGhost + " text-red-600"} title="Delete" onClick={remove}><Trash2 className="h-4 w-4" /></button>}
// //         {canEdit && <button className={btnGhost} onClick={() => loan && onEdit(loan)}><Pencil className="h-4 w-4" />Edit</button>}
// //         <button className={btnPrimary + " flex-1"} disabled={!d || d.next_stages.length === 0} onClick={() => loan && onMove(loan)}>
// //           <ArrowRightLeft className="h-4 w-4" />Move Stage
// //         </button>
// //       </div>
// //     </aside>
// //   );
// // }

// // function MiniStat({ label: l, value, tone }: { label: string; value: string; tone: string }) {
// //   return (
// //     <div className={cn("rounded-lg p-2.5", tone)}>
// //       <p className="text-[11px] text-muted-foreground">{l}</p>
// //       <p className="text-sm font-bold">{value}</p>
// //     </div>
// //   );
// // }

// // function InfoRow({ k, v }: { k: string; v: React.ReactNode }) {
// //   return (
// //     <div className="flex justify-between gap-4 py-1.5 text-sm">
// //       <dt className="text-muted-foreground">{k}</dt>
// //       <dd className="font-medium text-right break-words max-w-[60%]">{v || "—"}</dd>
// //     </div>
// //   );
// // }

// // // ── Overview ──
// // function OverviewTab({ d, lenderName, onChange }: { d: Loan360; lenderName: Record<number, string>; onChange: () => void }) {
// //   const l = d.loan;
// //   const rd = d.submission_readiness;
// //   return (
// //     <>
// //       {l.stage === "docs_pending" && (
// //         rd.ready
// //           ? <Notice tone="success">Ready to submit to the bank. Use <b>Move Stage</b>.</Notice>
// //           : (
// //             <Notice tone="warn">
// //               <p className="font-medium mb-1">Before you can submit:</p>
// //               <ul className="list-disc pl-5 space-y-0.5 text-xs">{rd.blockers.map((b, i) => <li key={i}>{b.message}</li>)}</ul>
// //             </Notice>
// //           )
// //       )}
// //       {l.stage === "rejected" && l.rejection_reason && <ErrorBox message={`Rejected: ${l.rejection_reason}`} />}

// //       <Card className="p-4">
// //         <h4 className="font-semibold text-sm mb-1">Loan Information</h4>
// //         <dl className="divide-y">
// //           <InfoRow k="Type" v={l.loan_type} />
// //           <InfoRow k="Requested" v={inr(l.loan_amount)} />
// //           <InfoRow k="Tenure / rate" v={l.tenure_months ? `${l.tenure_months} mo @ ${l.interest_rate ?? "—"}%` : null} />
// //           <InfoRow k="EMI" v={l.emi_amount ? inr(l.emi_amount) : null} />
// //           <InfoRow k="Lender" v={d.lender?.name ?? (l.lender_id ? lenderName[l.lender_id] : null)} />
// //           <InfoRow k="Bank ref" v={l.bank_reference_number} />
// //           <InfoRow k="Bank contact" v={l.bank_contact_person} />
// //         </dl>
// //       </Card>

// //       {(l.approved_amount || l.disbursed_amount) && (
// //         <Card className="p-4">
// //           <h4 className="font-semibold text-sm mb-1">Sanction & Disbursement</h4>
// //           <dl className="divide-y">
// //             <InfoRow k="Approved" v={l.approved_amount ? inr(l.approved_amount) : null} />
// //             <InfoRow k="Approved tenure / rate" v={l.approved_tenure_months ? `${l.approved_tenure_months} mo @ ${l.approved_interest_rate ?? "—"}%` : null} />
// //             <InfoRow k="Processing fee" v={l.processing_fee ? inr(l.processing_fee) : null} />
// //             <InfoRow k="Conditions" v={l.sanction_conditions} />
// //             <InfoRow k="Disbursed" v={l.disbursed_amount ? inr(l.disbursed_amount) : null} />
// //           </dl>
// //         </Card>
// //       )}

// //       {["submitted_to_bank", "under_review", "sanctioned", "disbursed"].includes(l.stage) && (
// //         <SanctionLetterCard loan={l} onChange={onChange} />
// //       )}

// //       <Card className="p-4">
// //         <h4 className="font-semibold text-sm mb-1">Applicant</h4>
// //         <dl className="divide-y">
// //           <InfoRow k="Phone" v={l.applicant_phone} />
// //           <InfoRow k="Email" v={l.applicant_email} />
// //           <InfoRow k="PAN" v={l.applicant_pan} />
// //           <InfoRow k="Aadhaar" v={l.applicant_aadhaar} />
// //           <InfoRow k="Employment" v={label(l.employment_type)} />
// //           <InfoRow k="Monthly income" v={l.monthly_income ? inr(l.monthly_income) : null} />
// //           <InfoRow k="CIBIL" v={l.cibil_score} />
// //         </dl>
// //       </Card>

// //       {l.stage === "docs_pending" && <EligibleLenders loan={l} onChange={onChange} />}

// //       {d.lender?.rm_name && (
// //         <Card className="p-4">
// //           <h4 className="font-semibold text-sm mb-1">Lender RM</h4>
// //           <p className="text-sm">{d.lender.rm_name}</p>
// //           <p className="text-xs text-muted-foreground">{d.lender.rm_phone}</p>
// //         </Card>
// //       )}
// //     </>
// //   );
// // }

// // function SanctionLetterCard({ loan, onChange }: { loan: Loan; onChange: () => void }) {
// //   const ref = useRef<HTMLInputElement>(null);
// //   const [busy, setBusy] = useState(false);
// //   const [err, setErr] = useState("");
// //   const url = loan.sanction_letter_url;
// //   async function upload(file: File) {
// //     setBusy(true); setErr("");
// //     try {
// //       const fd = new FormData(); fd.append("file", file);
// //       await api(`/loans/${loan.id}/sanction-letter`, { method: "POST", form: fd });
// //       onChange();
// //     } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
// //   }
// //   async function open() {
// //     if (!url) return;
// //     if (/^https?:\/\//i.test(url)) return void window.open(url, "_blank", "noopener");
// //     try { await downloadSanctionLetter(loan.id, loan.application_number); } catch (e: any) { setErr(e.message); }
// //   }
// //   return (
// //     <Card className="p-4 space-y-2">
// //       <h4 className="font-semibold text-sm">Sanction letter</h4>
// //       {err && <ErrorBox message={err} />}
// //       <div className="flex gap-2 items-center">
// //         <FileText className="h-4 w-4 text-muted-foreground" />
// //         <span className="text-sm flex-1">{url ? "Letter on file" : "Not uploaded yet"}</span>
// //         {url && <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={open}><Download className="h-3.5 w-3.5" />View</button>}
// //         <input ref={ref} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
// //         <button className={btnGhost + " !h-8 !px-2.5 text-xs"} disabled={busy} onClick={() => ref.current?.click()}>
// //           <Upload className="h-3.5 w-3.5" />{busy ? "…" : url ? "Replace" : "Upload"}
// //         </button>
// //       </div>
// //     </Card>
// //   );
// // }

// // function EligibleLenders({ loan, onChange }: { loan: Loan; onChange: () => void }) {
// //   const { data, loading, error } = useApi<EligibleLender[]>(`/loans/${loan.id}/eligible-lenders`);
// //   const [err, setErr] = useState("");
// //   async function pick(id: number) {
// //     setErr("");
// //     try { await api(`/loans/${loan.id}`, { method: "PUT", body: { lender_id: id } }); onChange(); } catch (e: any) { setErr(e.message); }
// //   }
// //   return (
// //     <Card className="p-4 space-y-2">
// //       <h4 className="font-semibold text-sm">Suggested lenders <span className="text-xs font-normal text-muted-foreground">(best payout first)</span></h4>
// //       {(error || err) && <ErrorBox message={error || err} />}
// //       {loading && <Loading />}
// //       {data && data.length === 0 && <p className="text-sm text-muted-foreground">No lender matches this product / ticket size / tenure.</p>}
// //       {data?.slice(0, 5).map((l) => (
// //         <div key={l.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
// //           <div className="min-w-0">
// //             <p className="text-sm font-medium truncate">{l.name}</p>
// //             <p className="text-[11px] text-muted-foreground">
// //               Payout {l.payout_percentage}% · Rate {l.interest_rate_min ?? "?"}–{l.interest_rate_max ?? "?"}% · {l.expected_sanction_days ?? "?"}d sanction
// //             </p>
// //           </div>
// //           {loan.lender_id === l.id
// //             ? <span className="text-xs text-emerald-600 font-medium">Selected</span>
// //             : <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => pick(l.id)}>Select</button>}
// //         </div>
// //       ))}
// //     </Card>
// //   );
// // }

// // // ── Documents ──
// // const CHECK_TONE: Record<string, string> = {
// //   verified: "text-emerald-600", pending: "text-amber-600", rejected: "text-red-600", missing: "text-muted-foreground",
// // };

// // function DocumentsTab({ d, onChange }: { d: Loan360; onChange: () => void }) {
// //   const [docType, setDocType] = useState("pan");
// //   const [busy, setBusy] = useState(false);
// //   const [err, setErr] = useState("");
// //   const [rejectId, setRejectId] = useState<number | null>(null);
// //   const fileRef = useRef<HTMLInputElement>(null);
// //   const stage = d.loan.stage;
// //   const locked = stage === "disbursed";
// //   const canDelete = !["sanctioned", "disbursed"].includes(stage);

// //   async function upload(file: File) {
// //     setBusy(true); setErr("");
// //     try {
// //       const fd = new FormData();
// //       fd.append("loan_id", String(d.loan.id)); fd.append("doc_type", docType); fd.append("file", file);
// //       await api("/kyc/upload", { method: "POST", form: fd });
// //       onChange();
// //     } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
// //   }
// //   async function verify(id: number) {
// //     try { await api(`/kyc/${id}/verify`, { method: "PATCH", body: { status: "verified" } }); onChange(); } catch (e: any) { setErr(e.message); }
// //   }
// //   async function del(id: number) {
// //     if (!confirm("Delete this document?")) return;
// //     try { await api(`/kyc/${id}`, { method: "DELETE" }); onChange(); } catch (e: any) { setErr(e.message); }
// //   }

// //   return (
// //     <>
// //       <Card className="p-3">
// //         <h4 className="font-semibold text-sm mb-2">Required documents</h4>
// //         <div className="divide-y text-sm">
// //           {d.document_checklist.map((c) => (
// //             <div key={c.label} className="flex items-center justify-between py-1.5">
// //               <span>{c.label}</span>
// //               <span className={cn("text-xs font-medium", CHECK_TONE[c.status])}>{label(c.status)}</span>
// //             </div>
// //           ))}
// //         </div>
// //       </Card>

// //       {!locked && (
// //         <>
// //           <Card className="p-3 flex gap-2 items-center">
// //             <select className={inputCls} value={docType} onChange={(e) => setDocType(e.target.value)}>
// //               {DOC_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
// //             </select>
// //             <input ref={fileRef} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
// //             <button className={btnPrimary} disabled={busy} onClick={() => fileRef.current?.click()}>
// //               <Upload className="h-4 w-4" />{busy ? "…" : "Upload"}
// //             </button>
// //           </Card>
// //           <p className="text-[11px] text-muted-foreground -mt-2">PDF, JPG, PNG, DOC(X) · max 10 MB · file content must match its extension</p>
// //         </>
// //       )}
// //       {err && <ErrorBox message={err} />}
// //       {d.documents.length === 0 && <Empty text="No documents uploaded" />}
// //       {d.documents.map((doc) => (
// //         <Card key={doc.id} className="p-3">
// //           <div className="flex items-start justify-between gap-2">
// //             <div className="min-w-0">
// //               <p className="text-sm font-medium">{doc.doc_label || label(doc.doc_type)}</p>
// //               <p className="text-xs text-muted-foreground truncate">{doc.file_name}</p>
// //             </div>
// //             <StatusBadge status={doc.status} />
// //           </div>
// //           {doc.rejection_reason && <p className="text-xs text-red-600 mt-1">Reason: {doc.rejection_reason}</p>}
// //           <div className="flex gap-1.5 mt-2">
// //             <button className={btnGhost + " !h-7 !px-2 text-xs"} onClick={() => downloadKyc(doc.id, doc.file_name ?? "document").catch((e) => setErr(e.message))}>
// //               <Download className="h-3.5 w-3.5" />Download
// //             </button>
// //             {doc.status === "pending" && (<>
// //               <button className={btnGhost + " !h-7 !px-2 text-xs text-emerald-600"} onClick={() => verify(doc.id)}><Check className="h-3.5 w-3.5" />Verify</button>
// //               <button className={btnGhost + " !h-7 !px-2 text-xs text-red-600"} onClick={() => setRejectId(doc.id)}><Ban className="h-3.5 w-3.5" />Reject</button>
// //             </>)}
// //             {canDelete && <button className={btnGhost + " !h-7 !px-2 text-xs ml-auto"} onClick={() => del(doc.id)}><Trash2 className="h-3.5 w-3.5" /></button>}
// //           </div>
// //         </Card>
// //       ))}

// //       <PromptModal
// //         open={rejectId !== null} title="Reject document" label="Reason for rejection" submitLabel="Reject"
// //         onClose={() => setRejectId(null)}
// //         onSubmit={async (reason) => {
// //           await api(`/kyc/${rejectId}/verify`, { method: "PATCH", body: { status: "rejected", rejection_reason: reason } });
// //           setRejectId(null); onChange();
// //         }}
// //       />
// //     </>
// //   );
// // }

// // // ── Timeline ──
// // function TimelineTab({ d }: { d: Loan360 }) {
// //   if (d.timeline.length === 0) return <Empty text="No history yet" />;
// //   return (
// //     <ol className="relative border-l ml-2 space-y-4">
// //       {[...d.timeline].reverse().map((t, i) => (
// //         <li key={i} className="ml-4">
// //           <span className="absolute -left-1.5 h-3 w-3 rounded-full bg-primary border-2 border-card" />
// //           <p className="text-sm font-medium">
// //             {t.from ? `${label(t.from)} → ` : ""}{label(t.to)}
// //           </p>
// //           {t.remarks && <p className="text-xs text-muted-foreground">{t.remarks}</p>}
// //           <p className="text-[11px] text-muted-foreground">{fmtDateTime(t.at)}{t.by ? ` · user #${t.by}` : ""}</p>
// //         </li>
// //       ))}
// //     </ol>
// //   );
// // }

// // // ── Commission ──
// // function CommissionTab({ d }: { d: Loan360 }) {
// //   const c = d.commission;
// //   if (!c) return <Empty text="Commission is created automatically once the loan is disbursed" />;
// //   return (
// //     <Card className="p-4">
// //       <div className="flex justify-between items-center mb-2">
// //         <h4 className="font-semibold text-sm">Commission</h4><StatusBadge status={c.status} />
// //       </div>
// //       <dl className="divide-y">
// //         <InfoRow k="Disbursed" v={inr(c.disbursed_amount)} />
// //         <InfoRow k="Payout %" v={`${c.payout_percentage}%`} />
// //         <InfoRow k="Expected" v={inr(c.expected_amount)} />
// //         <InfoRow k="TDS" v={inr(c.tds_deducted)} />
// //         <InfoRow k="Net expected" v={inr(c.net_expected)} />
// //         <InfoRow k="Received" v={inr(c.received_amount)} />
// //         <InfoRow k="Received on" v={fmtDate(c.received_date)} />
// //       </dl>
// //       <p className="text-xs text-muted-foreground mt-2">Record payments or raise disputes from the Commissions tab.</p>
// //     </Card>
// //   );
// // }

// // // ── Credit ──
// // function CreditTab({ d, onChange }: { d: Loan360; onChange: () => void }) {
// //   const [bureau, setBureau] = useState("CIBIL");
// //   const [consent, setConsent] = useState(false);
// //   const [pan, setPan] = useState("");
// //   const [err, setErr] = useState("");
// //   const [busy, setBusy] = useState(false);
// //   const needPan = !d.loan.applicant_pan;

// //   async function run(path: string, body: unknown) {
// //     setBusy(true); setErr("");
// //     try { await api(path, { method: "POST", body }); onChange(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
// //   }
// //   function request() {
// //     if (!consent) return setErr("Applicant consent is required to pull a credit report");
// //     const p = pan.trim().toUpperCase();
// //     if (needPan && !PAN_RE.test(p)) return setErr("Enter a valid PAN (ABCDE1234F) — the loan has none saved");
// //     run("/credit-checks", { loan_id: d.loan.id, bureau_name: bureau, consent_given: true, pan: needPan ? p : undefined });
// //   }
// //   function refresh(id: number) {
// //     if (!consent) return setErr("Tick the consent box first");
// //     run(`/credit-checks/${id}/refresh`, { consent_given: true });
// //   }

// //   return (
// //     <>
// //       <Card className="p-3 space-y-2">
// //         <label className="flex items-start gap-2 text-sm">
// //           <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
// //           <span>Applicant has given consent to pull their credit report</span>
// //         </label>
// //         {needPan && <input className={inputCls} placeholder="PAN (ABCDE1234F)" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} />}
// //         <div className="flex gap-2">
// //           <select className={inputCls} value={bureau} onChange={(e) => setBureau(e.target.value)}>
// //             {["CIBIL", "Experian", "Equifax", "CRIF"].map((b) => <option key={b}>{b}</option>)}
// //           </select>
// //           <button className={btnPrimary} onClick={request} disabled={busy}>{busy ? "…" : "Pull report"}</button>
// //         </div>
// //       </Card>
// //       {err && <ErrorBox message={err} />}
// //       {d.credit_checks.length === 0 && <Empty text="No credit checks yet" />}
// //       {d.credit_checks.map((c) => (
// //         <Card key={c.id} className="p-3 flex items-center justify-between gap-2">
// //           <div>
// //             <p className="text-sm font-medium">{c.bureau_name}</p>
// //             <p className="text-xs text-muted-foreground">{fmtDateTime(c.fetched_at)}</p>
// //             <button className="text-xs text-primary hover:underline mt-1" disabled={busy} onClick={() => refresh(c.id)}>Refresh</button>
// //           </div>
// //           <div className="text-right">
// //             <p className="text-lg font-bold">{c.cibil_score ?? "—"}</p>
// //             <p className="text-xs text-muted-foreground">{c.score_band ?? "Awaiting result"}</p>
// //           </div>
// //         </Card>
// //       ))}
// //     </>
// //   );
// // }

// // // ═══════════════════════════ CREATE / EDIT ═══════════════════════════
// // const EMPTY_FORM = {
// //   applicant_name: "", applicant_phone: "", applicant_email: "", applicant_pan: "", applicant_aadhaar: "", applicant_dob: "",
// //   loan_type: LOAN_TYPES[0], loan_amount: "", tenure_months: "", interest_rate: "", lender_id: "",
// //   employment_type: "salaried", monthly_income: "", purpose: "",
// // };

// // function LoanFormModal({
// //   open, loan, lenders, onClose, onSaved,
// // }: { open: boolean; loan: Loan | null; lenders: Lender[]; onClose: () => void; onSaved: (l: Loan, wasEdit: boolean) => void }) {
// //   const [f, setF] = useState(EMPTY_FORM);
// //   const [busy, setBusy] = useState(false);
// //   const [err, setErr] = useState("");
// //   const isEdit = !!loan;

// //   useEffect(() => {
// //     if (!open) return;
// //     if (loan) {
// //       const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
// //       setF({
// //         applicant_name: s(loan.applicant_name), applicant_phone: s(loan.applicant_phone), applicant_email: s(loan.applicant_email),
// //         applicant_pan: s(loan.applicant_pan), applicant_aadhaar: s(loan.applicant_aadhaar), applicant_dob: s(loan.applicant_dob).slice(0, 10),
// //         loan_type: loan.loan_type || LOAN_TYPES[0], loan_amount: s(loan.loan_amount), tenure_months: s(loan.tenure_months),
// //         interest_rate: s(loan.interest_rate), lender_id: s(loan.lender_id), employment_type: loan.employment_type || "salaried",
// //         monthly_income: s(loan.monthly_income), purpose: s(loan.purpose),
// //       });
// //     } else setF(EMPTY_FORM);
// //     setErr("");
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [open, loan?.id]);

// //   const set = (k: keyof typeof EMPTY_FORM) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
// //   const n = (v: string) => (v === "" ? undefined : Number(v));

// //   function validate(): string {
// //     if (f.applicant_name.trim().length < 2) return "Applicant name must be at least 2 characters";
// //     if (!/^\+?\d{10,15}$/.test(f.applicant_phone.replace(/[\s\-()]/g, ""))) return "Enter a valid phone number (10–15 digits)";
// //     const pan = f.applicant_pan.trim().toUpperCase();
// //     if (pan && !PAN_RE.test(pan)) return "PAN format should be ABCDE1234F";
// //     const aad = f.applicant_aadhaar.trim().toUpperCase();
// //     if (aad && !/^X{8}\d{4}$/.test(aad) && aad.replace(/\D/g, "").length !== 12) return "Aadhaar must be 12 digits";
// //     if (!(Number(f.loan_amount) > 0)) return "Loan amount is required";
// //     const t = Number(f.tenure_months);
// //     if (!(t >= 1 && t <= 360)) return "Tenure must be between 1 and 360 months";
// //     const r = f.interest_rate === "" ? NaN : Number(f.interest_rate);
// //     if (!(r >= 0 && r <= 50)) return "Interest rate must be between 0 and 50%";
// //     return "";
// //   }

// //   async function submit() {
// //     const v = validate();
// //     if (v) return setErr(v);
// //     setBusy(true); setErr("");
// //     try {
// //       const body = {
// //         applicant_name: f.applicant_name.trim(), applicant_phone: f.applicant_phone.trim(),
// //         applicant_email: f.applicant_email.trim() || undefined,
// //         applicant_pan: f.applicant_pan.trim().toUpperCase() || undefined,
// //         applicant_aadhaar: f.applicant_aadhaar.trim() || undefined, // server keeps only the last 4 digits
// //         applicant_dob: f.applicant_dob ? new Date(f.applicant_dob).toISOString() : undefined,
// //         loan_type: f.loan_type, loan_amount: Number(f.loan_amount), tenure_months: Number(f.tenure_months),
// //         interest_rate: Number(f.interest_rate), lender_id: n(f.lender_id), employment_type: f.employment_type || undefined,
// //         monthly_income: n(f.monthly_income), purpose: f.purpose.trim() || undefined,
// //       };
// //       const saved = isEdit
// //         ? await api<Loan>(`/loans/${loan!.id}`, { method: "PUT", body })
// //         : await api<Loan>("/loans", { method: "POST", body });
// //       onSaved(saved, isEdit);
// //     } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
// //   }

// //   return (
// //     <Modal open={open} onClose={onClose} width="max-w-2xl"
// //       title={isEdit ? `Edit ${loan!.application_number}` : "New loan application"}
// //       footer={<>
// //         <button className={btnGhost} onClick={onClose}>Cancel</button>
// //         <button className={btnPrimary} onClick={submit} disabled={busy}>{busy ? "Saving…" : isEdit ? "Save changes" : "Create"}</button>
// //       </>}>
// //       {err && <ErrorBox message={err} />}
// //       <div className="grid grid-cols-2 gap-3">
// //         <Field label="Applicant name *" className="col-span-2"><input className={inputCls} value={f.applicant_name} onChange={set("applicant_name")} /></Field>
// //         <Field label="Phone *"><input className={inputCls} value={f.applicant_phone} onChange={set("applicant_phone")} /></Field>
// //         <Field label="Email"><input className={inputCls} value={f.applicant_email} onChange={set("applicant_email")} /></Field>
// //         <Field label="PAN (needed to submit & for credit check)"><input className={inputCls} value={f.applicant_pan} onChange={(e) => setF((p) => ({ ...p, applicant_pan: e.target.value.toUpperCase() }))} placeholder="ABCDE1234F" /></Field>
// //         <Field label="Aadhaar (only last 4 digits are stored)"><input className={inputCls} value={f.applicant_aadhaar} onChange={set("applicant_aadhaar")} /></Field>
// //         <Field label="Date of birth"><input type="date" className={inputCls} value={f.applicant_dob} onChange={set("applicant_dob")} /></Field>
// //         <Field label="Employment"><select className={inputCls} value={f.employment_type} onChange={set("employment_type")}>{EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select></Field>
// //         <Field label="Loan type *"><select className={inputCls} value={f.loan_type} onChange={set("loan_type")}>{LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
// //         <Field label="Lender"><select className={inputCls} value={f.lender_id} onChange={set("lender_id")}><option value="">— Select —</option>{lenders.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
// //         <Field label="Loan amount (₹) *"><input type="number" className={inputCls} value={f.loan_amount} onChange={set("loan_amount")} /></Field>
// //         <Field label="Tenure (months) *"><input type="number" className={inputCls} value={f.tenure_months} onChange={set("tenure_months")} /></Field>
// //         <Field label="Interest rate (% p.a.) *"><input type="number" step="0.01" className={inputCls} value={f.interest_rate} onChange={set("interest_rate")} /></Field>
// //         <Field label="Monthly income (₹)"><input type="number" className={inputCls} value={f.monthly_income} onChange={set("monthly_income")} /></Field>
// //         <Field label="Purpose" className="col-span-2"><input className={inputCls} value={f.purpose} onChange={set("purpose")} /></Field>
// //       </div>
// //       <p className="text-xs text-muted-foreground">EMI is calculated automatically. The required-document list depends on employment and loan type.</p>
// //     </Modal>
// //   );
// // }

// // function FromLeadModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (l: Loan) => void }) {
// //   const [leadId, setLeadId] = useState("");
// //   const [busy, setBusy] = useState(false);
// //   const [err, setErr] = useState("");
// //   useEffect(() => { if (open) { setLeadId(""); setErr(""); } }, [open]);
// //   async function go() {
// //     if (!Number(leadId)) return setErr("Enter a lead ID");
// //     setBusy(true); setErr("");
// //     try { onCreated(await api<Loan>(`/loans/from-lead/${Number(leadId)}`, { method: "POST" })); }
// //     catch (e: any) { setErr(e.message); } finally { setBusy(false); }
// //   }
// //   return (
// //     <Modal open={open} onClose={onClose} title="Create application from a won lead"
// //       footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={go} disabled={busy}>{busy ? "Creating…" : "Create"}</button></>}>
// //       {err && <ErrorBox message={err} />}
// //       <Field label="Lead ID"><input type="number" className={inputCls} value={leadId} onChange={(e) => setLeadId(e.target.value)} autoFocus /></Field>
// //       <p className="text-xs text-muted-foreground">Name, phone, email and value are copied from the lead. Only leads in “won” status are accepted, and one application per lead.</p>
// //     </Modal>
// //   );
// // }





// // src/routes/_authenticated/fintech.applications.tsx — Applications + persistent Loan 360 panel (UK version)
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { defineRoute } from "@/lib/router-compat";
// import { useCurrency } from "@/hooks/use-currency";
// import {
//   Search, Plus, X, FileStack, Clock, CheckCircle2, PoundSterling, Upload, Download, Trash2,
//   Check, Ban, ArrowRightLeft, ChevronDown, Pencil, UserPlus, FileText,
// } from "lucide-react";
// import {
//   api, downloadKyc, downloadSanctionLetter, useApi, useLoanStats, STAGES, LOAN_TYPES, EMPLOYMENT_TYPES,
//   DOC_TYPES, Loan, Lender, Loan360, LoanStage, EligibleLender, BulkResult, detailText,
//   gbp, gbpCompact, fmtDate, fmtDateTime, label,
// } from "@/lib/fintech-api";
// import {
//   PageHeader, StatCard, Card, StageBadge, StatusBadge, Modal, Field, Tabs, Loading, Empty, ErrorBox, Notice,
//   PromptModal, inputCls, btnPrimary, btnGhost, th, td,
// } from "@/components/fintech/ui";
// import { StageModal } from "@/components/fintech/stage-modal";
// import { cn } from "@/lib/utils";

// export const Route = defineRoute("/_authenticated/fintech/applications")({
//   head: () => ({ meta: [{ title: "Applications — Fintech DSA" }] }),
//   component: ApplicationsPage,
// });

// const PAGE = 20;
// const BULK_STAGES = STAGES.filter((s) => !["sanctioned", "disbursed"].includes(s.value));

// function ApplicationsPage() {
//   const { formatCompact } = useCurrency(); 
//   const [rows, setRows] = useState<Loan[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [more, setMore] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [q, setQ] = useState("");
//   const [stage, setStage] = useState("");
//   const [loanType, setLoanType] = useState("");
//   const [lenderId, setLenderId] = useState("");
//   const [agentId, setAgentId] = useState("");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [selected, setSelected] = useState<number[]>([]);
//   const [active, setActive] = useState<number | null>(null);
//   const [creating, setCreating] = useState(false);
//   const [editing, setEditing] = useState<Loan | null>(null);
//   const [fromLead, setFromLead] = useState(false);
//   const [bulkStage, setBulkStage] = useState<LoanStage | "">("");
//   const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
//   const [stageFor, setStageFor] = useState<Loan | null>(null);
//   const [nonce, setNonce] = useState(0);

//   const stats = useLoanStats();
//   const lenders = useApi<Lender[]>("/lenders", { limit: 500 });
//   const lenderName = useMemo(() => Object.fromEntries((lenders.data ?? []).map((l) => [l.id, l.name])), [lenders.data]);
//   const appNo = useMemo(() => Object.fromEntries(rows.map((r) => [r.id, r.application_number])), [rows]);

//   useEffect(() => { const t = setTimeout(() => setQ(search), 300); return () => clearTimeout(t); }, [search]);

//   const fetchPage = useCallback(async (skip: number, replace: boolean) => {
//     setLoading(true); setError("");
//     try {
//       const data = await api<Loan[]>("/loans", {
//         query: {
//           stage, loan_type: loanType, lender_id: lenderId, search: q, agent_id: agentId,
//           date_from: dateFrom ? `${dateFrom}T00:00:00` : "", date_to: dateTo ? `${dateTo}T23:59:59` : "",
//           skip, limit: PAGE,
//         },
//       });
//       setRows((p) => (replace ? data : [...p, ...data]));
//       setMore(data.length === PAGE);
//     } catch (e: any) { setError(e.message); } finally { setLoading(false); }
//   }, [stage, loanType, lenderId, q, agentId, dateFrom, dateTo]);

//   useEffect(() => { setSelected([]); fetchPage(0, true); }, [fetchPage]);

//   const patchRow = (l: Loan) => setRows((p) => p.map((r) => (r.id === l.id ? { ...r, ...l } : r)));
//   const allChecked = rows.length > 0 && selected.length === rows.length;
//   const hasFilters = !!(stage || loanType || lenderId || search || agentId || dateFrom || dateTo);
//   const clearFilters = () => { setSearch(""); setStage(""); setLoanType(""); setLenderId(""); setAgentId(""); setDateFrom(""); setDateTo(""); };

//   async function applyBulk() {
//     if (!bulkStage || !selected.length) return;
//     let rejection_reason: string | undefined;
//     if (bulkStage === "rejected") {
//       rejection_reason = window.prompt("Rejection reason for all selected applications?")?.trim();
//       if (!rejection_reason) return;
//     }
//     try {
//       const r = await api<BulkResult>("/loans/bulk-stage-update", {
//         method: "POST", body: { loan_ids: selected, stage: bulkStage, rejection_reason },
//       });
//       setBulkResult(r); setBulkStage(""); setSelected([]);
//       fetchPage(0, true); stats.reload(); setNonce((n) => n + 1);
//     } catch (e: any) { setError(e.message); }
//   }

//   const c = (k: string) => stats.counts[k] ?? 0;

//   return (
//     <div className="flex h-full min-h-0">
//       <div className="flex-1 min-w-0 overflow-auto p-6 space-y-5">
//         <PageHeader
//           title="Applications"
//           subtitle="Manage and track every loan application"
//           actions={<>
//             <button className={btnGhost} onClick={() => setFromLead(true)}><UserPlus className="h-4 w-4" />From Won Lead</button>
//             <button className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" />New Application</button>
//           </>}
//         />

//         <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
//           <StatCard icon={<FileStack className="h-5 w-5" />} label="Total" value={stats.total} tone="blue" />
//           <StatCard icon={<Clock className="h-5 w-5" />} label="Docs Pending" value={c("docs_pending")} tone="amber" />
//           <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Sanctioned" value={c("sanctioned")} tone="purple" />
//           <StatCard icon={<PoundSterling className="h-5 w-5" />} label="Disbursed" value={c("disbursed")} tone="green" />
//         </div>

//         {bulkResult && (
//           <Notice tone={bulkResult.failed.length ? "warn" : "success"}>
//             <div className="flex justify-between gap-2">
//               <span>
//                 {bulkResult.updated.length} moved to {label(bulkResult.stage)}
//                 {bulkResult.failed.length ? `, ${bulkResult.failed.length} could not be moved:` : ""}
//               </span>
//               <button onClick={() => setBulkResult(null)}><X className="h-4 w-4" /></button>
//             </div>
//             {bulkResult.failed.length > 0 && (
//               <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
//                 {bulkResult.failed.map((f, i) => <li key={i}>{appNo[f.loan_id] ?? `#${f.loan_id}`}: {detailText(f.error)}</li>)}
//               </ul>
//             )}
//           </Notice>
//         )}

//         <Card>
//           <div className="p-4 space-y-3 border-b">
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <input className={inputCls + " pl-9"} placeholder="Search by name, phone, email, application no…" value={search} onChange={(e) => setSearch(e.target.value)} />
//             </div>
//             <div className="flex flex-wrap gap-2 items-center">
//               <select className={inputCls + " !w-auto"} value={stage} onChange={(e) => setStage(e.target.value)}>
//                 <option value="">All stages</option>
//                 {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
//               </select>
//               <select className={inputCls + " !w-auto"} value={loanType} onChange={(e) => setLoanType(e.target.value)}>
//                 <option value="">All loan types</option>
//                 {LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}
//               </select>
//               <select className={inputCls + " !w-auto"} value={lenderId} onChange={(e) => setLenderId(e.target.value)}>
//                 <option value="">All lenders</option>
//                 {(lenders.data ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
//               </select>
//               <input className={inputCls + " !w-28"} type="number" placeholder="Agent ID" value={agentId} onChange={(e) => setAgentId(e.target.value)} />
//               <input type="date" className={inputCls + " !w-auto"} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="Created from" />
//               <span className="text-muted-foreground text-sm">to</span>
//               <input type="date" className={inputCls + " !w-auto"} value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="Created to" />
//               {hasFilters && <button onClick={clearFilters} className="text-sm text-primary hover:underline">Clear</button>}
//             </div>
//             {selected.length > 0 && (
//               <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-sm flex-wrap">
//                 <span className="font-medium">{selected.length} selected</span>
//                 <select className={inputCls + " !w-auto !h-8"} value={bulkStage} onChange={(e) => setBulkStage(e.target.value as LoanStage)}>
//                   <option value="">Move to stage…</option>
//                   {BULK_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
//                 </select>
//                 <button className={btnPrimary + " !h-8"} onClick={applyBulk} disabled={!bulkStage}>Apply</button>
//                 <span className="text-xs text-muted-foreground">Sanction / disburse need amounts — open the application and use Move Stage.</span>
//                 <button className="ml-auto text-muted-foreground hover:text-foreground" onClick={() => setSelected([])}>Clear selection</button>
//               </div>
//             )}
//           </div>

//           {error && <div className="p-4"><ErrorBox message={error} /></div>}

//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-muted/40">
//                 <tr>
//                   <th className={th}><input type="checkbox" checked={allChecked} onChange={() => setSelected(allChecked ? [] : rows.map((r) => r.id))} /></th>
//                   <th className={th}>Applicant</th><th className={th}>Application #</th><th className={th}>Lender</th>
//                   <th className={th}>Type</th><th className={th}>Amount</th><th className={th}>Stage</th><th className={th}>Created</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {rows.map((r) => (
//                   <tr
//                     key={r.id}
//                     onClick={() => setActive(r.id)}
//                     className={cn("border-t cursor-pointer hover:bg-muted/40 transition-colors", active === r.id && "bg-primary/5")}
//                   >
//                     <td className={td} onClick={(e) => e.stopPropagation()}>
//                       <input type="checkbox" checked={selected.includes(r.id)} onChange={() => setSelected((p) => p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id])} />
//                     </td>
//                     <td className={td}>
//                       <div className="flex items-center gap-2.5">
//                         <div className="h-8 w-8 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
//                           {(r.applicant_name ?? "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
//                         </div>
//                         <div>
//                           <p className="font-medium leading-tight">{r.applicant_name ?? "—"}</p>
//                           <p className="text-xs text-muted-foreground">{r.applicant_phone ?? r.applicant_email ?? ""}</p>
//                         </div>
//                       </div>
//                     </td>
//                     <td className={td + " font-mono text-xs"}>{r.application_number}</td>
//                     <td className={td}>{r.lender_id ? lenderName[r.lender_id] ?? `#${r.lender_id}` : "—"}</td>
//                     <td className={td}>{r.loan_type ?? "—"}</td>
//                     <td className={td + " font-medium"}>{gbpCompact(r.loan_amount)}</td>
//                     <td className={td}><StageBadge stage={r.stage} /></td>
//                     <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//             {!loading && rows.length === 0 && <Empty text="No applications match your filters" />}
//             {loading && <Loading />}
//           </div>

//           <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-muted-foreground">
//             <span>Showing {rows.length} application{rows.length === 1 ? "" : "s"}</span>
//             {more && !loading && (
//               <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>
//                 Load More <ChevronDown className="h-4 w-4" />
//               </button>
//             )}
//           </div>
//         </Card>
//       </div>

//       {active && (
//         <Loan360Panel
//           loanId={active}
//           lenderName={lenderName}
//           reloadKey={nonce}
//           onClose={() => setActive(null)}
//           onChanged={patchRow}
//           onDeleted={() => { setRows((p) => p.filter((r) => r.id !== active)); setActive(null); stats.reload(); }}
//           onMove={setStageFor}
//           onEdit={setEditing}
//         />
//       )}

//       <LoanFormModal
//         open={creating || !!editing} loan={editing} lenders={lenders.data ?? []}
//         onClose={() => { setCreating(false); setEditing(null); }}
//         onSaved={(l, wasEdit) => {
//           if (wasEdit) { patchRow(l); setNonce((n) => n + 1); } else { setRows((p) => [l, ...p]); setActive(l.id); }
//           setCreating(false); setEditing(null); stats.reload();
//         }}
//       />
//       <FromLeadModal open={fromLead} onClose={() => setFromLead(false)}
//         onCreated={(l) => { setFromLead(false); setRows((p) => [l, ...p]); setActive(l.id); stats.reload(); }} />
//       <StageModal loan={stageFor} onClose={() => setStageFor(null)}
//         onDone={(l) => { patchRow(l); setStageFor(null); setNonce((n) => n + 1); stats.reload(); }} />
//     </div>
//   );
// }

// // ═══════════════════════════ 360 PANEL ═══════════════════════════
// type PTab = "overview" | "documents" | "timeline" | "commission" | "credit";

// function Loan360Panel({
//   loanId, lenderName, reloadKey, onClose, onChanged, onDeleted, onMove, onEdit,
// }: {
//   loanId: number; lenderName: Record<number, string>; reloadKey: number; onClose: () => void;
//   onChanged: (l: Loan) => void; onDeleted: () => void; onMove: (l: Loan) => void; onEdit: (l: Loan) => void;
// }) {
//   const { data, loading, error, reload } = useApi<Loan360>(`/loans/${loanId}/360`);
//   const d = data && data.loan.id === loanId ? data : null;
//   const [tab, setTab] = useState<PTab>("overview");
//   const [err, setErr] = useState("");
//   const first = useRef(true);

//   useEffect(() => { setTab("overview"); setErr(""); }, [loanId]);
//   useEffect(() => { if (first.current) { first.current = false; return; } reload(); }, [reloadKey]);
//   useEffect(() => { if (d?.loan) onChanged(d.loan); }, [d?.loan]);

//   async function remove() {
//     if (!confirm("Delete this application? This cannot be undone.")) return;
//     try { await api(`/loans/${loanId}`, { method: "DELETE" }); onDeleted(); } catch (e: any) { setErr(e.message); }
//   }

//   const loan = d?.loan;
//   const canDelete = loan && !["sanctioned", "disbursed"].includes(loan.stage);
//   const canEdit = loan && loan.stage !== "disbursed";
//   return (
//     <aside className="w-[400px] shrink-0 border-l bg-card flex flex-col h-full">
//       <div className="p-4 border-b">
//         <div className="flex items-start justify-between gap-2">
//           <div className="flex items-center gap-3 min-w-0">
//             <div className="h-11 w-11 rounded-full gradient-primary text-primary-foreground flex items-center justify-center font-semibold shrink-0">
//               {(loan?.applicant_name ?? "?")[0]}
//             </div>
//             <div className="min-w-0">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <h3 className="font-bold truncate">{loan?.applicant_name ?? "Loading…"}</h3>
//                 {loan && <StageBadge stage={loan.stage} />}
//               </div>
//               <p className="text-xs text-muted-foreground font-mono">{loan?.application_number}</p>
//               <p className="text-xs text-muted-foreground">Created: {fmtDateTime(loan?.created_at)}</p>
//             </div>
//           </div>
//           <button onClick={onClose} className="p-1 rounded-md hover:bg-muted"><X className="h-4 w-4" /></button>
//         </div>
//         {d && (
//           <div className="grid grid-cols-3 gap-2 mt-4">
//             <MiniStat tone="bg-blue-500/10" label="Amount" value={gbpCompact(loan?.loan_amount)} />
//             <MiniStat tone="bg-violet-500/10" label="Docs verified" value={`${d.summary.docs_verified}/${d.documents.length}`} />
//             <MiniStat tone="bg-orange-500/10" label="Days in stage" value={String(d.summary.days_in_stage)} />
//           </div>
//         )}
//       </div>

//       <Tabs<PTab> value={tab} onChange={setTab} tabs={[
//         { key: "overview", label: "Overview" }, { key: "documents", label: "Docs" }, { key: "timeline", label: "Timeline" },
//         { key: "commission", label: "Payout" }, { key: "credit", label: "Credit" },
//       ]} />

//       <div className="flex-1 overflow-y-auto p-4 space-y-4">
//         {error && <ErrorBox message={error} />}
//         {err && <ErrorBox message={err} />}
//         {loading && !d && <Loading />}
//         {d && tab === "overview" && <OverviewTab d={d} lenderName={lenderName} onChange={reload} />}
//         {d && tab === "documents" && <DocumentsTab d={d} onChange={reload} />}
//         {d && tab === "timeline" && <TimelineTab d={d} />}
//         {d && tab === "commission" && <CommissionTab d={d} />}
//         {d && tab === "credit" && <CreditTab d={d} onChange={reload} />}
//       </div>

//       <div className="p-3 border-t flex gap-2 bg-card">
//         {canDelete && <button className={btnGhost + " text-red-600"} title="Delete" onClick={remove}><Trash2 className="h-4 w-4" /></button>}
//         {canEdit && <button className={btnGhost} onClick={() => loan && onEdit(loan)}><Pencil className="h-4 w-4" />Edit</button>}
//         <button className={btnPrimary + " flex-1"} disabled={!d || d.next_stages.length === 0} onClick={() => loan && onMove(loan)}>
//           <ArrowRightLeft className="h-4 w-4" />Move Stage
//         </button>
//       </div>
//     </aside>
//   );
// }

// function MiniStat({ label: l, value, tone }: { label: string; value: string; tone: string }) {
//   return (
//     <div className={cn("rounded-lg p-2.5", tone)}>
//       <p className="text-[11px] text-muted-foreground">{l}</p>
//       <p className="text-sm font-bold">{value}</p>
//     </div>
//   );
// }

// function InfoRow({ k, v }: { k: string; v: React.ReactNode }) {
//   return (
//     <div className="flex justify-between gap-4 py-1.5 text-sm">
//       <dt className="text-muted-foreground">{k}</dt>
//       <dd className="font-medium text-right break-words max-w-[60%]">{v || "—"}</dd>
//     </div>
//   );
// }

// // ── Overview ──
// function OverviewTab({ d, lenderName, onChange }: { d: Loan360; lenderName: Record<number, string>; onChange: () => void }) {
//   const l = d.loan;
//   const rd = d.submission_readiness;
//   return (
//     <>
//       {l.stage === "docs_pending" && (
//         rd.ready
//           ? <Notice tone="success">Ready to submit to the bank. Use <b>Move Stage</b>.</Notice>
//           : (
//             <Notice tone="warn">
//               <p className="font-medium mb-1">Before you can submit:</p>
//               <ul className="list-disc pl-5 space-y-0.5 text-xs">{rd.blockers.map((b, i) => <li key={i}>{b.message}</li>)}</ul>
//             </Notice>
//           )
//       )}
//       {l.stage === "rejected" && l.rejection_reason && <ErrorBox message={`Rejected: ${l.rejection_reason}`} />}

//       <Card className="p-4">
//         <h4 className="font-semibold text-sm mb-1">Loan Information</h4>
//         <dl className="divide-y">
//           <InfoRow k="Type" v={l.loan_type} />
//           <InfoRow k="Requested" v={gbp(l.loan_amount)} />
//           <InfoRow k="Tenure / rate" v={l.tenure_months ? `${l.tenure_months} mo @ ${l.interest_rate ?? "—"}%` : null} />
//           <InfoRow k="EMI" v={l.emi_amount ? gbp(l.emi_amount) : null} />
//           <InfoRow k="Lender" v={d.lender?.name ?? (l.lender_id ? lenderName[l.lender_id] : null)} />
//           <InfoRow k="Bank ref" v={l.bank_reference_number} />
//           <InfoRow k="Bank contact" v={l.bank_contact_person} />
//         </dl>
//       </Card>

//       {(l.approved_amount || l.disbursed_amount) && (
//         <Card className="p-4">
//           <h4 className="font-semibold text-sm mb-1">Sanction & Disbursement</h4>
//           <dl className="divide-y">
//             <InfoRow k="Approved" v={l.approved_amount ? gbp(l.approved_amount) : null} />
//             <InfoRow k="Approved tenure / rate" v={l.approved_tenure_months ? `${l.approved_tenure_months} mo @ ${l.approved_interest_rate ?? "—"}%` : null} />
//             <InfoRow k="Processing fee" v={l.processing_fee ? gbp(l.processing_fee) : null} />
//             <InfoRow k="Conditions" v={l.sanction_conditions} />
//             <InfoRow k="Disbursed" v={l.disbursed_amount ? gbp(l.disbursed_amount) : null} />
//           </dl>
//         </Card>
//       )}

//       {["submitted_to_bank", "under_review", "sanctioned", "disbursed"].includes(l.stage) && (
//         <SanctionLetterCard loan={l} onChange={onChange} />
//       )}

//       <Card className="p-4">
//         <h4 className="font-semibold text-sm mb-1">Applicant</h4>
//         <dl className="divide-y">
//           <InfoRow k="Phone" v={l.applicant_phone} />
//           <InfoRow k="Email" v={l.applicant_email} />
//           <InfoRow k="National Insurance" v={l.applicant_pan} />
//           <InfoRow k="Employment" v={label(l.employment_type)} />
//           <InfoRow k="Monthly income" v={l.monthly_income ? gbp(l.monthly_income) : null} />
//           <InfoRow k="Credit Score" v={l.cibil_score} />
//         </dl>
//       </Card>

//       {l.stage === "docs_pending" && <EligibleLenders loan={l} onChange={onChange} />}

//       {d.lender?.rm_name && (
//         <Card className="p-4">
//           <h4 className="font-semibold text-sm mb-1">Lender RM</h4>
//           <p className="text-sm">{d.lender.rm_name}</p>
//           <p className="text-xs text-muted-foreground">{d.lender.rm_phone}</p>
//         </Card>
//       )}
//     </>
//   );
// }

// function SanctionLetterCard({ loan, onChange }: { loan: Loan; onChange: () => void }) {
//   const ref = useRef<HTMLInputElement>(null);
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState("");
//   const url = loan.sanction_letter_url;
//   async function upload(file: File) {
//     setBusy(true); setErr("");
//     try {
//       const fd = new FormData(); fd.append("file", file);
//       await api(`/loans/${loan.id}/sanction-letter`, { method: "POST", form: fd });
//       onChange();
//     } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
//   }
//   async function open() {
//     if (!url) return;
//     if (/^https?:\/\//i.test(url)) return void window.open(url, "_blank", "noopener");
//     try { await downloadSanctionLetter(loan.id, loan.application_number); } catch (e: any) { setErr(e.message); }
//   }
//   return (
//     <Card className="p-4 space-y-2">
//       <h4 className="font-semibold text-sm">Sanction letter</h4>
//       {err && <ErrorBox message={err} />}
//       <div className="flex gap-2 items-center">
//         <FileText className="h-4 w-4 text-muted-foreground" />
//         <span className="text-sm flex-1">{url ? "Letter on file" : "Not uploaded yet"}</span>
//         {url && <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={open}><Download className="h-3.5 w-3.5" />View</button>}
//         <input ref={ref} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
//         <button className={btnGhost + " !h-8 !px-2.5 text-xs"} disabled={busy} onClick={() => ref.current?.click()}>
//           <Upload className="h-3.5 w-3.5" />{busy ? "…" : url ? "Replace" : "Upload"}
//         </button>
//       </div>
//     </Card>
//   );
// }

// function EligibleLenders({ loan, onChange }: { loan: Loan; onChange: () => void }) {
//   const { data, loading, error } = useApi<EligibleLender[]>(`/loans/${loan.id}/eligible-lenders`);
//   const [err, setErr] = useState("");
//   async function pick(id: number) {
//     setErr("");
//     try { await api(`/loans/${loan.id}`, { method: "PUT", body: { lender_id: id } }); onChange(); } catch (e: any) { setErr(e.message); }
//   }
//   return (
//     <Card className="p-4 space-y-2">
//       <h4 className="font-semibold text-sm">Suggested lenders <span className="text-xs font-normal text-muted-foreground">(best payout first)</span></h4>
//       {(error || err) && <ErrorBox message={error || err} />}
//       {loading && <Loading />}
//       {data && data.length === 0 && <p className="text-sm text-muted-foreground">No lender matches this product / ticket size / tenure.</p>}
//       {data?.slice(0, 5).map((l) => (
//         <div key={l.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
//           <div className="min-w-0">
//             <p className="text-sm font-medium truncate">{l.name}</p>
//             <p className="text-[11px] text-muted-foreground">
//               Payout {l.payout_percentage}% · Rate {l.interest_rate_min ?? "?"}–{l.interest_rate_max ?? "?"}% · {l.expected_sanction_days ?? "?"}d sanction
//             </p>
//           </div>
//           {loan.lender_id === l.id
//             ? <span className="text-xs text-emerald-600 font-medium">Selected</span>
//             : <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => pick(l.id)}>Select</button>}
//         </div>
//       ))}
//     </Card>
//   );
// }

// // ── Documents ──
// const CHECK_TONE: Record<string, string> = {
//   verified: "text-emerald-600", pending: "text-amber-600", rejected: "text-red-600", missing: "text-muted-foreground",
// };

// function DocumentsTab({ d, onChange }: { d: Loan360; onChange: () => void }) {
//   const [docType, setDocType] = useState("passport");
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState("");
//   const [rejectId, setRejectId] = useState<number | null>(null);
//   const fileRef = useRef<HTMLInputElement>(null);
//   const stage = d.loan.stage;
//   const locked = stage === "disbursed";
//   const canDelete = !["sanctioned", "disbursed"].includes(stage);

//   async function upload(file: File) {
//     setBusy(true); setErr("");
//     try {
//       const fd = new FormData();
//       fd.append("loan_id", String(d.loan.id)); fd.append("doc_type", docType); fd.append("file", file);
//       await api("/kyc/upload", { method: "POST", form: fd });
//       onChange();
//     } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
//   }
//   async function verify(id: number) {
//     try { await api(`/kyc/${id}/verify`, { method: "PATCH", body: { status: "verified" } }); onChange(); } catch (e: any) { setErr(e.message); }
//   }
//   async function del(id: number) {
//     if (!confirm("Delete this document?")) return;
//     try { await api(`/kyc/${id}`, { method: "DELETE" }); onChange(); } catch (e: any) { setErr(e.message); }
//   }

//   return (
//     <>
//       <Card className="p-3">
//         <h4 className="font-semibold text-sm mb-2">Required documents</h4>
//         <div className="divide-y text-sm">
//           {d.document_checklist.map((c) => (
//             <div key={c.label} className="flex items-center justify-between py-1.5">
//               <span>{c.label}</span>
//               <span className={cn("text-xs font-medium", CHECK_TONE[c.status])}>{label(c.status)}</span>
//             </div>
//           ))}
//         </div>
//       </Card>

//       {!locked && (
//         <>
//           <Card className="p-3 flex gap-2 items-center">
//             <select className={inputCls} value={docType} onChange={(e) => setDocType(e.target.value)}>
//               {DOC_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
//             </select>
//             <input ref={fileRef} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
//             <button className={btnPrimary} disabled={busy} onClick={() => fileRef.current?.click()}>
//               <Upload className="h-4 w-4" />{busy ? "…" : "Upload"}
//             </button>
//           </Card>
//           <p className="text-[11px] text-muted-foreground -mt-2">PDF, JPG, PNG, DOC(X) · max 10 MB · file content must match its extension</p>
//         </>
//       )}
//       {err && <ErrorBox message={err} />}
//       {d.documents.length === 0 && <Empty text="No documents uploaded" />}
//       {d.documents.map((doc) => (
//         <Card key={doc.id} className="p-3">
//           <div className="flex items-start justify-between gap-2">
//             <div className="min-w-0">
//               <p className="text-sm font-medium">{doc.doc_label || label(doc.doc_type)}</p>
//               <p className="text-xs text-muted-foreground truncate">{doc.file_name}</p>
//             </div>
//             <StatusBadge status={doc.status} />
//           </div>
//           {doc.rejection_reason && <p className="text-xs text-red-600 mt-1">Reason: {doc.rejection_reason}</p>}
//           <div className="flex gap-1.5 mt-2">
//             <button className={btnGhost + " !h-7 !px-2 text-xs"} onClick={() => downloadKyc(doc.id, doc.file_name ?? "document").catch((e) => setErr(e.message))}>
//               <Download className="h-3.5 w-3.5" />Download
//             </button>
//             {doc.status === "pending" && (<>
//               <button className={btnGhost + " !h-7 !px-2 text-xs text-emerald-600"} onClick={() => verify(doc.id)}><Check className="h-3.5 w-3.5" />Verify</button>
//               <button className={btnGhost + " !h-7 !px-2 text-xs text-red-600"} onClick={() => setRejectId(doc.id)}><Ban className="h-3.5 w-3.5" />Reject</button>
//             </>)}
//             {canDelete && <button className={btnGhost + " !h-7 !px-2 text-xs ml-auto"} onClick={() => del(doc.id)}><Trash2 className="h-3.5 w-3.5" /></button>}
//           </div>
//         </Card>
//       ))}

//       <PromptModal
//         open={rejectId !== null} title="Reject document" label="Reason for rejection" submitLabel="Reject"
//         onClose={() => setRejectId(null)}
//         onSubmit={async (reason) => {
//           await api(`/kyc/${rejectId}/verify`, { method: "PATCH", body: { status: "rejected", rejection_reason: reason } });
//           setRejectId(null); onChange();
//         }}
//       />
//     </>
//   );
// }

// // ── Timeline ──
// function TimelineTab({ d }: { d: Loan360 }) {
//   if (d.timeline.length === 0) return <Empty text="No history yet" />;
//   return (
//     <ol className="relative border-l ml-2 space-y-4">
//       {[...d.timeline].reverse().map((t, i) => (
//         <li key={i} className="ml-4">
//           <span className="absolute -left-1.5 h-3 w-3 rounded-full bg-primary border-2 border-card" />
//           <p className="text-sm font-medium">
//             {t.from ? `${label(t.from)} → ` : ""}{label(t.to)}
//           </p>
//           {t.remarks && <p className="text-xs text-muted-foreground">{t.remarks}</p>}
//           <p className="text-[11px] text-muted-foreground">{fmtDateTime(t.at)}{t.by ? ` · user #${t.by}` : ""}</p>
//         </li>
//       ))}
//     </ol>
//   );
// }

// // ── Commission ──
// function CommissionTab({ d }: { d: Loan360 }) {
//   const c = d.commission;
//   if (!c) return <Empty text="Commission is created automatically once the loan is disbursed" />;
//   return (
//     <Card className="p-4">
//       <div className="flex justify-between items-center mb-2">
//         <h4 className="font-semibold text-sm">Commission</h4><StatusBadge status={c.status} />
//       </div>
//       <dl className="divide-y">
//         <InfoRow k="Disbursed" v={gbp(c.disbursed_amount)} />
//         <InfoRow k="Payout %" v={`${c.payout_percentage}%`} />
//         <InfoRow k="Expected" v={gbp(c.expected_amount)} />
//         <InfoRow k="TDS" v={gbp(c.tds_deducted)} />
//         <InfoRow k="Net expected" v={gbp(c.net_expected)} />
//         <InfoRow k="Received" v={gbp(c.received_amount)} />
//         <InfoRow k="Received on" v={fmtDate(c.received_date)} />
//       </dl>
//       <p className="text-xs text-muted-foreground mt-2">Record payments or raise disputes from the Commissions tab.</p>
//     </Card>
//   );
// }

// // ── Credit ──
// function CreditTab({ d, onChange }: { d: Loan360; onChange: () => void }) {
//   const [bureau, setBureau] = useState("Experian");
//   const [consent, setConsent] = useState(false);
//   const [err, setErr] = useState("");
//   const [busy, setBusy] = useState(false);

//   async function run(path: string, body: unknown) {
//     setBusy(true); setErr("");
//     try { await api(path, { method: "POST", body }); onChange(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
//   }
//   function request() {
//     if (!consent) return setErr("Applicant consent is required to pull a credit report");
//     run("/credit-checks", { loan_id: d.loan.id, bureau_name: bureau, consent_given: true });
//   }
//   function refresh(id: number) {
//     if (!consent) return setErr("Tick the consent box first");
//     run(`/credit-checks/${id}/refresh`, { consent_given: true });
//   }

//   return (
//     <>
//       <Card className="p-3 space-y-2">
//         <label className="flex items-start gap-2 text-sm">
//           <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
//           <span>Applicant has given consent to pull their credit report</span>
//         </label>
//         <div className="flex gap-2">
//           <select className={inputCls} value={bureau} onChange={(e) => setBureau(e.target.value)}>
//             {["Experian", "Equifax", "TransUnion", "Experian Business"].map((b) => <option key={b}>{b}</option>)}
//           </select>
//           <button className={btnPrimary} onClick={request} disabled={busy}>{busy ? "…" : "Pull report"}</button>
//         </div>
//       </Card>
//       {err && <ErrorBox message={err} />}
//       {d.credit_checks.length === 0 && <Empty text="No credit checks yet" />}
//       {d.credit_checks.map((c) => (
//         <Card key={c.id} className="p-3 flex items-center justify-between gap-2">
//           <div>
//             <p className="text-sm font-medium">{c.bureau_name}</p>
//             <p className="text-xs text-muted-foreground">{fmtDateTime(c.fetched_at)}</p>
//             <button className="text-xs text-primary hover:underline mt-1" disabled={busy} onClick={() => refresh(c.id)}>Refresh</button>
//           </div>
//           <div className="text-right">
//             <p className="text-lg font-bold">{c.cibil_score ?? "—"}</p>
//             <p className="text-xs text-muted-foreground">{c.score_band ?? "Awaiting result"}</p>
//           </div>
//         </Card>
//       ))}
//     </>
//   );
// }

// // ═══════════════════════════ CREATE / EDIT ═══════════════════════════
// const EMPTY_FORM = {
//   applicant_name: "", applicant_phone: "", applicant_email: "", applicant_pan: "", applicant_aadhaar: "", applicant_dob: "",
//   loan_type: LOAN_TYPES[0], loan_amount: "", tenure_months: "", interest_rate: "", lender_id: "",
//   employment_type: "salaried", monthly_income: "", purpose: "",
// };

// function LoanFormModal({
//   open, loan, lenders, onClose, onSaved,
// }: { open: boolean; loan: Loan | null; lenders: Lender[]; onClose: () => void; onSaved: (l: Loan, wasEdit: boolean) => void }) {
//   const [f, setF] = useState(EMPTY_FORM);
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState("");
//   const isEdit = !!loan;

//   useEffect(() => {
//     if (!open) return;
//     if (loan) {
//       const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
//       setF({
//         applicant_name: s(loan.applicant_name), applicant_phone: s(loan.applicant_phone), applicant_email: s(loan.applicant_email),
//         applicant_pan: s(loan.applicant_pan), applicant_aadhaar: s(loan.applicant_aadhaar), applicant_dob: s(loan.applicant_dob).slice(0, 10),
//         loan_type: loan.loan_type || LOAN_TYPES[0], loan_amount: s(loan.loan_amount), tenure_months: s(loan.tenure_months),
//         interest_rate: s(loan.interest_rate), lender_id: s(loan.lender_id), employment_type: loan.employment_type || "salaried",
//         monthly_income: s(loan.monthly_income), purpose: s(loan.purpose),
//       });
//     } else setF(EMPTY_FORM);
//     setErr("");
//   }, [open, loan?.id]);

//   const set = (k: keyof typeof EMPTY_FORM) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
//   const n = (v: string) => (v === "" ? undefined : Number(v));

//   function validate(): string {
//     if (f.applicant_name.trim().length < 2) return "Applicant name must be at least 2 characters";
//     if (!/^\+?\d{10,15}$/.test(f.applicant_phone.replace(/[\s\-()]/g, ""))) return "Enter a valid phone number (10–15 digits)";
//     if (!(Number(f.loan_amount) > 0)) return "Loan amount is required";
//     const t = Number(f.tenure_months);
//     if (!(t >= 1 && t <= 360)) return "Tenure must be between 1 and 360 months";
//     const r = f.interest_rate === "" ? NaN : Number(f.interest_rate);
//     if (!(r >= 0 && r <= 50)) return "Interest rate must be between 0 and 50%";
//     return "";
//   }

//   async function submit() {
//     const v = validate();
//     if (v) return setErr(v);
//     setBusy(true); setErr("");
//     try {
//       const body = {
//         applicant_name: f.applicant_name.trim(), applicant_phone: f.applicant_phone.trim(),
//         applicant_email: f.applicant_email.trim() || undefined,
//         applicant_pan: f.applicant_pan.trim().toUpperCase() || undefined,
//         applicant_aadhaar: f.applicant_aadhaar.trim() || undefined,
//         applicant_dob: f.applicant_dob ? new Date(f.applicant_dob).toISOString() : undefined,
//         loan_type: f.loan_type, loan_amount: Number(f.loan_amount), tenure_months: Number(f.tenure_months),
//         interest_rate: Number(f.interest_rate), lender_id: n(f.lender_id), employment_type: f.employment_type || undefined,
//         monthly_income: n(f.monthly_income), purpose: f.purpose.trim() || undefined,
//       };
//       const saved = isEdit
//         ? await api<Loan>(`/loans/${loan!.id}`, { method: "PUT", body })
//         : await api<Loan>("/loans", { method: "POST", body });
//       onSaved(saved, isEdit);
//     } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
//   }

//   return (
//     <Modal open={open} onClose={onClose} width="max-w-2xl"
//       title={isEdit ? `Edit ${loan!.application_number}` : "New loan application"}
//       footer={<>
//         <button className={btnGhost} onClick={onClose}>Cancel</button>
//         <button className={btnPrimary} onClick={submit} disabled={busy}>{busy ? "Saving…" : isEdit ? "Save changes" : "Create"}</button>
//       </>}>
//       {err && <ErrorBox message={err} />}
//       <div className="grid grid-cols-2 gap-3">
//         <Field label="Applicant name *" className="col-span-2"><input className={inputCls} value={f.applicant_name} onChange={set("applicant_name")} /></Field>
//         <Field label="Phone *"><input className={inputCls} value={f.applicant_phone} onChange={set("applicant_phone")} /></Field>
//         <Field label="Email"><input className={inputCls} value={f.applicant_email} onChange={set("applicant_email")} /></Field>
//         <Field label="National Insurance Number"><input className={inputCls} value={f.applicant_pan} onChange={(e) => setF((p) => ({ ...p, applicant_pan: e.target.value.toUpperCase() }))} placeholder="QQ123456C" /></Field>
//         <Field label="Date of birth"><input type="date" className={inputCls} value={f.applicant_dob} onChange={set("applicant_dob")} /></Field>
//         <Field label="Employment"><select className={inputCls} value={f.employment_type} onChange={set("employment_type")}>{EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select></Field>
//         <Field label="Loan type *"><select className={inputCls} value={f.loan_type} onChange={set("loan_type")}>{LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
//         <Field label="Lender"><select className={inputCls} value={f.lender_id} onChange={set("lender_id")}><option value="">— Select —</option>{lenders.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
//         <Field label="Loan amount (£) *"><input type="number" className={inputCls} value={f.loan_amount} onChange={set("loan_amount")} /></Field>
//         <Field label="Tenure (months) *"><input type="number" className={inputCls} value={f.tenure_months} onChange={set("tenure_months")} /></Field>
//         <Field label="Interest rate (% p.a.) *"><input type="number" step="0.01" className={inputCls} value={f.interest_rate} onChange={set("interest_rate")} /></Field>
//         <Field label="Monthly income (£)"><input type="number" className={inputCls} value={f.monthly_income} onChange={set("monthly_income")} /></Field>
//         <Field label="Purpose" className="col-span-2"><input className={inputCls} value={f.purpose} onChange={set("purpose")} /></Field>
//       </div>
//       <p className="text-xs text-muted-foreground">EMI is calculated automatically. The required-document list depends on employment and loan type.</p>
//     </Modal>
//   );
// }

// function FromLeadModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (l: Loan) => void }) {
//   const [leadId, setLeadId] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState("");
//   useEffect(() => { if (open) { setLeadId(""); setErr(""); } }, [open]);
//   async function go() {
//     if (!Number(leadId)) return setErr("Enter a lead ID");
//     setBusy(true); setErr("");
//     try { onCreated(await api<Loan>(`/loans/from-lead/${Number(leadId)}`, { method: "POST" })); }
//     catch (e: any) { setErr(e.message); } finally { setBusy(false); }
//   }
//   return (
//     <Modal open={open} onClose={onClose} title="Create application from a won lead"
//       footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={go} disabled={busy}>{busy ? "Creating…" : "Create"}</button></>}>
//       {err && <ErrorBox message={err} />}
//       <Field label="Lead ID"><input type="number" className={inputCls} value={leadId} onChange={(e) => setLeadId(e.target.value)} autoFocus /></Field>
//       <p className="text-xs text-muted-foreground">Name, phone, email and value are copied from the lead. Only leads in "won" status are accepted, and one application per lead.</p>
//     </Modal>
//   );
// }



// src/routes/_authenticated/fintech.applications.tsx — Applications + persistent Loan 360 panel
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { useCurrency } from "@/hooks/use-currency";
import { useAuth } from "@/hooks/use-auth";
import { API_URL } from "@/lib/api";
import { usePermissions } from "@/contexts/PermissionsContext"; // ⭐ Dynamic Permissions
import { saveVerifiedCats, countVerifiedDocs } from "@/lib/manual-doc-verify";
import {
  Search, Plus, X, FileStack, Clock, CheckCircle2, Banknote, Upload, Download, Trash2,
  Check, Ban, ArrowRightLeft, ChevronDown, Pencil, UserPlus, FileText, Eye, ChevronRight,
} from "lucide-react";
import {
  api, downloadKyc, downloadSanctionLetter, useApi, useLoanStats, STAGES, LOAN_TYPES, EMPLOYMENT_TYPES,
  DOC_TYPES, PAN_RE, Loan, Lender, Loan360, LoanStage, EligibleLender, BulkResult, detailText,
  fmtDate, fmtDateTime, label, INDIAN_DOCUMENT_CATEGORIES,
} from "@/lib/fintech-api";
import {
  PageHeader, StatCard, Card, StageBadge, StatusBadge, Modal, Field, Tabs, Loading, Empty, ErrorBox, Notice,
  PromptModal, inputCls, btnPrimary, btnGhost, th, td,
} from "@/components/fintech/ui";
import { StageModal } from "@/components/fintech/stage-modal";
import { cn } from "@/lib/utils";

export const Route = defineRoute("/_authenticated/fintech/applications")({
  head: () => ({ meta: [{ title: "Applications — Fintech DSA" }] }),
  component: ApplicationsPage,
});

const PAGE = 20;
const BULK_STAGES = STAGES.filter((s) => !["sanctioned", "disbursed"].includes(s.value));

function ApplicationsPage() {
  const { formatCompact } = useCurrency();
  const { user } = useAuth();
  const { hasPermission } = usePermissions() as any;

  // ⭐ Dynamic Permission Helper
  const checkPerm = (module: string, action: string) => {
    if (typeof hasPermission === "function") return hasPermission(module, action);
    return true; // Fallback
  };

  const canCreate = checkPerm("loans", "create");
  const [page, setPage] = useState(0);
  const canEdit = checkPerm("loans", "edit");
  const canDelete = checkPerm("loans", "delete");
  const canSubmit = checkPerm("loans", "submit");
  const canManageCredit = checkPerm("credit_checks", "create");
  const canDeleteKyc = checkPerm("kyc", "delete");

  const [rows, setRows] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [loanType, setLoanType] = useState("");
  const [lenderId, setLenderId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Loan | null>(null);
  const [fromLead, setFromLead] = useState(false);
  const [bulkStage, setBulkStage] = useState<LoanStage | "">("");
  const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
  const [stageFor, setStageFor] = useState<Loan | null>(null);
  const [nonce, setNonce] = useState(0);

  const stats = useLoanStats();
  const lenders = useApi<Lender[]>("/lenders", { limit: 500 });
  const lenderName = useMemo(() => Object.fromEntries((lenders.data ?? []).map((l) => [l.id, l.name])), [lenders.data]);
  const appNo = useMemo(() => Object.fromEntries(rows.map((r) => [r.id, r.application_number])), [rows]);

  useEffect(() => { const t = setTimeout(() => setQ(search), 300); return () => clearTimeout(t); }, [search]);

  const fetchPage = useCallback(async (skip: number, replace: boolean) => {
    setLoading(true); setError("");
    try {
      const data = await api<Loan[]>("/loans", {
        query: {
          stage, loan_type: loanType, lender_id: lenderId, search: q, agent_id: agentId,
          date_from: dateFrom ? `${dateFrom}T00:00:00` : "", date_to: dateTo ? `${dateTo}T23:59:59` : "",
          skip, limit: PAGE,
        },
      });
      setRows((p) => (replace ? data : [...p, ...data]));
      setMore(data.length === PAGE);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [stage, loanType, lenderId, q, agentId, dateFrom, dateTo]);

  useEffect(() => { setSelected([]); fetchPage(0, true); }, [fetchPage]);

  const patchRow = (l: Loan) => setRows((p) => p.map((r) => (r.id === l.id ? { ...r, ...l } : r)));
  const allChecked = rows.length > 0 && selected.length === rows.length;
  const hasFilters = !!(stage || loanType || lenderId || search || agentId || dateFrom || dateTo);
  const clearFilters = () => { setSearch(""); setStage(""); setLoanType(""); setLenderId(""); setAgentId(""); setDateFrom(""); setDateTo(""); };

  async function applyBulk() {
    if (!bulkStage || !selected.length) return;
    let rejection_reason: string | undefined;
    if (bulkStage === "rejected") {
      rejection_reason = window.prompt("Rejection reason for all selected applications?")?.trim();
      if (!rejection_reason) return;
    }
    try {
      const r = await api<BulkResult>("/loans/bulk-stage-update", {
        method: "POST", body: { loan_ids: selected, stage: bulkStage, rejection_reason },
      });
      setBulkResult(r); setBulkStage(""); setSelected([]);
      fetchPage(0, true); stats.reload(); setNonce((n) => n + 1);
    } catch (e: any) { setError(e.message); }
  }

  const c = (k: string) => stats.counts[k] ?? 0;

  return (
    <div className="flex h-full min-h-0">
      <div className="flex-1 min-w-0 overflow-auto p-6 space-y-5">
        <PageHeader
          title="Applications"
          subtitle="Manage and track every loan application"
          actions={canCreate && (
            <>
              <button className={btnGhost} onClick={() => setFromLead(true)}><UserPlus className="h-4 w-4" />From Won Lead</button>
              <button className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" />New Application</button>
            </>
          )}
        />

        {/* Clickable Tile Bars */}
        <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
          <div onClick={() => { setStage(""); setPage(0); }} className="cursor-pointer hover:opacity-80 transition-opacity">
            <StatCard icon={<FileStack className="h-5 w-5" />} label="Total" value={stats.total} tone="blue" />
          </div>
          <div onClick={() => { setStage("docs_pending"); setPage(0); }} className="cursor-pointer hover:opacity-80 transition-opacity">
            <StatCard icon={<Clock className="h-5 w-5" />} label="Docs Pending" value={c("docs_pending")} tone="amber" />
          </div>
          <div onClick={() => { setStage("sanctioned"); setPage(0); }} className="cursor-pointer hover:opacity-80 transition-opacity">
            <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Sanctioned" value={c("sanctioned")} tone="purple" />
          </div>
          <div onClick={() => { setStage("disbursed"); setPage(0); }} className="cursor-pointer hover:opacity-80 transition-opacity">
            <StatCard icon={<Banknote className="h-5 w-5" />} label="Disbursed" value={c("disbursed")} tone="green" />
          </div>
        </div>

        {bulkResult && (
          <Notice tone={bulkResult.failed.length ? "warn" : "success"}>
            <div className="flex justify-between gap-2">
              <span>
                {bulkResult.updated.length} moved to {label(bulkResult.stage)}
                {bulkResult.failed.length ? `, ${bulkResult.failed.length} could not be moved:` : ""}
              </span>
              <button onClick={() => setBulkResult(null)}><X className="h-4 w-4" /></button>
            </div>
            {bulkResult.failed.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
                {bulkResult.failed.map((f, i) => <li key={i}>{appNo[f.loan_id] ?? `#${f.loan_id}`}: {detailText(f.error)}</li>)}
              </ul>
            )}
          </Notice>
        )}

        <Card>
          <div className="p-4 space-y-3 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input className={inputCls + " pl-9"} placeholder="Search by name, phone, email, PAN, application no…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <select className={inputCls + " w-auto!"} value={stage} onChange={(e) => setStage(e.target.value)}>
                <option value="">All stages</option>
                {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <select className={inputCls + " w-auto!"} value={loanType} onChange={(e) => setLoanType(e.target.value)}>
                <option value="">All loan types</option>
                {LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select className={inputCls + " w-auto!"} value={lenderId} onChange={(e) => setLenderId(e.target.value)}>
                <option value="">All lenders</option>
                {(lenders.data ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <input className={inputCls + " w-28!"} type="number" placeholder="Agent ID" value={agentId} onChange={(e) => setAgentId(e.target.value)} />
              <input type="date" className={inputCls + " w-auto!"} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="Created from" />
              <span className="text-muted-foreground text-sm">to</span>
              <input type="date" className={inputCls + " w-auto!"} value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="Created to" />
              {hasFilters && <button onClick={clearFilters} className="text-sm text-primary hover:underline">Clear</button>}
            </div>
            {selected.length > 0 && canEdit && (
              <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-sm flex-wrap">
                <span className="font-medium">{selected.length} selected</span>
                <select className={inputCls + " w-auto! h-8!"} value={bulkStage} onChange={(e) => setBulkStage(e.target.value as LoanStage)}>
                  <option value="">Move to stage…</option>
                  {BULK_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <button className={btnPrimary + " h-8!"} onClick={applyBulk} disabled={!bulkStage}>Apply</button>
                <span className="text-xs text-muted-foreground">Sanction / disburse need amounts — open the application and use Move Stage.</span>
                <button className="ml-auto text-muted-foreground hover:text-foreground" onClick={() => setSelected([])}>Clear selection</button>
              </div>
            )}
          </div>

          {error && <div className="p-4"><ErrorBox message={error} /></div>}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/40">
                <tr>
                  {canEdit && <th className={th}><input type="checkbox" checked={allChecked} onChange={() => setSelected(allChecked ? [] : rows.map((r) => r.id))} /></th>}
                  <th className={th}>Applicant</th><th className={th}>Application #</th><th className={th}>Lender</th>
                  <th className={th}>Type</th><th className={th}>Amount</th><th className={th}>Stage</th><th className={th}>Created</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setActive(r.id)}
                    className={cn("border-t cursor-pointer hover:bg-muted/40 transition-colors", active === r.id && "bg-primary/5")}
                  >
                    {canEdit && (
                      <td className={td} onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(r.id)} onChange={() => setSelected((p) => p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id])} />
                      </td>
                    )}
                    <td className={td}>
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
                          {(r.applicant_name ?? "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium leading-tight">{r.applicant_name ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{r.applicant_phone ?? r.applicant_email ?? ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className={td + " font-mono text-xs"}>{r.application_number}</td>
                    <td className={td}>{r.lender_id ? lenderName[r.lender_id] ?? `#${r.lender_id}` : "—"}</td>
                    <td className={td}>{r.loan_type ?? "—"}</td>
                    <td className={td + " font-medium"}>{formatCompact(r.loan_amount)}</td>
                    <td className={td}><StageBadge stage={r.stage} /></td>
                    <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && rows.length === 0 && <Empty text="No applications match your filters" />}
            {loading && <Loading />}
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-muted-foreground">
            <span>Showing {rows.length} application{rows.length === 1 ? "" : "s"}</span>
            {more && !loading && (
              <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>
                Load More <ChevronDown className="h-4 w-4" />
              </button>
            )}
          </div>
        </Card>
      </div>

      {active && (
        <Loan360Panel
          loanId={active}
          lenderName={lenderName}
          reloadKey={nonce}
          onClose={() => setActive(null)}
          onChanged={patchRow}
          onDeleted={() => { setRows((p) => p.filter((r) => r.id !== active)); setActive(null); stats.reload(); }}
          onMove={setStageFor}
          onEdit={setEditing}
        />
      )}

      {canCreate && (
        <LoanFormModal
          open={creating || !!editing} loan={editing} lenders={lenders.data ?? []}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={(l, wasEdit) => {
            if (wasEdit) { patchRow(l); setNonce((n) => n + 1); } else { setRows((p) => [l, ...p]); setActive(l.id); }
            setCreating(false); setEditing(null); stats.reload();
          }}
        />
      )}
      {canCreate && (
        <FromLeadModal open={fromLead} onClose={() => setFromLead(false)}
          onCreated={(l) => { setFromLead(false); setRows((p) => [l, ...p]); setActive(l.id); stats.reload(); }} />
      )}
      <StageModal loan={stageFor} onClose={() => setStageFor(null)}
        onDone={(l) => { patchRow(l); setStageFor(null); setNonce((n) => n + 1); stats.reload(); }} />
    </div>
  );
}

// ═══════════════════════════ 360 PANEL ═══════════════════════════
type PTab = "overview" | "documents" | "timeline" | "commission" | "credit";

function Loan360Panel({
  loanId, lenderName, reloadKey, onClose, onChanged, onDeleted, onMove, onEdit,
}: {
  loanId: number; lenderName: Record<number, string>; reloadKey: number; onClose: () => void;
  onChanged: (l: Loan) => void; onDeleted: () => void; onMove: (l: Loan) => void; onEdit: (l: Loan) => void;
}) {
  const { formatCompact } = useCurrency();
  const { hasPermission } = usePermissions() as any;

  const checkPerm = (m: string, a: string) => typeof hasPermission === "function" ? hasPermission(m, a) : true;

  const canEditLoan = checkPerm("loans", "edit");
  const canDeleteLoan = checkPerm("loans", "delete");
  const canMoveStage = checkPerm("loans", "update_stage");

  const { data, loading, error, reload } = useApi<Loan360>(`/loans/${loanId}/360`);
  const d = data && data.loan.id === loanId ? data : null;
  const [tab, setTab] = useState<PTab>("overview");
  const [err, setErr] = useState("");
  const [, setTick] = useState(0);
  const first = useRef(true);

  useEffect(() => { setTab("overview"); setErr(""); }, [loanId]);
  useEffect(() => { if (first.current) { first.current = false; return; } reload(); }, [reloadKey]);
  useEffect(() => { if (d?.loan) onChanged(d.loan); }, [d?.loan]);

  async function remove() {
    if (!confirm("Delete this application? This cannot be undone.")) return;
    try { await api(`/loans/${loanId}`, { method: "DELETE" }); onDeleted(); } catch (e: any) { setErr(e.message); }
  }

  const loan = d?.loan;
  const canDelete = loan && !["sanctioned", "disbursed"].includes(loan.stage) && canDeleteLoan;
  const canEdit = loan && loan.stage !== "disbursed" && canEditLoan;

  return (
    <aside className="w-100 shrink-0 border-l bg-card flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-full gradient-primary text-primary-foreground flex items-center justify-center font-semibold shrink-0">
              {(loan?.applicant_name ?? "?")[0]}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold truncate">{loan?.applicant_name ?? "Loading…"}</h3>
                {loan && <StageBadge stage={loan.stage} />}
              </div>
              <p className="text-xs text-muted-foreground font-mono">{loan?.application_number}</p>
              <p className="text-xs text-muted-foreground">Created: {fmtDateTime(loan?.created_at)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        {d && (
          <div className="grid grid-cols-3 gap-2 mt-4">
            <MiniStat tone="bg-blue-500/10" label="Amount" value={formatCompact(loan?.loan_amount)} />
            <MiniStat tone="bg-violet-500/10" label="Docs verified" value={`${countVerifiedDocs(d.loan.id, d.documents)}/${d.documents.length}`} />
            <MiniStat tone="bg-orange-500/10" label="Days in stage" value={String(d.summary.days_in_stage)} />
          </div>
        )}
      </div>

      <Tabs<PTab> value={tab} onChange={setTab} tabs={[
        { key: "overview", label: "Overview" }, { key: "documents", label: "Docs" }, { key: "timeline", label: "Timeline" },
        { key: "commission", label: "Payout" }, { key: "credit", label: "Credit" },
      ]} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {error && <ErrorBox message={error} />}
        {err && <ErrorBox message={err} />}
        {loading && !d && <Loading />}
        {d && tab === "overview" && <OverviewTab d={d} lenderName={lenderName} onChange={reload} />}
        {d && tab === "documents" && (
          <DocumentsTab d={d} onChange={reload} canDeleteKyc={checkPerm("kyc", "delete")} onManualChange={() => setTick((t) => t + 1)} />
        )}
        {d && tab === "timeline" && <TimelineTab d={d} />}
        {d && tab === "commission" && <CommissionTab d={d} />}
        {d && tab === "credit" && <CreditTab d={d} onChange={reload} canManageCredit={checkPerm("credit_checks", "create")} />}
      </div>

      <div className="p-3 border-t flex gap-2 bg-card">
        {canDelete && <button className={btnGhost + " text-red-600"} title="Delete" onClick={remove}><Trash2 className="h-4 w-4" /></button>}
        {canEdit && <button className={btnGhost} onClick={() => loan && onEdit(loan)}><Pencil className="h-4 w-4" />Edit</button>}
        {canMoveStage && (
          <button className={btnPrimary + " flex-1"} disabled={!d || d.next_stages.length === 0} onClick={() => loan && onMove(loan)}>
            <ArrowRightLeft className="h-4 w-4" />Move Stage
          </button>
        )}
      </div>
    </aside>
  );
}

function MiniStat({ label: l, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={cn("rounded-lg p-2.5", tone)}>
      <p className="text-[11px] text-muted-foreground">{l}</p>
      <p className="text-sm font-bold">{value}</p>
    </div>
  );
}

function InfoRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium text-right wrap-break-word max-w-[60%]">{v || "—"}</dd>
    </div>
  );
}

// ── Overview ──
function OverviewTab({ d, lenderName, onChange }: { d: Loan360; lenderName: Record<number, string>; onChange: () => void }) {
  const { format } = useCurrency();
  const l = d.loan;
  const rd = d.submission_readiness;
  return (
    <>
      {l.stage === "docs_pending" && (
        rd.ready
          ? <Notice tone="success">Ready to submit to the bank. Use <b>Move Stage</b>.</Notice>
          : (
            <Notice tone="warn">
              <p className="font-medium mb-1">Before you can submit:</p>
              <ul className="list-disc pl-5 space-y-0.5 text-xs">{rd.blockers.map((b, i) => <li key={i}>{b.message}</li>)}</ul>
            </Notice>
          )
      )}
      {l.stage === "rejected" && l.rejection_reason && <ErrorBox message={`Rejected: ${l.rejection_reason}`} />}

      <Card className="p-4">
        <h4 className="font-semibold text-sm mb-1">Loan Information</h4>
        <dl className="divide-y">
          <InfoRow k="Type" v={l.loan_type} />
          <InfoRow k="Requested" v={format(l.loan_amount)} />
          <InfoRow k="Tenure / rate" v={l.tenure_months ? `${l.tenure_months} mo @ ${l.interest_rate ?? "—"}%` : null} />
          <InfoRow k="EMI" v={l.emi_amount ? format(l.emi_amount) : null} />
          <InfoRow k="Lender" v={d.lender?.name ?? (l.lender_id ? lenderName[l.lender_id] : null)} />
          <InfoRow k="Bank ref" v={l.bank_reference_number} />
          <InfoRow k="Bank contact" v={l.bank_contact_person} />
        </dl>
      </Card>

      {(l.approved_amount || l.disbursed_amount) && (
        <Card className="p-4">
          <h4 className="font-semibold text-sm mb-1">Sanction & Disbursement</h4>
          <dl className="divide-y">
            <InfoRow k="Approved" v={l.approved_amount ? format(l.approved_amount) : null} />
            <InfoRow k="Approved tenure / rate" v={l.approved_tenure_months ? `${l.approved_tenure_months} mo @ ${l.approved_interest_rate ?? "—"}%` : null} />
            <InfoRow k="Processing fee" v={l.processing_fee ? format(l.processing_fee) : null} />
            <InfoRow k="Conditions" v={l.sanction_conditions} />
            <InfoRow k="Disbursed" v={l.disbursed_amount ? format(l.disbursed_amount) : null} />
          </dl>
        </Card>
      )}

      {["submitted_to_bank", "under_review", "sanctioned", "disbursed"].includes(l.stage) && (
        <SanctionLetterCard loan={l} onChange={onChange} />
      )}

      <Card className="p-4">
        <h4 className="font-semibold text-sm mb-1">Applicant</h4>
        <dl className="divide-y">
          <InfoRow k="Phone" v={l.applicant_phone} />
          <InfoRow k="Email" v={l.applicant_email} />
          <InfoRow k="PAN Number" v={l.applicant_pan} />
          <InfoRow k="Aadhaar (last 4)" v={l.applicant_aadhaar} />
          <InfoRow k="Employment" v={label(l.employment_type)} />
          <InfoRow k="Monthly income" v={l.monthly_income ? format(l.monthly_income) : null} />
          <InfoRow k="CIBIL Score" v={l.cibil_score} />
        </dl>
      </Card>

      {l.stage === "docs_pending" && <EligibleLenders loan={l} onChange={onChange} />}

      {d.lender?.rm_name && (
        <Card className="p-4">
          <h4 className="font-semibold text-sm mb-1">Lender RM</h4>
          <p className="text-sm">{d.lender.rm_name}</p>
          <p className="text-xs text-muted-foreground">{d.lender.rm_phone}</p>
        </Card>
      )}
    </>
  );
}

function SanctionLetterCard({ loan, onChange }: { loan: Loan; onChange: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const url = loan.sanction_letter_url;
  async function upload(file: File) {
    setBusy(true); setErr("");
    try {
      const fd = new FormData(); fd.append("file", file);
      await api(`/loans/${loan.id}/sanction-letter`, { method: "POST", form: fd });
      onChange();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }
  async function open() {
    if (!url) return;
    if (/^https?:\/\//i.test(url)) return void window.open(url, "_blank", "noopener");
    try { await downloadSanctionLetter(loan.id, loan.application_number); } catch (e: any) { setErr(e.message); }
  }
  return (
    <Card className="p-4 space-y-2">
      <h4 className="font-semibold text-sm">Sanction letter</h4>
      {err && <ErrorBox message={err} />}
      <div className="flex gap-2 items-center">
        <FileText className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm flex-1">{url ? "Letter on file" : "Not uploaded yet"}</span>
        {url && <button className={btnGhost + " h-8! px-2.5! text-xs"} onClick={open}><Download className="h-3.5 w-3.5" />View</button>}
        <input ref={ref} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button className={btnGhost + " h-8! px-2.5! text-xs"} disabled={busy} onClick={() => ref.current?.click()}>
          <Upload className="h-3.5 w-3.5" />{busy ? "…" : url ? "Replace" : "Upload"}
        </button>
      </div>
    </Card>
  );
}

function EligibleLenders({ loan, onChange }: { loan: Loan; onChange: () => void }) {
  const { data, loading, error } = useApi<EligibleLender[]>(`/loans/${loan.id}/eligible-lenders`);
  const [err, setErr] = useState("");
  async function pick(id: number) {
    setErr("");
    try { await api(`/loans/${loan.id}`, { method: "PUT", body: { lender_id: id } }); onChange(); } catch (e: any) { setErr(e.message); }
  }
  return (
    <Card className="p-4 space-y-2">
      <h4 className="font-semibold text-sm">Suggested lenders <span className="text-xs font-normal text-muted-foreground">(best payout first)</span></h4>
      {(error || err) && <ErrorBox message={error || err} />}
      {loading && <Loading />}
      {data && data.length === 0 && <p className="text-sm text-muted-foreground">No lender matches this product / ticket size / tenure.</p>}
      {data?.slice(0, 5).map((l) => (
        <div key={l.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{l.name}</p>
            <p className="text-[11px] text-muted-foreground">
              Payout {l.payout_percentage}% · Rate {l.interest_rate_min ?? "?"}–{l.interest_rate_max ?? "?"}% · {l.expected_sanction_days ?? "?"}d sanction
            </p>
          </div>
          {loan.lender_id === l.id
            ? <span className="text-xs text-emerald-600 font-medium">Selected</span>
            : <button className={btnGhost + " h-8! px-2.5! text-xs"} onClick={() => pick(l.id)}>Select</button>}
        </div>
      ))}
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DROP-IN REPLACEMENT for the "// ── Documents ──" section in applications.tsx
// (replace CHECK_TONE + DocumentsTab with everything below).
//
// Also add:  import { saveVerifiedCats } from "@/lib/manual-doc-verify";
// Imports: your existing lucide import line needs ChevronRight added:
//   import { ..., ChevronDown, ChevronRight, ... } from "lucide-react";
// Everything else used here is already imported in your file
// (INDIAN_DOCUMENT_CATEGORIES, downloadKyc, API_URL, Card, StatusBadge, PromptModal, etc.)
// ─────────────────────────────────────────────────────────────────────────────

const CHECK_TONE: Record<string, string> = {
  verified: "text-emerald-600", pending: "text-amber-600", rejected: "text-red-600", missing: "text-muted-foreground",
};

type DocOption = { value: string; label: string };
type DocCategory = { key: string; category: string; documents: DocOption[] };
type Holder = "applicant" | "co_applicant";
type BulkFile = {
  id: string; file: File; assign: string; auto: boolean;   // assign = doc type for this file ("" = not uploading)
  state: "ready" | "uploading" | "done" | "error"; error?: string;
};

const CATEGORIES = INDIAN_DOCUMENT_CATEGORIES as unknown as DocCategory[];
const ALL_DOCS: (DocOption & { cat: string })[] = CATEGORIES.flatMap((c) => c.documents.map((x) => ({ ...x, cat: c.key })));
const OTHER_CAT = CATEGORIES.find((c) => /other|custom/i.test(c.category + c.key)) ?? CATEGORIES[CATEGORIES.length - 1];
const catOfType = (docType: string) => ALL_DOCS.find((x) => x.value === docType)?.cat ?? OTHER_CAT.key;

// ── Auto-classification (filename based) ──
// `test` runs on the file name; `match` is used to find the real doc type inside
// INDIAN_DOCUMENT_CATEGORIES (by value + label), so it works with whatever values you defined.
const CLASSIFY_RULES: { test: RegExp; match: RegExp }[] = [
  { test: /(^|[^a-z])pan([^a-z]|$)/i, match: /(^|[^a-z])pan([^a-z]|$)/i },
  { test: /aadh?aa?r|uidai/i, match: /aadh?aa?r/i },
  { test: /voter|(^|[^a-z])epic([^a-z]|$)/i, match: /voter/i },
  { test: /passport/i, match: /passport/i },
  { test: /driving|licen[sc]e|(^|[^a-z])dl([^a-z]|$)/i, match: /driving|licen/i },
  { test: /salary|pay[-_ ]?slip/i, match: /salary|pay ?slip/i },
  { test: /form[-_ ]?16/i, match: /form ?16/i },
  { test: /(^|[^a-z])itr([^a-z]|$)|income[-_ ]?tax/i, match: /itr|income tax/i },
  { test: /bank|statement|passbook/i, match: /bank|statement|passbook/i },
  { test: /(^|[^a-z])gst/i, match: /gst/i },
  { test: /electric|light[-_ ]?bill|utility/i, match: /electric|utility/i },
  { test: /rent|lease/i, match: /rent|lease/i },
  { test: /sale[-_ ]?deed|property|agreement[-_ ]?to[-_ ]?sale|index[-_ ]?ii|khata|encumbrance|title/i, match: /property|sale deed|title|agreement/i },
];

function classifyFile(name: string): { docType: string; auto: boolean } {
  for (const r of CLASSIFY_RULES) {
    if (!r.test.test(name)) continue;
    const hit = ALL_DOCS.find((x) => r.match.test(`${x.value} ${x.label}`));
    if (hit) return { docType: hit.value, auto: true };
  }
  return { docType: OTHER_CAT.documents[0]?.value ?? "other", auto: false };
}


// ── File-name convention for bulk upload: DocumentName_YourName (e.g. Aadhar_Rahul.pdf) ──
// display = what we show the user; accept = prefixes (letters/digits only, lower-case) we recognise.
const NAMING: { match: RegExp; display: string; accept: string[] }[] = [
  { match: /aadh?aa?r/i, display: "Aadhar", accept: ["aadhar", "aadhaar", "aadharcard", "aadhaarcard"] },
  { match: /(^|[^a-z])pan([^a-z]|$)/i, display: "PAN", accept: ["pan", "pancard"] },
  { match: /voter/i, display: "VoterID", accept: ["voterid", "voter", "votercard"] },
  { match: /passport/i, display: "Passport", accept: ["passport"] },
  { match: /driving|licen/i, display: "DrivingLicense", accept: ["drivinglicense", "drivinglicence", "license", "licence", "dl"] },
  { match: /salary|pay ?slip/i, display: "SalarySlip", accept: ["salaryslip", "salary", "payslip"] },
  { match: /form ?16/i, display: "Form16", accept: ["form16"] },
  { match: /itr|income tax/i, display: "ITR", accept: ["itr", "incometaxreturn"] },
  { match: /bank|statement|passbook/i, display: "BankStatement", accept: ["bankstatement", "statement", "passbook"] },
  { match: /gst/i, display: "GST", accept: ["gst", "gstcertificate"] },
  { match: /electric|utility/i, display: "ElectricityBill", accept: ["electricitybill", "electricity", "utilitybill"] },
  { match: /rent|lease/i, display: "RentAgreement", accept: ["rentagreement", "rent", "leaseagreement"] },
  { match: /sale deed/i, display: "SaleDeed", accept: ["saledeed"] },
  { match: /property|title/i, display: "Property", accept: ["property", "propertypaper", "titledeed"] },
];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function namingFor(doc: DocOption): { display: string; accept: string[] } {
  const hay = `${doc.value} ${doc.label}`;
  const hit = NAMING.find((n) => n.match.test(hay));
  // always also accept the document's own label / value as a prefix, so any custom document works
  const own = [norm(doc.label), norm(doc.value)].filter(Boolean);
  if (hit) return { display: hit.display, accept: [...hit.accept, ...own] };
  const display = doc.label.replace(/[^A-Za-z0-9]+/g, " ").trim().split(" ").slice(0, 3).join("");
  return { display: display || doc.value, accept: [norm(display), ...own] };
}

function DocTypeSelect({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <select className={className ?? inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
      {CATEGORIES.map((cat) => (
        <optgroup key={cat.key} label={cat.category}>
          {cat.documents.map((doc) => <option key={doc.value} value={doc.value}>{doc.label}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

function DocumentsTab({ d, onChange, canDeleteKyc, onManualChange }: { d: Loan360; onChange: () => void; canDeleteKyc: boolean; onManualChange?: () => void }) {
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [catChoice, setCatChoice] = useState<Record<string, string>>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [docErr, setDocErr] = useState<{ id: number; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});   // doc type → ticked in step 1
  const [bfiles, setBfiles] = useState<BulkFile[]>([]);
  const [bulkErr, setBulkErr] = useState("");
  const [uploadingAll, setUploadingAll] = useState(false);

  const singleRef = useRef<HTMLInputElement>(null);
  const pendingType = useRef<string>("");

  const stage = d.loan.stage;
  const locked = stage === "disbursed";
  const canDelete = !["sanctioned", "disbursed"].includes(stage) && canDeleteKyc;

  // ── Manual verification (no API for now) – kept in localStorage per loan ──
  const storeKey = `loan-doc-verify-${d.loan.id}`;
  const readManual = (): Record<number, string> => {
    try { return JSON.parse(localStorage.getItem(storeKey) ?? "{}"); } catch { return {}; }
  };
  const [manual, setManual] = useState<Record<number, string>>(readManual);
  useEffect(() => { setManual(readManual()); }, [storeKey]);

  const statusOf = (doc: { id: number; status: string }) => manual[doc.id] ?? doc.status;

  // Manual verify only: no API call. Saved in localStorage per loan.
  function verify(id: number) {
    setManual((p) => {
      const n = { ...p, [id]: "verified" };
      try { localStorage.setItem(storeKey, JSON.stringify(n)); } catch { /* ignore */ }
      return n;
    });
    onManualChange?.(); // let the panel refresh its "Docs verified" tile
  }

  // ── Group uploaded docs by category + compute category status ──
  const docsByCat = useMemo(() => {
    const m: Record<string, Loan360["documents"]> = {};
    CATEGORIES.forEach((c) => { m[c.key] = []; });
    d.documents.forEach((doc) => { (m[catOfType(doc.doc_type)] ??= []).push(doc); });
    return m;
  }, [d.documents]);

  function catStatus(key: string): "verified" | "pending" | "rejected" | "missing" {
    const docs = docsByCat[key] ?? [];
    if (docs.length === 0) return "missing";
    const sts = docs.map(statusOf);
    if (sts.includes("verified")) return "verified";   // any one verified → category verified
    if (sts.includes("pending")) return "pending";     // uploaded, not yet verified
    return "rejected";
  }

  // Share verified categories with the Move Stage popup / Overview readiness notice
  useEffect(() => {
    saveVerifiedCats(d.loan.id, CATEGORIES.filter((c) => catStatus(c.key) === "verified").map((c) => c.category));
  }, [manual, d.documents, d.loan.id]);

  // ── Single upload (click a document option inside a category) ──
  async function uploadOne(file: File, docType: string, holder?: Holder) {
    const fd = new FormData();
    fd.append("loan_id", String(d.loan.id));
    fd.append("doc_type", docType);
    if (holder) fd.append("applicant_type", holder); // needs backend support; ignored otherwise
    fd.append("file", file);
    await api("/kyc/upload", { method: "POST", form: fd });
  }

  async function onSinglePicked(file: File) {
    setBusy(true); setErr("");
    try { await uploadOne(file, pendingType.current); onChange(); }
    catch (e: any) { setErr(e.message); }
    finally { setBusy(false); if (singleRef.current) singleRef.current.value = ""; }
  }

  function pickFor(docType: string) {
    pendingType.current = docType;
    singleRef.current?.click();
  }

  // ── Bulk upload popup: tick documents → select files → auto-detect from file name ──
  const slotList = CATEGORIES.flatMap((c) =>
    c.documents.filter((doc) => checked[doc.value]).map((doc) => ({ value: doc.value, label: doc.label, catLabel: c.category })),
  );
  // a file's assignment is only valid while its document is still ticked in step 1
  const assignOf = (f: BulkFile) => (slotList.some((s) => s.value === f.assign) ? f.assign : "");
  const usedElsewhere = (value: string, fileId: string) => bfiles.some((x) => x.id !== fileId && assignOf(x) === value);
  const uploadCount = bfiles.filter((f) => assignOf(f) && (f.state === "ready" || f.state === "error")).length;

  function openBulk() { setBulkErr(""); setBulkOpen(true); }
  function resetBulk() { setBulkOpen(false); setChecked({}); setBfiles([]); setBulkErr(""); }
  function closeBulk() { if (!uploadingAll) resetBulk(); }

  // Detect by file name: "Aadhar_Rahul.pdf" → Aadhaar. Longest matching prefix among the ticked documents wins.
  function detectDoc(fileName: string, taken: Set<string>): string {
    const base = fileName.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    let best = ""; let bestLen = 0;
    for (const s of slotList) {
      if (taken.has(s.value)) continue;
      const doc = ALL_DOCS.find((x) => x.value === s.value);
      if (!doc) continue;
      for (const p of namingFor(doc).accept) {
        if (p && base.startsWith(p) && p.length > bestLen) { best = s.value; bestLen = p.length; }
      }
    }
    return best;
  }

  // Re-run detection for files that are not matched yet (e.g. after ticking more documents in step 1)
  useEffect(() => {
    setBfiles((prev) => {
      const taken = new Set(prev.map(assignOf).filter(Boolean));
      let changed = false;
      const next = prev.map((f) => {
        if (assignOf(f) || f.state === "uploading" || f.state === "done") return f;
        const hit = detectDoc(f.file.name, taken);
        if (!hit) return f;
        taken.add(hit); changed = true;
        return { ...f, assign: hit, auto: true };
      });
      return changed ? next : prev;
    });
  }, [checked]);

  function addBulkFiles(files: FileList | File[]) {
    setBfiles((prev) => {
      const taken = new Set(prev.map(assignOf).filter(Boolean));
      const items: BulkFile[] = Array.from(files).map((file) => {
        const hit = detectDoc(file.name, taken);
        if (hit) taken.add(hit);
        return { id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`, file, assign: hit, auto: !!hit, state: "ready" as const };
      });
      return [...prev, ...items];
    });
  }

  async function uploadBulk() {
    setUploadingAll(true); setBulkErr("");
    const queue = bfiles.filter((f) => assignOf(f) && (f.state === "ready" || f.state === "error"));
    let failed = 0;
    for (const f of queue) {
      setBfiles((p) => p.map((x) => (x.id === f.id ? { ...x, state: "uploading", error: undefined } : x)));
      try {
        await uploadOne(f.file, assignOf(f));
        setBfiles((p) => p.map((x) => (x.id === f.id ? { ...x, state: "done" } : x)));
      } catch (e: any) {
        failed++;
        setBfiles((p) => p.map((x) => (x.id === f.id ? { ...x, state: "error", error: e.message } : x)));
      }
    }
    setUploadingAll(false);
    onChange();
    if (failed === 0) resetBulk();                                   // all good → close the popup
    else {
      setBfiles((p) => p.filter((x) => x.state !== "done"));          // keep only the failed ones for retry
      setBulkErr(`${failed} file${failed === 1 ? "" : "s"} could not be uploaded. Fix and retry, or remove them.`);
    }
  }

  async function del(id: number) {
    if (!confirm("Delete this document?")) return;
    setDeletingId(id); setDocErr(null);
    try {
      await api(`/kyc/${id}`, { method: "DELETE" });
    } catch (e: any) {
      console.error("Delete document failed:", e);
      setDocErr({ id, msg: e?.message || "Delete failed" });
    } finally {
      setDeletingId(null);
      onChange(); // always reload so the UI reflects what the server really did
    }
  }

  async function peekKyc(docId: number) {
    const previewTab = window.open("about:blank", "_blank");

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please sign in again");
      }

      const response = await fetch(
        `${API_URL}/api/v1/fintech/kyc/${docId}/download?inline=true`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to preview document (${response.status})`
        );
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      if (!previewTab || previewTab.closed) {
        URL.revokeObjectURL(blobUrl);
        throw new Error("Preview popup was blocked");
      }

      previewTab.location.replace(blobUrl);

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 300000);

    } catch (error) {
      previewTab?.close();

      setErr(
        error instanceof Error
          ? error.message
          : "Failed to preview document"
      );
    }
  }



  return (
    <>
      {/* ───────── Bulk upload (opens a popup) ───────── */}
      {!locked && (
        <Card className="p-3 space-y-2">
          <div>
            <h4 className="font-semibold text-sm">Bulk Document Upload</h4>
            <p className="text-[11px] text-muted-foreground">
              Tick the documents you have, name your files like <b>Aadhar_YourName</b>, and select them all at once.
              We detect which file is which from the file name.
            </p>
          </div>
          <div
            onClick={openBulk}
            className="cursor-pointer rounded-lg border-2 border-dashed border-muted-foreground/30 hover:bg-muted/40 p-5 text-center text-sm transition-colors"
          >
            <Upload className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
            <p className="font-medium">Click to start bulk upload</p>
            <p className="text-[11px] text-muted-foreground">PDF, JPG, PNG, DOC(X) · max 10 MB each · add more any time</p>
          </div>
        </Card>
      )}

      <Modal
        open={bulkOpen} onClose={closeBulk} width="max-w-2xl" title="Bulk document upload"
        footer={<>
          <button className={btnGhost} disabled={uploadingAll} onClick={closeBulk}>Cancel</button>
          <button className={btnPrimary} disabled={uploadingAll || uploadCount === 0} onClick={uploadBulk}>
            <Upload className="h-4 w-4" />{uploadingAll ? "Uploading…" : `Upload ${uploadCount} file${uploadCount === 1 ? "" : "s"}`}
          </button>
        </>}
      >
        {bulkErr && <ErrorBox message={bulkErr} />}

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">1. Tick one document from each category</p>
            <p className="text-xs text-muted-foreground">
              Only one document per category can be selected. Name each file <b>DocumentName_YourName</b> (for example <b>Aadhar_Rahul.pdf</b>) so we can detect it automatically.
            </p>
          </div>
          {CATEGORIES.map((cat) => {
            const has = (docsByCat[cat.key] ?? []).length > 0;
            return (
              <div key={cat.key} className="rounded-lg border p-2.5">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{cat.category}</p>
                  {has && <span className="text-xs text-emerald-600">Already uploaded</span>}
                </div>
                {!has && (
                  <div className="space-y-1">
                    {cat.documents.map((doc) => {
                      const isOn = !!checked[doc.value];
                      return (
                        <label key={doc.value} className="flex items-center justify-between gap-2 text-sm cursor-pointer">
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox" checked={isOn} disabled={uploadingAll}
                              onChange={(e) => {
                                // only ONE document per category: ticking one clears the others in this category
                                const on = e.target.checked;
                                setChecked((p) => {
                                  const next = { ...p };
                                  cat.documents.forEach((x) => { next[x.value] = false; });
                                  if (on) next[doc.value] = true;
                                  return next;
                                });
                              }}
                            />
                            {doc.label}
                          </span>
                          {isOn && <span className="text-[11px] text-muted-foreground font-mono">{namingFor(doc).display}_YourName</span>}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-sm font-medium">2. Select the files from your computer</p>
          <label className={btnGhost + " cursor-pointer " + (uploadingAll ? "opacity-50 pointer-events-none" : "")}>
            <Upload className="h-4 w-4" />{bfiles.length ? "Add more files" : "Select files"}
            <input
              type="file" multiple className="sr-only" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={(e) => { if (e.target.files?.length) addBulkFiles(e.target.files); e.target.value = ""; }}
            />
          </label>
          {slotList.length === 0 && <p className="text-xs text-muted-foreground">Tip: tick the documents above first so files can be matched.</p>}
        </div>

        {bfiles.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium">3. Check the detected documents</p>
            {bfiles.map((f) => {
              const val = assignOf(f);
              const sel = slotList.find((s) => s.value === val);
              return (
                <div key={f.id} className="rounded-lg border p-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium truncate">{f.file.name}</p>
                    <span className={cn("text-[11px] shrink-0",
                      f.state === "error" ? "text-red-600" : f.state === "uploading" ? "text-amber-600" : val ? "text-emerald-600" : "text-amber-600")}>
                      {f.state === "uploading" ? "Uploading…" : f.state === "error" ? "Failed"
                        : val ? (f.auto ? `✓ Detected: ${sel?.label}` : `✓ ${sel?.label}`) : "Not detected"}
                    </span>
                  </div>
                  {!val && f.state !== "uploading" && (
                    <p className="text-[11px] text-muted-foreground">
                      Rename it like <span className="font-mono">DocumentName_YourName</span>, or pick the document below.
                    </p>
                  )}
                  <div className="flex gap-1.5">
                    <select
                      className={inputCls + " !h-8 text-xs"} value={val} disabled={f.state === "uploading" || uploadingAll}
                      onChange={(e) => setBfiles((p) => p.map((x) => (x.id === f.id ? { ...x, assign: e.target.value, auto: false } : x)))}
                    >
                      <option value="">— Not uploading this file —</option>
                      {slotList.map((s) => (
                        <option key={s.value} value={s.value} disabled={usedElsewhere(s.value, f.id)}>
                          {s.catLabel} → {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      className={btnGhost + " !h-8 !px-2"} disabled={f.state === "uploading" || uploadingAll}
                      onClick={() => setBfiles((p) => p.filter((x) => x.id !== f.id))}
                    ><X className="h-3.5 w-3.5" /></button>
                  </div>
                  {f.error && <p className="text-[11px] text-red-600">{f.error}</p>}
                </div>
              );
            })}
            {uploadCount === 0 && <p className="text-xs text-amber-600">No file is matched to a document yet.</p>}
          </div>
        )}
      </Modal>

      {err && <ErrorBox message={err} />}

      {/* hidden input used by the per-document upload buttons */}
      <input ref={singleRef} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={(e) => e.target.files?.[0] && onSinglePicked(e.target.files[0])} />

      {/* ───────── Required documents (by category) ───────── */}
      <Card className="p-3">
        <h4 className="font-semibold text-sm mb-1">Required documents</h4>
        <p className="text-[11px] text-muted-foreground mb-2">
          Click a category to upload a specific document. One verified document marks the whole category verified.
        </p>
        <div className="divide-y">
          {CATEGORIES.map((cat) => {
            const st = catStatus(cat.key);
            const open = openCat === cat.key;
            const docs = docsByCat[cat.key] ?? [];
            return (
              <div key={cat.key}>
                <button
                  type="button"
                  onClick={() => setOpenCat(open ? null : cat.key)}
                  className="w-full flex items-center justify-between py-2 text-sm text-left hover:bg-muted/40 rounded px-1"
                >
                  <span className="flex items-center gap-1.5">
                    {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    {cat.category}
                    {docs.length > 0 && <span className="text-[11px] text-muted-foreground">({docs.length})</span>}
                  </span>
                  <span className={cn("text-xs font-medium", CHECK_TONE[st])}>{label(st)}</span>
                </button>

                {open && (
                  <div className="pb-3 pl-5 space-y-3">
                    {/* Dropdown only while the category has no document. Delete the doc → dropdown returns. */}
                    {!locked && docs.length === 0 && (
                      <div className="flex gap-2 items-center">
                        <select
                          className={inputCls + " !h-8 text-xs"}
                          value={catChoice[cat.key] ?? ""}
                          onChange={(e) => setCatChoice((p) => ({ ...p, [cat.key]: e.target.value }))}
                        >
                          <option value="">Select document…</option>
                          {cat.documents.map((doc) => <option key={doc.value} value={doc.value}>{doc.label}</option>)}
                        </select>
                        <button
                          className={btnPrimary + " !h-8 !px-3 text-xs"}
                          disabled={busy || !catChoice[cat.key]}
                          onClick={() => pickFor(catChoice[cat.key])}
                        >
                          <Upload className="h-3.5 w-3.5" />{busy ? "…" : "Upload"}
                        </button>
                      </div>
                    )}

                    {docs.length === 0 && <p className="text-xs text-muted-foreground">Nothing uploaded in this category yet.</p>}

                    {docs.map((doc) => {
                      const st2 = statusOf(doc);
                      return (
                        <div key={doc.id} className="rounded-lg border p-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{doc.doc_label || label(doc.doc_type)}</p>
                              <p className="text-xs text-muted-foreground truncate">{doc.file_name}</p>
                            </div>
                            <StatusBadge status={st2} />
                          </div>
                          {doc.rejection_reason && st2 === "rejected" && <p className="text-xs text-red-600 mt-1">Reason: {doc.rejection_reason}</p>}
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            <button className={btnGhost + " !h-7 !px-2 text-xs"} onClick={() => peekKyc(doc.id)}>
                              <Eye className="h-3.5 w-3.5" />Peek
                            </button>
                            <button className={btnGhost + " !h-7 !px-2 text-xs"} onClick={() => downloadKyc(doc.id, doc.file_name ?? "document").catch((e) => setErr(e.message))}>
                              <Download className="h-3.5 w-3.5" />Download
                            </button>
                            {st2 === "pending" && (<>
                              <button className={btnGhost + " !h-7 !px-2 text-xs text-emerald-600"} onClick={() => verify(doc.id)}>
                                <Check className="h-3.5 w-3.5" />Verify
                              </button>
                              <button className={btnGhost + " !h-7 !px-2 text-xs text-red-600"} onClick={() => setRejectId(doc.id)}>
                                <Ban className="h-3.5 w-3.5" />Reject
                              </button>
                            </>)}
                            {canDelete && (
                              <button
                                className={btnGhost + " !h-7 !px-2 text-xs ml-auto"}
                                disabled={deletingId === doc.id}
                                title="Delete document"
                                onClick={(e) => { e.stopPropagation(); del(doc.id); }}
                              >
                                {deletingId === doc.id ? "…" : <Trash2 className="h-3.5 w-3.5" />}
                              </button>
                            )}
                          </div>
                          {docErr?.id === doc.id && <p className="text-xs text-red-600 mt-1.5">Could not delete: {docErr.msg}</p>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <PromptModal
        open={rejectId !== null} title="Reject document" label="Reason for rejection" submitLabel="Reject"
        onClose={() => setRejectId(null)}
        onSubmit={async (reason) => {
          await api(`/kyc/${rejectId}/verify`, { method: "PATCH", body: { status: "rejected", rejection_reason: reason } });
          setRejectId(null); onChange();
        }}
      />
    </>
  );
}

// ── Timeline ──
function TimelineTab({ d }: { d: Loan360 }) {
  if (d.timeline.length === 0) return <Empty text="No history yet" />;
  return (
    <ol className="relative border-l ml-2 space-y-4">
      {[...d.timeline].reverse().map((t, i) => (
        <li key={i} className="ml-4">
          <span className="absolute -left-1.5 h-3 w-3 rounded-full bg-primary border-2 border-card" />
          <p className="text-sm font-medium">
            {t.from ? `${label(t.from)} → ` : ""}{label(t.to)}
          </p>
          {t.remarks && <p className="text-xs text-muted-foreground">{t.remarks}</p>}
          <p className="text-[11px] text-muted-foreground">{fmtDateTime(t.at)}{t.by ? ` · user #${t.by}` : ""}</p>
        </li>
      ))}
    </ol>
  );
}

// ── Commission ──
function CommissionTab({ d }: { d: Loan360 }) {
  const { format } = useCurrency();
  const c = d.commission;
  if (!c) return <Empty text="Commission is created automatically once the loan is disbursed" />;
  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-sm">Commission</h4><StatusBadge status={c.status} />
      </div>
      <dl className="divide-y">
        <InfoRow k="Disbursed" v={format(c.disbursed_amount)} />
        <InfoRow k="Payout %" v={`${c.payout_percentage}%`} />
        <InfoRow k="Expected" v={format(c.expected_amount)} />
        <InfoRow k="TDS" v={format(c.tds_deducted)} />
        <InfoRow k="Net expected" v={format(c.net_expected)} />
        <InfoRow k="Received" v={format(c.received_amount)} />
        <InfoRow k="Received on" v={fmtDate(c.received_date)} />
      </dl>
      <p className="text-xs text-muted-foreground mt-2">Record payments or raise disputes from the Commissions tab.</p>
    </Card>
  );
}

// ── Credit ──
function CreditTab({ d, onChange, canManageCredit }: { d: Loan360; onChange: () => void; canManageCredit: boolean }) {
  const [bureau, setBureau] = useState("CIBIL");
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(path: string, body: unknown) {
    setBusy(true); setErr("");
    try { await api(path, { method: "POST", body }); onChange(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  function request() {
    if (!consent) return setErr("Applicant consent is required to pull a credit report");
    run("/credit-checks", { loan_id: d.loan.id, bureau_name: bureau, consent_given: true });
  }
  function refresh(id: number) {
    if (!consent) return setErr("Tick the consent box first");
    run(`/credit-checks/${id}/refresh`, { consent_given: true });
  }

  return (
    <>
      <Card className="p-3 space-y-2">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Applicant has given consent to pull their credit report</span>
        </label>
        <div className="flex gap-2">
          <select className={inputCls} value={bureau} onChange={(e) => setBureau(e.target.value)}>
            {["CIBIL", "Experian", "Equifax", "CRIF"].map((b) => <option key={b}>{b}</option>)}
          </select>
          <button
            className={btnPrimary}
            onClick={request}
            disabled={busy || !canManageCredit}
            title={!canManageCredit ? "Not authorized" : ""}
          >
            {busy ? "…" : "Pull report"}
          </button>
        </div>
      </Card>
      {err && <ErrorBox message={err} />}
      {d.credit_checks.length === 0 && <Empty text="No credit checks yet" />}
      {d.credit_checks.map((c) => (
        <Card key={c.id} className="p-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium">{c.bureau_name}</p>
            <p className="text-xs text-muted-foreground">{fmtDateTime(c.fetched_at)}</p>
            <button className="text-xs text-primary hover:underline mt-1" disabled={busy || !canManageCredit} onClick={() => refresh(c.id)}>Refresh</button>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">{c.cibil_score ?? "—"}</p>
            <p className="text-xs text-muted-foreground">{c.score_band ?? "Awaiting result"}</p>
          </div>
        </Card>
      ))}
    </>
  );
}

// ═══════════════════════════ CREATE / EDIT ═══════════════════════════
const EMPTY_FORM = {
  applicant_name: "", applicant_phone: "", applicant_email: "", applicant_pan: "", applicant_aadhaar: "", applicant_dob: "",
  loan_type: LOAN_TYPES[0], loan_amount: "", tenure_months: "", interest_rate: "", lender_id: "",
  employment_type: "salaried", monthly_income: "", purpose: "",
};

function LoanFormModal({
  open, loan, lenders, onClose, onSaved,
}: { open: boolean; loan: Loan | null; lenders: Lender[]; onClose: () => void; onSaved: (l: Loan, wasEdit: boolean) => void }) {
  const [f, setF] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isEdit = !!loan;
  const selectedLender = lenders.find((l) => String(l.id) === f.lender_id);
  const lenderProducts = selectedLender?.supported_products ?? [];
  const loanTypeOptions = lenderProducts.length ? lenderProducts : LOAN_TYPES;

  // when the lender changes, keep the loan type only if that lender offers it
  const onLenderChange = (e: any) => {
    const id = e.target.value;
    const l = lenders.find((x) => String(x.id) === id);
    const allowed = l?.supported_products?.length ? l.supported_products : LOAN_TYPES;
    setF((p) => ({ ...p, lender_id: id, loan_type: allowed.includes(p.loan_type) ? p.loan_type : allowed[0] }));
  };

  useEffect(() => {
    if (!open) return;
    if (loan) {
      const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
      setF({
        applicant_name: s(loan.applicant_name), applicant_phone: s(loan.applicant_phone), applicant_email: s(loan.applicant_email),
        applicant_pan: s(loan.applicant_pan), applicant_aadhaar: s(loan.applicant_aadhaar), applicant_dob: s(loan.applicant_dob).slice(0, 10),
        loan_type: loan.loan_type || LOAN_TYPES[0], loan_amount: s(loan.loan_amount), tenure_months: s(loan.tenure_months),
        interest_rate: s(loan.interest_rate), lender_id: s(loan.lender_id), employment_type: loan.employment_type || "salaried",
        monthly_income: s(loan.monthly_income), purpose: s(loan.purpose),
      });
    } else setF(EMPTY_FORM);
    setErr("");
  }, [open, loan?.id]);

  const set = (k: keyof typeof EMPTY_FORM) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
  const n = (v: string) => (v === "" ? undefined : Number(v));

  function validate(): string {
    if (f.applicant_name.trim().length < 2) return "Applicant name must be at least 2 characters";
    if (!/^\+?\d{10,15}$/.test(f.applicant_phone.replace(/[\s\-()]/g, ""))) return "Enter a valid phone number (10–15 digits)";
    const pan = f.applicant_pan.trim().toUpperCase();
    if (pan && !PAN_RE.test(pan)) return "PAN format should be ABCDE1234F";
    const aad = f.applicant_aadhaar.trim().toUpperCase();
    if (aad && !/^X{8}\d{4}$/.test(aad) && aad.replace(/\D/g, "").length !== 12) return "Aadhaar must be 12 digits";
    if (!(Number(f.loan_amount) > 0)) return "Loan amount is required";
    const t = Number(f.tenure_months);
    if (!(t >= 1 && t <= 360)) return "Tenure must be between 1 and 360 months";
    const r = f.interest_rate === "" ? NaN : Number(f.interest_rate);
    if (!(r >= 0 && r <= 50)) return "Interest rate must be between 0 and 50%";
    if (lenderProducts.length && !lenderProducts.includes(f.loan_type))
      return `${selectedLender!.name} does not offer ${f.loan_type}. Choose another loan type or lender.`;
    return "";
  }

  async function submit() {
    const v = validate();
    if (v) return setErr(v);
    setBusy(true); setErr("");
    try {
      const body = {
        applicant_name: f.applicant_name.trim(), applicant_phone: f.applicant_phone.trim(),
        applicant_email: f.applicant_email.trim() || undefined,
        applicant_pan: f.applicant_pan.trim().toUpperCase() || undefined,
        applicant_aadhaar: f.applicant_aadhaar.trim() || undefined,
        applicant_dob: f.applicant_dob ? new Date(f.applicant_dob).toISOString() : undefined,
        loan_type: f.loan_type, loan_amount: Number(f.loan_amount), tenure_months: Number(f.tenure_months),
        interest_rate: Number(f.interest_rate), lender_id: n(f.lender_id), employment_type: f.employment_type || undefined,
        monthly_income: n(f.monthly_income), purpose: f.purpose.trim() || undefined,
      };
      const saved = isEdit
        ? await api<Loan>(`/loans/${loan!.id}`, { method: "PUT", body })
        : await api<Loan>("/loans", { method: "POST", body });
      onSaved(saved, isEdit);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} width="max-w-2xl"
      title={isEdit ? `Edit ${loan!.application_number}` : "New loan application"}
      footer={<>
        <button className={btnGhost} onClick={onClose}>Cancel</button>
        <button className={btnPrimary} onClick={submit} disabled={busy}>{busy ? "Saving…" : isEdit ? "Save changes" : "Create"}</button>
      </>}>
      {err && <ErrorBox message={err} />}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Applicant name *" className="col-span-2"><input className={inputCls} value={f.applicant_name} onChange={set("applicant_name")} /></Field>
        <Field label="Phone *"><input className={inputCls} value={f.applicant_phone} onChange={set("applicant_phone")} /></Field>
        <Field label="Email"><input type="email" className={inputCls} value={f.applicant_email} onChange={set("applicant_email")} placeholder="name@example.com" /></Field>
        <Field label="PAN Number"><input className={inputCls} value={f.applicant_pan} onChange={(e) => setF((p) => ({ ...p, applicant_pan: e.target.value.toUpperCase() }))} placeholder="ABCDE1234F" /></Field>
        <Field label="Aadhaar (last 4 digits)"><input className={inputCls} value={f.applicant_aadhaar} onChange={set("applicant_aadhaar")} /></Field>
        <Field label="Date of birth"><input type="date" className={inputCls} value={f.applicant_dob} onChange={set("applicant_dob")} /></Field>
        <Field label="Employment"><select className={inputCls} value={f.employment_type} onChange={set("employment_type")}>{EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select></Field>
        <Field label="Loan type *">
          <select className={inputCls} value={f.loan_type} onChange={set("loan_type")}>
            {loanTypeOptions.map((t) => <option key={t}>{t}</option>)}
            {!loanTypeOptions.includes(f.loan_type) && <option key={f.loan_type}>{f.loan_type}</option>}
          </select>
        </Field>
        <Field label="Lender">
          <select className={inputCls} value={f.lender_id} onChange={onLenderChange}>
            <option value="">— Select —</option>
            {lenders.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </Field>
        <Field label="Loan amount *"><input type="number" className={inputCls} value={f.loan_amount} onChange={set("loan_amount")} /></Field>
        <Field label="Tenure (months) *"><input type="number" className={inputCls} value={f.tenure_months} onChange={set("tenure_months")} /></Field>
        <Field label="Interest rate (% p.a.) *"><input type="number" step="0.01" className={inputCls} value={f.interest_rate} onChange={set("interest_rate")} /></Field>
        <Field label="Monthly income"><input type="number" className={inputCls} value={f.monthly_income} onChange={set("monthly_income")} /></Field>
        <Field label="Purpose" className="col-span-2"><input className={inputCls} value={f.purpose} onChange={set("purpose")} /></Field>
      </div>
      <p className="text-xs text-muted-foreground">EMI is calculated automatically. The required-document list depends on employment and loan type.</p>
    </Modal>
  );
}

function FromLeadModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (l: Loan) => void }) {
  const [leadId, setLeadId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (open) { setLeadId(""); setErr(""); } }, [open]);
  async function go() {
    if (!Number(leadId)) return setErr("Enter a lead ID");
    setBusy(true); setErr("");
    try { onCreated(await api<Loan>(`/loans/from-lead/${Number(leadId)}`, { method: "POST" })); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Modal open={open} onClose={onClose} title="Create application from a won lead"
      footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={go} disabled={busy}>{busy ? "Creating…" : "Create"}</button></>}>
      {err && <ErrorBox message={err} />}
      <Field label="Lead ID"><input type="number" className={inputCls} value={leadId} onChange={(e) => setLeadId(e.target.value)} autoFocus /></Field>
      <p className="text-xs text-muted-foreground">Name, phone, email and value are copied from the lead. Only leads in "won" status are accepted, and one application per lead.</p>
    </Modal>
  );
}