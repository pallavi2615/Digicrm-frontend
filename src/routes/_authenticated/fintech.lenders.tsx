// // src/routes/_authenticated/fintech.lenders.tsx — Lender master
// import { useEffect, useState } from "react";
// import { defineRoute } from "@/lib/router-compat";
// import { Plus, Search, Pencil, Trash2, Landmark, Phone, Mail, Clock, Percent, BarChart3, Power, X } from "lucide-react";
// import { api, useApi, Lender, LenderDeals, LOAN_TYPES, STAGES, inr, inrCompact, fmtDate, label } from "@/lib/fintech-api";
// import {
//   PageHeader, Card, Modal, Field, Pill, Loading, Empty, ErrorBox, StatCard, StageBadge,
//   inputCls, btnPrimary, btnGhost, th, td,
// } from "@/components/fintech/ui";

// export const Route = defineRoute("/_authenticated/fintech/lenders")({
//   head: () => ({ meta: [{ title: "Lenders — Fintech DSA" }] }),
//   component: LendersPage,
// });

// const BANK_TYPES = ["Bank", "NBFC", "HFC", "Co-op"];
// const CYCLES = ["weekly", "fortnightly", "monthly", "quarterly"];

// function LendersPage() {
//   const [search, setSearch] = useState("");
//   const [q, setQ] = useState("");
//   const [bankType, setBankType] = useState("");
//   const [product, setProduct] = useState("");
//   const [showInactive, setShowInactive] = useState(false);
//   const [edit, setEdit] = useState<Partial<Lender> | null>(null);
//   const [deals, setDeals] = useState<Lender | null>(null);
//   const [err, setErr] = useState("");
//   useEffect(() => { const t = setTimeout(() => setQ(search), 300); return () => clearTimeout(t); }, [search]);

//   const { data, loading, error, reload } = useApi<Lender[]>("/lenders", {
//     search: q, bank_type: bankType, product, is_active: !showInactive, limit: 500,
//   });

//   async function toggle(l: Lender) {
//     if (l.is_active && !confirm(`Disable ${l.name}? Existing applications keep their link.`)) return;
//     try { await api(`/lenders/${l.id}/toggle-active`, { method: "PATCH" }); reload(); } catch (e: any) { setErr(e.message); }
//   }
//   async function hardDelete(l: Lender) {
//     if (!confirm(`Permanently delete ${l.name}? This cannot be undone.`)) return;
//     try { await api(`/lenders/${l.id}`, { method: "DELETE", query: { hard: true } }); reload(); } catch (e: any) { setErr(e.message); }
//   }

//   const avgPayout = data?.length ? data.reduce((a, l) => a + (l.payout_percentage ?? 0), 0) / data.length : 0;

//   return (
//     <div className="p-6 space-y-5">
//       <PageHeader
//         title="Lenders" subtitle="Banks and NBFCs you're empanelled with"
//         actions={<button className={btnPrimary} onClick={() => setEdit({ bank_type: "Bank", payout_cycle: "monthly", payout_percentage: 1, is_active: true })}><Plus className="h-4 w-4" />Add Lender</button>}
//       />
//       <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
//         <StatCard icon={<Landmark className="h-5 w-5" />} label={showInactive ? "Disabled lenders" : "Active lenders"} value={data?.length ?? 0} tone="blue" />
//         <StatCard icon={<Percent className="h-5 w-5" />} label="Avg payout" value={`${avgPayout.toFixed(2)}%`} tone="green" />
//       </div>

//       <Card className="p-4 flex flex-wrap gap-2 items-center">
//         <div className="relative flex-1 min-w-[220px]">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//           <input className={inputCls + " pl-9"} placeholder="Search by name or short code" value={search} onChange={(e) => setSearch(e.target.value)} />
//         </div>
//         <select className={inputCls + " !w-auto"} value={bankType} onChange={(e) => setBankType(e.target.value)}>
//           <option value="">All types</option>{BANK_TYPES.map((t) => <option key={t}>{t}</option>)}
//         </select>
//         <select className={inputCls + " !w-auto"} value={product} onChange={(e) => setProduct(e.target.value)}>
//           <option value="">All products</option>{LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}
//         </select>
//         <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />Show disabled</label>
//       </Card>

//       {(error || err) && <ErrorBox message={error || err} />}
//       {loading ? <Loading /> : !data?.length ? <Empty text="No lenders found" /> : (
//         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//           {data.map((l) => (
//             <Card key={l.id} className="p-5 flex flex-col gap-3">
//               <div className="flex items-start justify-between gap-2">
//                 <div className="flex items-center gap-3 min-w-0">
//                   <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
//                     {(l.short_code || l.name).slice(0, 2).toUpperCase()}
//                   </div>
//                   <div className="min-w-0">
//                     <h3 className="font-semibold truncate">{l.name}</h3>
//                     <p className="text-xs text-muted-foreground">{l.short_code}{l.bank_type ? ` · ${l.bank_type}` : ""}</p>
//                   </div>
//                 </div>
//                 <Pill tone={l.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}>{l.is_active ? "Active" : "Disabled"}</Pill>
//               </div>

