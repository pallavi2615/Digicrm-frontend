import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useState, type FormEvent } from "react";
import { Landmark, Plus, RefreshCw, CheckCircle2, Clock, XCircle, MessageSquare, Download, FileStack, Pencil, BarChart3, LayoutGrid } from "lucide-react";
import { api, useApi, downloadKyc, fmtDateTime, type Loan360 } from "@/lib/fintech-api";
import { useCurrency } from "@/hooks/use-currency";
import { btnGhost, btnPrimary, inputCls, Field, Modal, ErrorBox, Loading } from "@/components/fintech/ui";

const STATUS = {
  draft: { label: "Ready to send", tone: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300", color: "#6366f1" },
  logged_in: { label: "Submitted", tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300", color: "#0284c7" },
  under_review: { label: "Under review", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", color: "#d97706" },
  sanctioned: { label: "Sanctioned", tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", color: "#059669" },
  rejected: { label: "Rejected", tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300", color: "#e11d48" },
  withdrawn: { label: "Withdrawn", tone: "bg-slate-500/15 text-slate-700 dark:text-slate-300", color: "#64748b" },
};
type Status = keyof typeof STATUS;
type BankQuery = { status: "pending" | "resolved" | "reopened"; id: number; question: string; resolution: string | null; raised_at: string; resolved_at: string | null };
type Fields = {
  login_date: string; bank_application_number: string | null; banker_name: string | null; banker_email: string | null; banker_phone: string | null;
  status: Status; sanction_date: string | null; sanctioned_amount: number | null; interest_rate: number | null; tenure_months: number | null;
  processing_fee: number | null; rejection_date: string | null; rejection_reason: string | null; notes: string | null;
};
type Bank = Fields & { id: number; lender_id: number; lender_name: string; lender_active: boolean; updated_at: string; queries: BankQuery[] };
type Permissions = Record<"submit" | "edit" | "update_stage" | "sanction" | "reject", boolean>;
type Result = { records: Bank[]; permissions: Permissions; selected_lender_id: number | null; preparation: { ready: boolean; blockers: { message: string }[] } };
type Lender = { id: number; name: string; rm_name: string | null; rm_email: string | null; rm_phone: string | null };
const COLORS = ["#2563eb", "#7c3aed", "#0891b2", "#db2777", "#0d9488", "#ea580c", "#4f46e5", "#a16207"];
const colorFor = (index: number) => COLORS[index % COLORS.length];
const dateLabel = (value: string | null) => value ? new Date(value + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const openCount = (b: Bank) => b.queries.filter(q => !q.resolved_at).length;
const message = (e: unknown) => e instanceof Error ? e.message : String(e);

export function BankLoginTab({ d, onDocuments, onCredit, onChange, onEmail, onQueries }: { d: Loan360; onDocuments: () => void; onCredit: () => void; onChange: () => void; onEmail: (id: number) => void; onQueries: () => void }) {
  const base = `/loans/${d.loan.id}/bank-logins`;
  const { data, loading, error, reload } = useApi<Result>(base);
  const records = data?.records ?? [];
  const permissions = data?.permissions;
  const [mode, setMode] = useState<"applications" | "compare">("applications");
  const [editor, setEditor] = useState<Bank | "new" | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [selecting, setSelecting] = useState(false);
  const canPrepare = ["docs_pending", "submitted_to_bank"].includes(d.loan.stage) && !!data?.preparation.ready && !!permissions?.submit;
  const canEdit = !!permissions?.edit && !["sanctioned", "disbursed", "rejected"].includes(d.loan.stage);
  const selected = records.find(b => b.lender_id === data?.selected_lender_id && b.status === "sanctioned");
  async function select(bank: Bank) {
    if (selecting || !window.confirm(`Confirm the customer has accepted ${bank.lender_name}'s offer?`)) return;
    setSelecting(true); setActionError("");
    try { await api(`${base}/${bank.id}/select`, {method:"POST"}); await reload(); onChange(); }
    catch(e) { setActionError(message(e)); } finally { setSelecting(false); }
  }

  const { format } = useCurrency();
  const cash = (v: number | null | undefined) => v == null ? "—" : format(v);
  const uploaded = d.documents.filter(x => x.file_name);
  const sanctioned = records.filter(x => x.status === "sanctioned");
  const pending = records.filter(x => x.status === "logged_in" || x.status === "under_review");
  const stats = [
    { title: "Submitted", value: records.filter(b => !["draft", "withdrawn"].includes(b.status)).length, icon: Landmark, color: "#2563eb" },
    { title: "In progress", value: pending.length, icon: Clock, color: "#d97706" },
    { title: "Sanctioned", value: sanctioned.length, icon: CheckCircle2, color: "#059669" },
    { title: "Rejected", value: records.filter(x => x.status === "rejected").length, icon: XCircle, color: "#e11d48" },
  ];
  return <div className="min-w-0 w-full space-y-3 [overflow-wrap:anywhere]">
    <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-700 to-violet-700 p-3 text-white">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0"><Landmark className="h-4 w-4 shrink-0"/><h2 className="text-sm font-semibold">Bank applications</h2></div>
        {canPrepare && <button type="button" onClick={() => setEditor("new")} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white text-indigo-800 px-2.5 py-1.5 text-xs font-semibold hover:bg-indigo-50"><Plus className="h-3.5 w-3.5"/> Add bank</button>}
      </div>
      <p className="mt-1 text-xs text-white/80">One loan file, multiple lenders.</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs"><span className="rounded-md bg-white/15 px-2 py-1">{uploaded.length} shared files</span><span className="rounded-md bg-white/15 px-2 py-1">{records.reduce((n,b) => n + openCount(b),0)} open queries</span></div>
    </div>
    {actionError && <ErrorBox message={actionError}/>}
    {data && !data.preparation.ready && ["docs_pending", "submitted_to_bank"].includes(d.loan.stage) && <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs space-y-2"><p className="font-semibold">Complete preparation before submitting</p>{data.preparation.blockers.map((b,i)=><p key={i}>• {b.message}</p>)}<div className="flex gap-2 flex-wrap"><button className={btnGhost} onClick={onDocuments}>Documents</button><button className={btnGhost} onClick={onCredit}>Credit check</button></div></div>}
    {selected && d.loan.stage !== "docs_pending" && <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs"><p className="font-semibold text-emerald-700 dark:text-emerald-300">Final lender: {selected.lender_name}</p><p>{d.loan.stage === "submitted_to_bank" ? "Use Move Stage → Under Review to confirm the selected offer." : "Offer selected for the master application."}</p></div>}
    {d.loan.stage === "docs_pending" && records.some(b=>!["draft","withdrawn"].includes(b.status)) && <p className="text-xs bg-blue-500/10 rounded-lg p-2">Submission recorded. Use Move Stage → Submitted before selecting a final lender.</p>}
    {error && <ErrorBox message={error}/>}
    {loading && !data && <Loading/>}
    {data && <>
      <div className="grid grid-cols-2 gap-2">{stats.map(st => <div key={st.title} className="min-w-0 rounded-lg border p-2.5" style={{backgroundColor: `${st.color}0d`, borderColor: `${st.color}33`}}><div className="flex items-center gap-2"><div className="rounded-md p-1.5 shrink-0" style={{backgroundColor:`${st.color}18`}}><st.icon className="h-4 w-4" style={{color:st.color}}/></div><div className="min-w-0"><p className="text-xs text-muted-foreground leading-tight">{st.title}</p><p className="text-lg font-bold leading-tight" style={{color:st.color}}>{st.value}</p></div></div></div>)}</div>
      <div className="flex items-center gap-1.5 min-w-0"><div className="flex flex-1 min-w-0 rounded-lg bg-muted p-0.5 gap-0.5">{([["applications", "Applications", LayoutGrid], ["compare", "Compare", BarChart3]] as const).map(([key,title,Icon]) => <button type="button" key={key} onClick={() => setMode(key)} className={`flex flex-1 min-w-0 justify-center items-center gap-1 rounded-md px-1.5 py-2 text-xs font-semibold ${mode === key ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}><Icon className="h-3.5 w-3.5 shrink-0"/>{title}</button>)}</div><button type="button" className="shrink-0 rounded-lg border p-2 hover:bg-muted" title="Refresh bank logins" aria-label="Refresh bank logins" onClick={reload} disabled={loading}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}/></button></div>
      {records.length === 0 ? <div className="rounded-xl border border-dashed p-4 text-center text-muted-foreground"><Landmark className="mx-auto h-6 w-6 mb-2 text-indigo-500"/><p className="text-sm font-semibold text-foreground">No bank applications yet</p><p className="text-xs mt-1">Complete preparation, then add a bank and send the verified documents.</p></div> : mode === "compare" ? <><Comparison banks={records} cash={cash}/>{d.loan.stage === "submitted_to_bank" && permissions?.edit && permissions.update_stage && sanctioned.filter(b=>b.lender_active && selected?.id !== b.id).map(b=><button key={b.id} className={btnPrimary+" w-full"} disabled={selecting} onClick={()=>select(b)}>Select {b.lender_name}</button>)}</> :
        <div className="grid grid-cols-1 gap-2 min-w-0">{records.map((bank,index) => <div key={bank.id} className="min-w-0 rounded-xl border bg-card shadow-sm" style={{borderLeft: `3px solid ${colorFor(index)}`}}>
          <div className="p-3 space-y-2"><div className="flex items-start justify-between gap-2 flex-wrap"><div className="flex flex-1 gap-2 min-w-0"><div className="rounded-lg h-8 w-8 shrink-0 flex items-center justify-center text-white" style={{background:colorFor(index)}}><Landmark className="h-4 w-4"/></div><div className="min-w-0"><h3 className="text-sm font-semibold break-words">{bank.lender_name}</h3><p className="text-xs text-muted-foreground break-all">{bank.bank_application_number || "Reference pending"}</p></div></div><span className={`rounded-full px-2 py-0.5 text-xs font-medium shrink-0 ${STATUS[bank.status].tone}`}>{STATUS[bank.status].label}</span></div>
          <div className="grid grid-cols-2 gap-2 text-xs break-words"><div><p className="text-xs text-muted-foreground">Login date</p>{dateLabel(bank.login_date)}</div><div><p className="text-xs text-muted-foreground">Banker</p>{bank.banker_name || "—"}</div><div className="col-span-2 break-all text-xs text-muted-foreground">{[bank.banker_email, bank.banker_phone].filter(Boolean).join(" · ") || "No contact details"}{!bank.lender_active && " · Inactive lender"}</div></div>
          {bank.status === "sanctioned" && <div className="rounded-lg bg-emerald-500/10 p-2 grid grid-cols-2 gap-2 text-xs break-words"><div><p className="text-xs text-muted-foreground">Sanctioned amount</p><strong className="text-emerald-700 dark:text-emerald-300">{cash(bank.sanctioned_amount)}</strong></div><div><p className="text-xs text-muted-foreground">ROI / tenure</p><strong>{bank.interest_rate}% / {bank.tenure_months} mo</strong></div><div><p className="text-xs text-muted-foreground">Sanction date</p>{dateLabel(bank.sanction_date)}</div><div><p className="text-xs text-muted-foreground">Processing fee</p>{cash(bank.processing_fee)}</div></div>}
          {bank.status === "rejected" && <div className="rounded-lg bg-rose-500/10 p-2 text-xs break-words"><strong className="text-rose-700 dark:text-rose-300">Rejected · {dateLabel(bank.rejection_date)}</strong><p className="mt-1 whitespace-pre-wrap">{bank.rejection_reason}</p></div>}
          {bank.notes && <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words">{bank.notes}</p>}
          <div className="flex items-center justify-between gap-2 flex-wrap border-t pt-2"><span className="text-xs font-semibold flex gap-1.5 items-center"><MessageSquare className="h-4 w-4 text-amber-500"/>{openCount(bank)} open / {bank.queries.length} total queries</span><div className="flex gap-1.5 flex-wrap">{canEdit && <><button className={btnGhost} onClick={onQueries}><Plus className="h-3.5 w-3.5"/> Query</button><button className={btnGhost} onClick={() => setEditor(bank)}><Pencil className="h-3.5 w-3.5"/> Edit</button></>}</div></div>
          <div className="flex flex-wrap gap-1.5">
            {permissions?.submit && !["withdrawn","rejected"].includes(bank.status) && !["disbursed","rejected"].includes(d.loan.stage) && <button className={btnGhost} onClick={()=>onEmail(bank.lender_id)}>{bank.status === "draft" ? "Send verified documents" : "Email banker"}</button>}
            {bank.status === "sanctioned" && d.loan.stage === "submitted_to_bank" && permissions?.edit && permissions.update_stage && bank.lender_active && selected?.id !== bank.id && <button className={btnPrimary} disabled={selecting} onClick={()=>select(bank)}>Select final lender</button>}
            {selected?.id === bank.id && d.loan.stage !== "docs_pending" && <span className="text-xs font-semibold text-emerald-600">✓ Selected lender</span>}
          </div>
          {bank.queries.length > 0 && <details className="rounded-lg border p-2"><summary className="cursor-pointer text-xs font-semibold">View bank queries</summary><div className="space-y-2 mt-2">{bank.queries.map(q => <div key={q.id} className="rounded-lg bg-muted/60 p-2 text-xs space-y-1 break-words"><div className="flex justify-between gap-2"><span className={q.resolved_at ? "text-emerald-600 dark:text-emerald-300 font-bold" : "text-amber-700 dark:text-amber-300 font-bold"}>{q.status === "resolved" ? "Resolved" : q.status === "reopened" ? "Reopened" : "Pending"}</span><span className="text-muted-foreground">{fmtDateTime(q.raised_at)}</span></div><p className="whitespace-pre-wrap">{q.question}</p>{q.resolved_at ? <p className="text-muted-foreground whitespace-pre-wrap">Resolution: {q.resolution} · {fmtDateTime(q.resolved_at)}</p> : canEdit && <button className="text-primary font-semibold" onClick={onQueries}>Manage query</button>}</div>)}</div></details>}
          </div></div>)}</div>}
    </>}
    <div className="rounded-xl border bg-card p-3 space-y-2 min-w-0"><div className="flex items-center justify-between gap-2 flex-wrap"><div className="flex gap-2 items-center min-w-0"><FileStack className="h-4 w-4 shrink-0 text-teal-600"/><div><h3 className="font-semibold text-sm">Shared documents</h3><p className="text-xs text-muted-foreground">{uploaded.length} files · Upload once</p></div></div><button type="button" className="shrink-0 rounded-md border px-2 py-1.5 text-xs font-medium hover:bg-muted" onClick={onDocuments}>Manage docs</button></div>
      {downloadError && <ErrorBox message={downloadError}/>}
      {uploaded.length === 0 ? <p className="text-xs text-muted-foreground">No uploaded documents yet.</p> : <details className="rounded-lg border p-2"><summary className="cursor-pointer text-xs font-medium">View {uploaded.length} shared files</summary><div className="mt-2 space-y-1.5">{uploaded.map(doc => <div key={doc.id} className="flex gap-2 items-center justify-between rounded-lg bg-muted/50 p-2 text-xs"><span className="min-w-0 break-all">{doc.file_name}<span className="block text-muted-foreground capitalize">{doc.status}</span></span><button className={btnGhost} aria-label={`Download ${doc.file_name}`} onClick={async () => {setDownloadError(""); try { await downloadKyc(doc.id, doc.file_name!); } catch(e) {setDownloadError(message(e));}}}><Download className="h-4 w-4"/></button></div>)}</div></details>}
    </div>
    <p className="text-xs text-muted-foreground">Bank applications can be sent by email or recorded after external submission. Bank outcomes remain independent; select a sanctioned offer to continue the master loan.</p>
    {editor && permissions && <Editor key={editor === "new" ? "new" : editor.id} base={base} bank={editor === "new" ? null : editor} banks={records} permissions={permissions} onClose={() => setEditor(null)} onSaved={() => {setEditor(null); void reload(); onChange();}}/>}

  </div>;
}

function Comparison({banks,cash}: {banks: Bank[]; cash:(v:number|null|undefined)=>string}) {
  const metrics = [
    { title:"Sanctioned amount", key:"sanctioned_amount" as const, fmt:cash },
    { title:"Interest rate (lower is better)", key:"interest_rate" as const, fmt:(v:number|null)=>v == null ? "—" : `${v}%` },
    { title:"Processing fee (lower is better)", key:"processing_fee" as const, fmt:cash },
    { title:"Approved tenure", key:"tenure_months" as const, fmt:(v:number|null)=>v == null ? "—" : `${v} months` },
  ];
  return <div className="min-w-0 space-y-2"><div className="rounded-xl border bg-card p-3"><h3 className="font-semibold text-sm">Application status distribution</h3><div className="flex rounded-full h-2.5 overflow-hidden mt-2">{(Object.keys(STATUS) as Status[]).map(s => <div key={s} title={`${STATUS[s].label}: ${banks.filter(b=>b.status===s).length}`} style={{background:STATUS[s].color,width:`${banks.filter(b=>b.status===s).length/banks.length*100}%`}}/>)}</div><div className="flex gap-x-2 gap-y-1 flex-wrap text-xs mt-2">{(Object.keys(STATUS) as Status[]).map(s=><span key={s} className="flex gap-1 items-center"><span className="w-2.5 h-2.5 rounded-full" style={{background:STATUS[s].color}}/>{STATUS[s].label}: {banks.filter(b=>b.status===s).length}</span>)}</div></div>
    <div className="grid grid-cols-1 gap-2 min-w-0">{metrics.map(m=>{const max=Math.max(1,...banks.map(b=>b.status==="sanctioned" ? b[m.key] ?? 0 : 0));return <div className="min-w-0 rounded-xl border bg-card p-3 space-y-2" key={m.key}><h3 className="font-semibold text-sm">{m.title}</h3>{banks.map((b,i)=>{const value=b.status==="sanctioned" ? b[m.key] : null;return <div key={b.id} className="space-y-1"><div className="flex justify-between gap-1 flex-wrap text-xs"><span className="font-medium min-w-0 break-words">{b.lender_name}</span><strong className="shrink-0">{value == null ? "Not available" : m.fmt(value)}</strong></div><div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full" style={{background:colorFor(i),width:`${value == null ? 0 : value/max*100}%`}}/></div></div>;})}</div>;})}</div>
    <div className="rounded-xl border bg-card p-3 min-w-0 space-y-2"><h3 className="font-semibold text-sm">Bank comparison summary</h3>{banks.map((b,i)=><div key={b.id} className="rounded-lg border p-2 space-y-1.5 min-w-0" style={{borderLeft:`3px solid ${colorFor(i)}`}}><div className="flex items-start justify-between gap-2 flex-wrap"><span className="text-xs font-semibold min-w-0 break-words">{b.lender_name}</span><span className={`rounded-full px-2 py-0.5 text-xs ${STATUS[b.status].tone}`}>{STATUS[b.status].label}</span></div><div className="grid grid-cols-2 gap-2 text-xs"><div><span className="block text-muted-foreground">Login date</span>{dateLabel(b.login_date)}</div><div><span className="block text-muted-foreground">Open queries</span>{openCount(b)}</div><div className="col-span-2 break-all"><span className="block text-muted-foreground">Bank reference</span>{b.bank_application_number || "—"}</div></div></div>)}</div>
    <p className="text-xs text-muted-foreground">Charts show recorded sanction offers only, not indicative lender policy rates. Missing terms are not treated as zero.</p></div>;
}

function Editor({base,bank,banks,permissions,onClose,onSaved}: {base:string;bank:Bank|null;banks:Bank[];permissions:Permissions;onClose:()=>void;onSaved:()=>void}) {
  const lenders = useApi<Lender[]>(bank ? null : `${base}/lenders`);
  const { base_currency } = useCurrency();
  const [lender,setLender] = useState(bank ? String(bank.lender_id) : "");
  const [status,setStatus] = useState<Status>(bank?.status ?? "draft");
  const [form,setForm] = useState<Record<string,string>>(()=>({login_date:bank?.login_date ?? today(),bank_application_number:bank?.bank_application_number ?? "",banker_name:bank?.banker_name ?? "",banker_email:bank?.banker_email ?? "",banker_phone:bank?.banker_phone ?? "",sanction_date:bank?.sanction_date ?? today(),sanctioned_amount:String(bank?.sanctioned_amount ?? ""),interest_rate:String(bank?.interest_rate ?? ""),tenure_months:String(bank?.tenure_months ?? ""),processing_fee:String(bank?.processing_fee ?? ""),rejection_date:bank?.rejection_date ?? today(),rejection_reason:bank?.rejection_reason ?? "",notes:bank?.notes ?? ""}));
  const [busy,setBusy] = useState(false); const [error,setError] = useState("");
  const put = (key:string,value:string) => setForm(old=>({...old,[key]:value}));
  const input = (key:string,title:string,type="text",required=false,step?:string,min?:number,max?:number,maxLength?:number) => <Field label={title}><input className={inputCls} type={type} value={form[key]} onChange={e=>put(key,e.target.value)} required={required} step={step} min={min} max={max} maxLength={maxLength}/></Field>;
  const canStatus = (s:Status) => s === bank?.status || ((!bank || bank.status !== "sanctioned" || permissions.sanction) && (!bank || bank.status !== "rejected" || permissions.reject) && (s === "sanctioned" ? permissions.sanction : s === "rejected" ? permissions.reject : ["logged_in","draft"].includes(s) && !bank ? true : permissions.update_stage));
  async function save(e:FormEvent<HTMLFormElement>) {e.preventDefault(); if(busy)return; if ((!bank || bank.status === "draft") && status !== "draft" && !window.confirm("Confirm this loan and verified documents have already been submitted to this bank outside CRM.")) return; setBusy(true);setError(""); const text=(k:string)=>form[k].trim()||null; const number=(k:string)=>form[k]===""?null:Number(form[k]);
    const body:Fields={login_date:form.login_date,bank_application_number:text("bank_application_number"),banker_name:text("banker_name"),banker_email:text("banker_email"),banker_phone:text("banker_phone"),status,sanction_date:status==="sanctioned"?text("sanction_date"):null,sanctioned_amount:status==="sanctioned"?number("sanctioned_amount"):null,interest_rate:status==="sanctioned"?number("interest_rate"):null,tenure_months:status==="sanctioned"?number("tenure_months"):null,processing_fee:status==="sanctioned"?number("processing_fee"):null,rejection_date:status==="rejected"?text("rejection_date"):null,rejection_reason:status==="rejected"?text("rejection_reason"):null,notes:text("notes")};
    try {await api(bank?`${base}/${bank.id}`:base,{method:bank?"PUT":"POST",body:bank?body:{...body,lender_id:Number(lender)}});onSaved();}catch(e){setError(message(e));}finally{setBusy(false);}
  }
  return <Modal formLayout open title={bank?`Update ${bank.lender_name}`:"Add bank application"} width="max-w-2xl" onClose={()=>{if(!busy)onClose();}}><form className="space-y-4" onSubmit={save}>
    {(error || lenders.error) && <ErrorBox message={error || lenders.error || ""}/>}
    {!bank && <Field label="Bank / lender *"><SearchableNativeSelect className={inputCls} required value={lender} disabled={lenders.loading} onChange={e=>{setLender(e.target.value);const l=lenders.data?.find(x=>x.id===Number(e.target.value));setForm(old=>({...old,banker_name:l?.rm_name??"",banker_email:l?.rm_email??"",banker_phone:l?.rm_phone??""}));}}><option value="">{lenders.loading?"Loading lenders…":"Select a bank"}</option>{lenders.data?.filter(l=>!banks.some(b=>b.lender_id===l.id)).map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</SearchableNativeSelect>{lenders.data && !lenders.data.some(l=>!banks.some(b=>b.lender_id===l.id)) && <span className="text-xs text-muted-foreground">No unused active lenders. Add or enable one in Lender Master.</span>}</Field>}
    <div className="grid sm:grid-cols-2 gap-3">{input("login_date","Submission / planned date *","date",true)}{input("bank_application_number","Bank application number","text",false,undefined,undefined,undefined,100)}{input("banker_name","Banker name","text",false,undefined,undefined,undefined,100)}{input("banker_phone","Banker phone","tel",false,undefined,undefined,undefined,30)}{input("banker_email","Banker email","email",false,undefined,undefined,undefined,150)}<Field label="Application status"><SearchableNativeSelect className={inputCls} value={status} onChange={e=>setStatus(e.target.value as Status)}>{(Object.keys(STATUS) as Status[]).filter(s => canStatus(s) && (s !== "draft" || !bank || bank.status === "draft")).map(s=><option value={s} key={s}>{STATUS[s].label}</option>)}</SearchableNativeSelect></Field></div>
    {status==="sanctioned" && <div className="rounded-xl bg-emerald-500/10 p-3 space-y-3"><h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Sanction terms</h3><div className="grid sm:grid-cols-2 gap-3">{input("sanction_date","Sanction date *","date",true)}{input("sanctioned_amount",`Sanctioned amount (${base_currency}) *`,"number",true,"0.01",0.01)}{input("interest_rate","Annual ROI (%) *","number",true,"0.01",0,100)}{input("tenure_months","Tenure (months) *","number",true,"1",1,1200)}{input("processing_fee",`Processing fee (${base_currency})`,"number",false,"0.01",0)}</div></div>}
    {status==="rejected" && <div className="rounded-xl bg-rose-500/10 p-3 space-y-3">{input("rejection_date","Rejection date *","date",true)}<Field label="Rejection reason *"><textarea className={inputCls+" h-20 py-2"} required maxLength={5000} value={form.rejection_reason} onChange={e=>put("rejection_reason",e.target.value)}/></Field></div>}
    <Field label="Notes"><textarea className={inputCls+" h-20 py-2"} maxLength={5000} value={form.notes} onChange={e=>put("notes",e.target.value)}/></Field>
    <div className="rounded-lg bg-indigo-500/10 p-3 text-xs text-indigo-700 dark:text-indigo-300">Ready to send creates a draft. Submitted means you have already sent the verified documents externally. To send through CRM, save a draft and use Send verified documents.</div>
    <div className="flex justify-end gap-2"><button type="button" className={btnGhost} disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className={btnPrimary} disabled={busy || (!bank && !lender)}>{busy?"Saving…":bank?"Save changes":"Save bank application"}</button></div>
  </form></Modal>;
}