//               <div className="grid grid-cols-3 gap-2 text-center">
//                 <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Payout</p><p className="font-bold text-sm">{l.payout_percentage ?? "—"}%</p></div>
//                 <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Sanction</p><p className="font-bold text-sm">{l.expected_sanction_days ?? "—"}d</p></div>
//                 <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Disburse</p><p className="font-bold text-sm">{l.expected_disbursement_days ?? "—"}d</p></div>
//               </div>

//               {(l.supported_products?.length ?? 0) > 0 && (
//                 <div className="flex flex-wrap gap-1">
//                   {l.supported_products!.slice(0, 4).map((p) => <Pill key={p} tone="bg-blue-500/10 text-blue-600">{p}</Pill>)}
//                   {l.supported_products!.length > 4 && <Pill tone="bg-muted text-muted-foreground">+{l.supported_products!.length - 4}</Pill>}
//                 </div>
//               )}

//               <div className="text-sm space-y-1 text-muted-foreground">
//                 {(l.interest_rate_min || l.interest_rate_max) && <p>Rate: {l.interest_rate_min ?? "?"}% – {l.interest_rate_max ?? "?"}%</p>}
//                 {(l.min_ticket_size || l.max_ticket_size) && <p>Ticket: {inrCompact(l.min_ticket_size)} – {l.max_ticket_size ? inrCompact(l.max_ticket_size) : "no cap"}</p>}
//                 {(l.payout_slab?.slabs?.length ?? 0) > 0 && <p>Payout slabs: {l.payout_slab!.slabs!.map((s) => `${s.pct}%`).join(" / ")}</p>}
//                 {l.rm_name && <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{l.rm_name}{l.rm_phone ? ` · ${l.rm_phone}` : ""}</p>}
//                 {l.rm_email && <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{l.rm_email}</p>}
//                 <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Payout cycle: {l.payout_cycle ?? "monthly"}</p>
//               </div>

//               <div className="flex gap-2 mt-auto pt-1">
//                 <button className={btnGhost + " flex-1"} onClick={() => setDeals(l)}><BarChart3 className="h-4 w-4" />Deals</button>
//                 <button className={btnGhost} title="Edit" onClick={() => setEdit(l)}><Pencil className="h-4 w-4" /></button>
//                 <button className={btnGhost} title={l.is_active ? "Disable" : "Enable"} onClick={() => toggle(l)}><Power className="h-4 w-4" /></button>
//                 {!l.is_active && <button className={btnGhost + " text-red-600"} title="Delete permanently" onClick={() => hardDelete(l)}><Trash2 className="h-4 w-4" /></button>}
//               </div>
//             </Card>
//           ))}
//         </div>
//       )}

//       <LenderModal lender={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />
//       <DealsModal lender={deals} onClose={() => setDeals(null)} />
//     </div>
//   );
// }

// // ═════════════ Add / edit ═════════════
// type SlabRow = { min: string; max: string; pct: string };

// function LenderModal({ lender, onClose, onSaved }: { lender: Partial<Lender> | null; onClose: () => void; onSaved: () => void }) {
//   const [f, setF] = useState<Record<string, any>>({});
//   const [products, setProducts] = useState<string[]>([]);
//   const [slabs, setSlabs] = useState<SlabRow[]>([]);
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState("");

//   useEffect(() => {
//     if (!lender) return;
//     setF({ ...lender });
//     setProducts(lender.supported_products ?? []);
//     setSlabs((lender.payout_slab?.slabs ?? []).map((s) => ({ min: String(s.min ?? 0), max: s.max == null ? "" : String(s.max), pct: String(s.pct ?? "") })));
//     setErr("");
//   }, [lender]);

//   if (!lender) return null;
//   const isEdit = !!lender.id;
//   const set = (k: string) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
//   const num = (k: string) => (f[k] === "" || f[k] === undefined || f[k] === null ? undefined : Number(f[k]));
//   const str = (k: string) => (typeof f[k] === "string" && f[k].trim() ? f[k].trim() : undefined);

//   function validate(): string {
//     if ((f.name ?? "").trim().length < 2) return "Lender name must be at least 2 characters";
//     const pay = num("payout_percentage");
//     if (pay === undefined || !(pay > 0 && pay <= 10)) return "Payout % must be greater than 0 and at most 10";
//     const pairs: [string, string, string][] = [
//       ["min_ticket_size", "max_ticket_size", "ticket size"], ["min_tenure_months", "max_tenure_months", "tenure"],
//       ["interest_rate_min", "interest_rate_max", "interest rate"],
//     ];
//     for (const [lo, hi, nm] of pairs) {
//       const a = num(lo), b = num(hi);
//       if (a !== undefined && b !== undefined && b < a) return `Max ${nm} must be ≥ min ${nm}`;
//     }
//     for (const s of slabs) {
//       if (!(Number(s.pct) > 0 && Number(s.pct) <= 10)) return "Each slab payout % must be between 0 and 10";
//       if (s.max !== "" && Number(s.max) <= Number(s.min || 0)) return "Slab max must be greater than slab min";
//     }
//     return "";
//   }

//   async function save() {
//     const v = validate();
//     if (v) return setErr(v);
//     setBusy(true); setErr("");
//     try {
//       const body: Record<string, unknown> = {
//         name: f.name.trim(), short_code: str("short_code"), bank_type: str("bank_type") ?? "Bank", website: str("website"),
//         supported_products: products, payout_percentage: num("payout_percentage"), payout_cycle: str("payout_cycle") ?? "monthly",
//         payout_slab: { slabs: slabs.map((s) => ({ min: Number(s.min || 0), max: s.max === "" ? null : Number(s.max), pct: Number(s.pct) })) },
//         expected_sanction_days: num("expected_sanction_days"), expected_disbursement_days: num("expected_disbursement_days"),
//         interest_rate_min: num("interest_rate_min"), interest_rate_max: num("interest_rate_max"),
//         min_ticket_size: num("min_ticket_size"), max_ticket_size: num("max_ticket_size"),
//         min_tenure_months: num("min_tenure_months"), max_tenure_months: num("max_tenure_months"),
//         processing_fee_pct: num("processing_fee_pct"),
//         rm_name: str("rm_name"), rm_phone: str("rm_phone"), rm_email: str("rm_email"),
//         escalation_contact: str("escalation_contact"), escalation_phone: str("escalation_phone"), regional_office: str("regional_office"),
//         notes: str("notes"),
//       };
//       await api(isEdit ? `/lenders/${lender!.id}` : "/lenders", { method: isEdit ? "PUT" : "POST", body });
//       onSaved();
//     } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
//   }

//   const toggleProduct = (p: string) => setProducts((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));

//   return (
//     <Modal open onClose={onClose} title={isEdit ? `Edit ${lender.name}` : "Add lender"} width="max-w-3xl"
//       footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button></>}>
//       {err && <ErrorBox message={err} />}
//       <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
//         <Field label="Name *" className="col-span-2"><input className={inputCls} value={f.name ?? ""} onChange={set("name")} /></Field>
//         <Field label="Short code"><input className={inputCls} value={f.short_code ?? ""} onChange={set("short_code")} /></Field>
//         <Field label="Type"><select className={inputCls} value={f.bank_type ?? "Bank"} onChange={set("bank_type")}>{BANK_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
//         <Field label="Payout % * (0–10)"><input type="number" step="0.01" className={inputCls} value={f.payout_percentage ?? ""} onChange={set("payout_percentage")} /></Field>
//         <Field label="Payout cycle"><select className={inputCls} value={f.payout_cycle ?? "monthly"} onChange={set("payout_cycle")}>{CYCLES.map((t) => <option key={t}>{t}</option>)}</select></Field>
//         <Field label="Sanction TAT (days)"><input type="number" className={inputCls} value={f.expected_sanction_days ?? ""} onChange={set("expected_sanction_days")} /></Field>
//         <Field label="Disbursement TAT (days)"><input type="number" className={inputCls} value={f.expected_disbursement_days ?? ""} onChange={set("expected_disbursement_days")} /></Field>
//         <Field label="Processing fee %"><input type="number" step="0.01" className={inputCls} value={f.processing_fee_pct ?? ""} onChange={set("processing_fee_pct")} /></Field>
//         <Field label="Interest min %"><input type="number" step="0.01" className={inputCls} value={f.interest_rate_min ?? ""} onChange={set("interest_rate_min")} /></Field>
//         <Field label="Interest max %"><input type="number" step="0.01" className={inputCls} value={f.interest_rate_max ?? ""} onChange={set("interest_rate_max")} /></Field>
//         <div />
//         <Field label="Min ticket (₹)"><input type="number" className={inputCls} value={f.min_ticket_size ?? ""} onChange={set("min_ticket_size")} /></Field>
//         <Field label="Max ticket (₹)"><input type="number" className={inputCls} value={f.max_ticket_size ?? ""} onChange={set("max_ticket_size")} /></Field>
//         <div />
//         <Field label="Min tenure (months)"><input type="number" className={inputCls} value={f.min_tenure_months ?? ""} onChange={set("min_tenure_months")} /></Field>
//         <Field label="Max tenure (months)"><input type="number" className={inputCls} value={f.max_tenure_months ?? ""} onChange={set("max_tenure_months")} /></Field>
//       </div>

//       <div>
//         <p className="text-xs font-medium text-muted-foreground mb-1.5">Supported products <span className="font-normal">(used to suggest lenders on an application; leave empty = all)</span></p>
//         <div className="flex flex-wrap gap-2">
//           {LOAN_TYPES.map((p) => (
//             <label key={p} className={"cursor-pointer rounded-full border px-3 py-1 text-sm " + (products.includes(p) ? "bg-primary/10 border-primary text-primary" : "")}>
//               <input type="checkbox" hidden checked={products.includes(p)} onChange={() => toggleProduct(p)} />{p}
//             </label>
//           ))}
//         </div>
//       </div>

//       <div>
//         <div className="flex items-center justify-between mb-1.5">
//           <p className="text-xs font-medium text-muted-foreground">Payout slabs <span className="font-normal">(optional — overrides payout % by disbursed amount)</span></p>
//           <button className={btnGhost + " !h-7 !px-2 text-xs"} onClick={() => setSlabs((s) => [...s, { min: s.length ? s[s.length - 1].max : "0", max: "", pct: "" }])}><Plus className="h-3.5 w-3.5" />Add slab</button>
//         </div>
//         {slabs.map((s, i) => (
//           <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 mb-2">
//             <input type="number" className={inputCls} placeholder="From ₹" value={s.min} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, min: e.target.value } : x)))} />
//             <input type="number" className={inputCls} placeholder="Up to ₹ (blank = no cap)" value={s.max} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, max: e.target.value } : x)))} />
//             <input type="number" step="0.01" className={inputCls} placeholder="Payout %" value={s.pct} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, pct: e.target.value } : x)))} />
//             <button className={btnGhost + " !px-2"} onClick={() => setSlabs((p) => p.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
//           </div>
//         ))}
//       </div>

//       <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
//         <Field label="RM name"><input className={inputCls} value={f.rm_name ?? ""} onChange={set("rm_name")} /></Field>
//         <Field label="RM phone"><input className={inputCls} value={f.rm_phone ?? ""} onChange={set("rm_phone")} /></Field>
//         <Field label="RM email"><input className={inputCls} value={f.rm_email ?? ""} onChange={set("rm_email")} /></Field>
//         <Field label="Escalation contact"><input className={inputCls} value={f.escalation_contact ?? ""} onChange={set("escalation_contact")} /></Field>
//         <Field label="Escalation phone"><input className={inputCls} value={f.escalation_phone ?? ""} onChange={set("escalation_phone")} /></Field>
//         <Field label="Regional office"><input className={inputCls} value={f.regional_office ?? ""} onChange={set("regional_office")} /></Field>
//         <Field label="Website" className="col-span-2 md:col-span-3"><input className={inputCls} value={f.website ?? ""} onChange={set("website")} /></Field>
//         <Field label="Notes" className="col-span-2 md:col-span-3"><textarea className={inputCls + " h-20 py-2"} value={f.notes ?? ""} onChange={set("notes")} /></Field>
//       </div>
//     </Modal>
//   );
// }

// // ═════════════ Past deals ═════════════
// function DealsModal({ lender, onClose }: { lender: Lender | null; onClose: () => void }) {
//   const [stage, setStage] = useState("");
//   const { data, loading, error } = useApi<LenderDeals>(lender ? `/lenders/${lender.id}/deals` : null, { stage, limit: 100 });
//   useEffect(() => { setStage(""); }, [lender?.id]);
//   if (!lender) return null;
//   const st = data?.stats;
//   return (
//     <Modal open onClose={onClose} title={`${lender.name} — past deals`} width="max-w-4xl">
//       {error && <ErrorBox message={error} />}
//       {st && (
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//           <StatCard icon={<BarChart3 className="h-5 w-5" />} label="Total deals" value={st.total_deals} tone="blue" />
//           <StatCard icon={<Percent className="h-5 w-5" />} label="Approval rate" value={`${st.approval_rate_pct}%`} tone="green" />
//           <StatCard icon={<Clock className="h-5 w-5" />} label="Avg submit→disburse" value={st.avg_submit_to_disburse_days != null ? `${st.avg_submit_to_disburse_days}d` : "—"} tone="orange" />
//           <StatCard icon={<Landmark className="h-5 w-5" />} label="Disbursed" value={inrCompact(st.disbursed_amount)} tone="purple" />
//         </div>
//       )}
//       {st && (
//         <p className="text-sm text-muted-foreground">
//           Commission: net expected <b className="text-foreground">{inr(st.commission_net_expected)}</b> · received <b className="text-foreground">{inr(st.commission_received)}</b>
//         </p>
//       )}
//       <select className={inputCls + " !w-auto"} value={stage} onChange={(e) => setStage(e.target.value)}>
//         <option value="">All stages</option>{STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
//       </select>
//       {loading ? <Loading /> : !data?.deals.length ? <Empty text="No deals with this lender yet" /> : (
//         <div className="overflow-x-auto rounded-lg border">
//           <table className="w-full">
//             <thead className="bg-muted/40"><tr>
//               <th className={th}>Application</th><th className={th}>Applicant</th><th className={th}>Type</th><th className={th}>Amount</th>
//               <th className={th}>Approved</th><th className={th}>Disbursed</th><th className={th}>Stage</th><th className={th}>Created</th>
//             </tr></thead>
//             <tbody>
//               {data.deals.map((d) => (
//                 <tr key={d.id} className="border-t">
//                   <td className={td + " font-mono text-xs"}>{d.application_number}</td>
//                   <td className={td}>{d.applicant_name ?? "—"}</td>
//                   <td className={td}>{label(d.loan_type) || "—"}</td>
//                   <td className={td}>{inrCompact(d.loan_amount)}</td>
//                   <td className={td}>{inrCompact(d.approved_amount)}</td>
//                   <td className={td}>{inrCompact(d.disbursed_amount)}</td>
//                   <td className={td}><StageBadge stage={d.stage} /></td>
//                   <td className={td + " text-muted-foreground"}>{fmtDate(d.created_at)}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </Modal>
//   );
// }





// src/routes/_authenticated/fintech.lenders.tsx — Lender master
import { useEffect, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Plus, Search, Pencil, Trash2, Landmark, Phone, Mail, Clock, Percent, BarChart3, Power, X } from "lucide-react";
import { api, useApi, Lender, LenderDeals, LOAN_TYPES, STAGES, inr, inrCompact, fmtDate, label } from "@/lib/fintech-api";
import {
  PageHeader, Card, Modal, Field, Pill, Loading, Empty, ErrorBox, StatCard, StageBadge,
  inputCls, btnPrimary, btnGhost, th, td,
} from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/lenders")({
  head: () => ({ meta: [{ title: "Lenders — Fintech DSA" }] }),
  component: LendersPage,
});

const BANK_TYPES = ["Bank", "NBFC", "HFC", "Co-op"];
const CYCLES = ["weekly", "fortnightly", "monthly", "quarterly"];

function LendersPage() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [bankType, setBankType] = useState("");
  const [product, setProduct] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [edit, setEdit] = useState<Partial<Lender> | null>(null);
  const [deals, setDeals] = useState<Lender | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { const t = setTimeout(() => setQ(search), 300); return () => clearTimeout(t); }, [search]);

  const { data, loading, error, reload } = useApi<Lender[]>("/lenders", {
    search: q, bank_type: bankType, product, is_active: !showInactive, limit: 500,
  });

  async function toggle(l: Lender) {
    if (l.is_active && !confirm(`Disable ${l.name}? Existing applications keep their link.`)) return;
    try { await api(`/lenders/${l.id}/toggle-active`, { method: "PATCH" }); reload(); } catch (e: any) { setErr(e.message); }
  }
  async function hardDelete(l: Lender) {
    if (!confirm(`Permanently delete ${l.name}? This cannot be undone.`)) return;
    try { await api(`/lenders/${l.id}`, { method: "DELETE", query: { hard: true } }); reload(); } catch (e: any) { setErr(e.message); }
  }

  const avgPayout = data?.length ? data.reduce((a, l) => a + (l.payout_percentage ?? 0), 0) / data.length : 0;

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Lenders" subtitle="Banks and NBFCs you're empanelled with"
        actions={<button className={btnPrimary} onClick={() => setEdit({ bank_type: "Bank", payout_cycle: "monthly", payout_percentage: 1, is_active: true })}><Plus className="h-4 w-4" />Add Lender</button>}
      />
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Landmark className="h-5 w-5" />} label={showInactive ? "Disabled lenders" : "Active lenders"} value={data?.length ?? 0} tone="blue" />
        <StatCard icon={<Percent className="h-5 w-5" />} label="Avg payout" value={`${avgPayout.toFixed(2)}%`} tone="green" />
      </div>

      <Card className="p-4 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input className={inputCls + " pl-9"} placeholder="Search by name or short code" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className={inputCls + " !w-auto"} value={bankType} onChange={(e) => setBankType(e.target.value)}>
          <option value="">All types</option>{BANK_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className={inputCls + " !w-auto"} value={product} onChange={(e) => setProduct(e.target.value)}>
          <option value="">All products</option>{LOAN_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />Show disabled</label>
      </Card>

      {(error || err) && <ErrorBox message={error || err} />}
      {loading ? <Loading /> : !data?.length ? <Empty text="No lenders found" /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((l) => (
            <Card key={l.id} className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                    {(l.short_code || l.name).slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{l.name}</h3>
                    <p className="text-xs text-muted-foreground">{l.short_code}{l.bank_type ? ` · ${l.bank_type}` : ""}</p>
                  </div>
                </div>
                <Pill tone={l.is_active ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}>{l.is_active ? "Active" : "Disabled"}</Pill>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Payout</p><p className="font-bold text-sm">{l.payout_percentage ?? "—"}%</p></div>
                <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Sanction</p><p className="font-bold text-sm">{l.expected_sanction_days ?? "—"}d</p></div>
                <div className="rounded-lg bg-muted/50 p-2"><p className="text-[11px] text-muted-foreground">Disburse</p><p className="font-bold text-sm">{l.expected_disbursement_days ?? "—"}d</p></div>
              </div>

              {(l.supported_products?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-1">
                  {l.supported_products!.slice(0, 4).map((p) => <Pill key={p} tone="bg-blue-500/10 text-blue-600">{p}</Pill>)}
                  {l.supported_products!.length > 4 && <Pill tone="bg-muted text-muted-foreground">+{l.supported_products!.length - 4}</Pill>}
                </div>
              )}

              <div className="text-sm space-y-1 text-muted-foreground">
                {(l.interest_rate_min || l.interest_rate_max) && <p>Rate: {l.interest_rate_min ?? "?"}% – {l.interest_rate_max ?? "?"}%</p>}
                {(l.min_ticket_size || l.max_ticket_size) && <p>Ticket: {inrCompact(l.min_ticket_size)} – {l.max_ticket_size ? inrCompact(l.max_ticket_size) : "no cap"}</p>}
                {(l.payout_slab?.slabs?.length ?? 0) > 0 && <p>Payout slabs: {l.payout_slab!.slabs!.map((s) => `${s.pct}%`).join(" / ")}</p>}
                {l.rm_name && <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{l.rm_name}{l.rm_phone ? ` · ${l.rm_phone}` : ""}</p>}
                {l.rm_email && <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{l.rm_email}</p>}
                <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Payout cycle: {l.payout_cycle ?? "monthly"}</p>
              </div>

              <div className="flex gap-2 mt-auto pt-1">
                <button className={btnGhost + " flex-1"} onClick={() => setDeals(l)}><BarChart3 className="h-4 w-4" />Deals</button>
                <button className={btnGhost} title="Edit" onClick={() => setEdit(l)}><Pencil className="h-4 w-4" /></button>
                <button className={btnGhost} title={l.is_active ? "Disable" : "Enable"} onClick={() => toggle(l)}><Power className="h-4 w-4" /></button>
                {!l.is_active && <button className={btnGhost + " text-red-600"} title="Delete permanently" onClick={() => hardDelete(l)}><Trash2 className="h-4 w-4" /></button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <LenderModal lender={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />
      <DealsModal lender={deals} onClose={() => setDeals(null)} />
    </div>
  );
}

// ═════════════ Add / edit ═════════════
type SlabRow = { min: string; max: string; pct: string };

function LenderModal({ lender, onClose, onSaved }: { lender: Partial<Lender> | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<Record<string, any>>({});
  const [products, setProducts] = useState<string[]>([]);
  const [slabs, setSlabs] = useState<SlabRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!lender) return;
    setF({ ...lender });
    setProducts(lender.supported_products ?? []);
    setSlabs((lender.payout_slab?.slabs ?? []).map((s) => ({ min: String(s.min ?? 0), max: s.max == null ? "" : String(s.max), pct: String(s.pct ?? "") })));
    setErr("");
  }, [lender]);

  if (!lender) return null;
  const isEdit = !!lender.id;
  const set = (k: string) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
  const num = (k: string) => (f[k] === "" || f[k] === undefined || f[k] === null ? undefined : Number(f[k]));
  const str = (k: string) => (typeof f[k] === "string" && f[k].trim() ? f[k].trim() : undefined);

  function validate(): string {
    if ((f.name ?? "").trim().length < 2) return "Lender name must be at least 2 characters";
    const pay = num("payout_percentage");
    if (pay === undefined || !(pay > 0 && pay <= 10)) return "Payout % must be greater than 0 and at most 10";
    const pairs: [string, string, string][] = [
      ["min_ticket_size", "max_ticket_size", "ticket size"], ["min_tenure_months", "max_tenure_months", "tenure"],
      ["interest_rate_min", "interest_rate_max", "interest rate"],
    ];
    for (const [lo, hi, nm] of pairs) {
      const a = num(lo), b = num(hi);
      if (a !== undefined && b !== undefined && b < a) return `Max ${nm} must be ≥ min ${nm}`;
    }
    for (const s of slabs) {
      if (!(Number(s.pct) > 0 && Number(s.pct) <= 10)) return "Each slab payout % must be between 0 and 10";
      if (s.max !== "" && Number(s.max) <= Number(s.min || 0)) return "Slab max must be greater than slab min";
    }
    return "";
  }

  async function save() {
    const v = validate();
    if (v) return setErr(v);
    setBusy(true); setErr("");
    try {
      const body: Record<string, unknown> = {
        name: f.name.trim(), short_code: str("short_code"), bank_type: str("bank_type") ?? "Bank", website: str("website"),
        supported_products: products, payout_percentage: num("payout_percentage"), payout_cycle: str("payout_cycle") ?? "monthly",
        payout_slab: { slabs: slabs.map((s) => ({ min: Number(s.min || 0), max: s.max === "" ? null : Number(s.max), pct: Number(s.pct) })) },
        expected_sanction_days: num("expected_sanction_days"), expected_disbursement_days: num("expected_disbursement_days"),
        interest_rate_min: num("interest_rate_min"), interest_rate_max: num("interest_rate_max"),
        min_ticket_size: num("min_ticket_size"), max_ticket_size: num("max_ticket_size"),
        min_tenure_months: num("min_tenure_months"), max_tenure_months: num("max_tenure_months"),
        processing_fee_pct: num("processing_fee_pct"),
        rm_name: str("rm_name"), rm_phone: str("rm_phone"), rm_email: str("rm_email"),
        escalation_contact: str("escalation_contact"), escalation_phone: str("escalation_phone"), regional_office: str("regional_office"),
        notes: str("notes"),
      };
      await api(isEdit ? `/lenders/${lender!.id}` : "/lenders", { method: isEdit ? "PUT" : "POST", body });
      onSaved();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  const toggleProduct = (p: string) => setProducts((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));

  // Every standard product, plus any saved product that isn't in LOAN_TYPES
  // (so it still shows as a ticked chip and can be unticked instead of being hidden).
  const productOptions = [
    ...LOAN_TYPES,
    ...products.filter((p) => !LOAN_TYPES.some((t) => t.toLowerCase() === p.toLowerCase())),
  ];

  return (
    <Modal open onClose={onClose} title={isEdit ? `Edit ${lender.name}` : "Add lender"} width="max-w-3xl"
      footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button></>}>
      {err && <ErrorBox message={err} />}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="Name *" className="col-span-2"><input className={inputCls} value={f.name ?? ""} onChange={set("name")} /></Field>
        <Field label="Short code"><input className={inputCls} value={f.short_code ?? ""} onChange={set("short_code")} /></Field>
        <Field label="Type"><select className={inputCls} value={f.bank_type ?? "Bank"} onChange={set("bank_type")}>{BANK_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Payout % * (0–10)"><input type="number" step="0.01" className={inputCls} value={f.payout_percentage ?? ""} onChange={set("payout_percentage")} /></Field>
        <Field label="Payout cycle"><select className={inputCls} value={f.payout_cycle ?? "monthly"} onChange={set("payout_cycle")}>{CYCLES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Sanction TAT (days)"><input type="number" className={inputCls} value={f.expected_sanction_days ?? ""} onChange={set("expected_sanction_days")} /></Field>
        <Field label="Disbursement TAT (days)"><input type="number" className={inputCls} value={f.expected_disbursement_days ?? ""} onChange={set("expected_disbursement_days")} /></Field>
        <Field label="Processing fee %"><input type="number" step="0.01" className={inputCls} value={f.processing_fee_pct ?? ""} onChange={set("processing_fee_pct")} /></Field>
        <Field label="Interest min %"><input type="number" step="0.01" className={inputCls} value={f.interest_rate_min ?? ""} onChange={set("interest_rate_min")} /></Field>
        <Field label="Interest max %"><input type="number" step="0.01" className={inputCls} value={f.interest_rate_max ?? ""} onChange={set("interest_rate_max")} /></Field>
        <div />
        <Field label="Min ticket (₹)"><input type="number" className={inputCls} value={f.min_ticket_size ?? ""} onChange={set("min_ticket_size")} /></Field>
        <Field label="Max ticket (₹)"><input type="number" className={inputCls} value={f.max_ticket_size ?? ""} onChange={set("max_ticket_size")} /></Field>
        <div />
        <Field label="Min tenure (months)"><input type="number" className={inputCls} value={f.min_tenure_months ?? ""} onChange={set("min_tenure_months")} /></Field>
        <Field label="Max tenure (months)"><input type="number" className={inputCls} value={f.max_tenure_months ?? ""} onChange={set("max_tenure_months")} /></Field>
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Supported products <span className="font-normal">(used to suggest lenders on an application; leave empty = all)</span></p>
        <div className="flex flex-wrap gap-2">
          {productOptions.map((p) => (
            <label key={p} className={"cursor-pointer rounded-full border px-3 py-1 text-sm " + (products.includes(p) ? "bg-primary/10 border-primary text-primary" : "")}>
              <input type="checkbox" hidden checked={products.includes(p)} onChange={() => toggleProduct(p)} />{p}
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-medium text-muted-foreground">Payout slabs <span className="font-normal">(optional — overrides payout % by disbursed amount)</span></p>
          <button className={btnGhost + " !h-7 px-2! text-xs"} onClick={() => setSlabs((s) => [...s, { min: s.length ? s[s.length - 1].max : "0", max: "", pct: "" }])}><Plus className="h-3.5 w-3.5" />Add slab</button>
        </div>
        {slabs.map((s, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 mb-2">
            <input type="number" className={inputCls} placeholder="From ₹" value={s.min} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, min: e.target.value } : x)))} />
            <input type="number" className={inputCls} placeholder="Up to ₹ (blank = no cap)" value={s.max} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, max: e.target.value } : x)))} />
            <input type="number" step="0.01" className={inputCls} placeholder="Payout %" value={s.pct} onChange={(e) => setSlabs((p) => p.map((x, j) => (j === i ? { ...x, pct: e.target.value } : x)))} />
            <button className={btnGhost + " !px-2"} onClick={() => setSlabs((p) => p.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="RM name"><input className={inputCls} value={f.rm_name ?? ""} onChange={set("rm_name")} /></Field>
        <Field label="RM phone"><input className={inputCls} value={f.rm_phone ?? ""} onChange={set("rm_phone")} /></Field>
        <Field label="RM email"><input className={inputCls} value={f.rm_email ?? ""} onChange={set("rm_email")} /></Field>
        <Field label="Escalation contact"><input className={inputCls} value={f.escalation_contact ?? ""} onChange={set("escalation_contact")} /></Field>
        <Field label="Escalation phone"><input className={inputCls} value={f.escalation_phone ?? ""} onChange={set("escalation_phone")} /></Field>
        <Field label="Regional office"><input className={inputCls} value={f.regional_office ?? ""} onChange={set("regional_office")} /></Field>
        <Field label="Website" className="col-span-2 md:col-span-3"><input className={inputCls} value={f.website ?? ""} onChange={set("website")} /></Field>
        <Field label="Notes" className="col-span-2 md:col-span-3"><textarea className={inputCls + " h-20 py-2"} value={f.notes ?? ""} onChange={set("notes")} /></Field>
      </div>
    </Modal>
  );
}

// ═════════════ Past deals ═════════════
function DealsModal({ lender, onClose }: { lender: Lender | null; onClose: () => void }) {
  const [stage, setStage] = useState("");
  const { data, loading, error } = useApi<LenderDeals>(lender ? `/lenders/${lender.id}/deals` : null, { stage, limit: 100 });
  useEffect(() => { setStage(""); }, [lender?.id]);
  if (!lender) return null;
  const st = data?.stats;
  return (
    <Modal open onClose={onClose} title={`${lender.name} — past deals`} width="max-w-4xl">
      {error && <ErrorBox message={error} />}
      {st && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<BarChart3 className="h-5 w-5" />} label="Total deals" value={st.total_deals} tone="blue" />
          <StatCard icon={<Percent className="h-5 w-5" />} label="Approval rate" value={`${st.approval_rate_pct}%`} tone="green" />
          <StatCard icon={<Clock className="h-5 w-5" />} label="Avg submit→disburse" value={st.avg_submit_to_disburse_days != null ? `${st.avg_submit_to_disburse_days}d` : "—"} tone="orange" />
          <StatCard icon={<Landmark className="h-5 w-5" />} label="Disbursed" value={inrCompact(st.disbursed_amount)} tone="purple" />
        </div>
      )}
      {st && (
        <p className="text-sm text-muted-foreground">
          Commission: net expected <b className="text-foreground">{inr(st.commission_net_expected)}</b> · received <b className="text-foreground">{inr(st.commission_received)}</b>
        </p>
      )}
      <select className={inputCls + " w-auto!"} value={stage} onChange={(e) => setStage(e.target.value)}>
        <option value="">All stages</option>{STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {loading ? <Loading /> : !data?.deals.length ? <Empty text="No deals with this lender yet" /> : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full">
            <thead className="bg-muted/40"><tr>
              <th className={th}>Application</th><th className={th}>Applicant</th><th className={th}>Type</th><th className={th}>Amount</th>
              <th className={th}>Approved</th><th className={th}>Disbursed</th><th className={th}>Stage</th><th className={th}>Created</th>
            </tr></thead>
            <tbody>
              {data.deals.map((d) => (
                <tr key={d.id} className="border-t">
                  <td className={td + " font-mono text-xs"}>{d.application_number}</td>
                  <td className={td}>{d.applicant_name ?? "—"}</td>
                  <td className={td}>{label(d.loan_type) || "—"}</td>
                  <td className={td}>{inrCompact(d.loan_amount)}</td>
                  <td className={td}>{inrCompact(d.approved_amount)}</td>
                  <td className={td}>{inrCompact(d.disbursed_amount)}</td>
                  <td className={td}><StageBadge stage={d.stage} /></td>
                  <td className={td + " text-muted-foreground"}>{fmtDate(d.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}