// src/routes/_authenticated/fintech.credit-checks.tsx
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Plus, ShieldCheck, Gauge, RefreshCw } from "lucide-react";
import { api, useApi, CreditCheck, BUREAUS, PAN_RE, inr, fmtDateTime } from "@/lib/fintech-api";
import {
  PageHeader, StatCard, Card, Pill, Modal, Field, Loading, Empty, ErrorBox, Notice,
  inputCls, btnPrimary, btnGhost, th, td,
} from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/credit-checks")({
  head: () => ({ meta: [{ title: "Credit Checks — Fintech DSA" }] }),
  component: CreditChecksPage,
});

const BAND_TONE: Record<string, string> = {
  Excellent: "bg-emerald-500/10 text-emerald-600", Good: "bg-green-500/10 text-green-600",
  Fair: "bg-amber-500/10 text-amber-600", Poor: "bg-orange-500/10 text-orange-600",
  "Very Poor": "bg-red-500/10 text-red-600",
};

function CreditChecksPage() {
  const [bureau, setBureau] = useState("");
  const [loanId, setLoanId] = useState("");
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState<CreditCheck | null>(null);
  const [err, setErr] = useState("");
  const { data, loading, error, reload } = useApi<CreditCheck[]>("/credit-checks", { bureau, loan_id: loanId, limit: 500 });
  const rows = data ?? [];
  const scored = rows.filter((r) => r.cibil_score);
  const avg = scored.length ? Math.round(scored.reduce((a, r) => a + (r.cibil_score ?? 0), 0) / scored.length) : 0;
  const hasMock = rows.some((r) => r.provider_reference?.startsWith("MOCK-"));

  async function refresh(c: CreditCheck) {
    if (!confirm("Re-pull this report? Confirm the applicant has given consent.")) return;
    setErr("");
    try { await api(`/credit-checks/${c.id}/refresh`, { method: "POST", body: { consent_given: true } }); reload(); } catch (e: any) { setErr(e.message); }
  }

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Credit Checks" subtitle="Bureau pulls and CIBIL results"
        actions={<button className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" />New Check</button>} />
      {hasMock && <Notice tone="warn">Some scores come from the <b>mock bureau provider</b> (dev only) — they are not real credit reports.</Notice>}
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Total checks" value={rows.length} tone="blue" />
        <StatCard icon={<Gauge className="h-5 w-5" />} label="Avg score" value={avg || "—"} tone="green" />
      </div>
      <Card>
        <div className="p-4 border-b flex gap-2 flex-wrap">
          <SearchableNativeSelect className={inputCls + " !w-auto"} value={bureau} onChange={(e) => setBureau(e.target.value)}>
            <option value="">All bureaus</option>{BUREAUS.map((b) => <option key={b}>{b}</option>)}
          </SearchableNativeSelect>
          <input className={inputCls + " !w-40"} type="number" placeholder="Loan ID" value={loanId} onChange={(e) => setLoanId(e.target.value)} />
        </div>
        {(error || err) && <div className="p-4"><ErrorBox message={error || err} /></div>}
        <div className="overflow-x-auto">
          <table className="crm-table w-full">
            <thead className="bg-muted/40"><tr>
              <th className={th}>Loan / Lead</th><th className={th}>Bureau</th><th className={th}>Score</th><th className={th}>Band</th>
              <th className={th}>Risk</th><th className={th}>Enquiries (6m)</th><th className={th}>Active loans</th>
              <th className={th}>Overdue</th><th className={th}>Consent</th><th className={th}>Fetched</th><th className={th} />
            </tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t hover:bg-muted/40">
                  <td className={td + " font-mono text-xs"}>{c.loan_id ? `Loan #${c.loan_id}` : c.lead_id ? `Lead #${c.lead_id}` : "—"}</td>
                  <td className={td}>{c.bureau_name}</td>
                  <td className={td + " font-bold text-base"}>{c.cibil_score ?? "—"}</td>
                  <td className={td}>{c.score_band ? <Pill tone={BAND_TONE[c.score_band] ?? ""}>{c.score_band}</Pill> : <span className="text-muted-foreground">Awaiting</span>}</td>
                  <td className={td}>{c.risk_category ?? "—"}</td>
                  <td className={td}>{c.enquiries_last_6m ?? "—"}</td>
                  <td className={td}>{c.active_loans ?? "—"}</td>
                  <td className={td}>{c.overdue_amount != null ? inr(c.overdue_amount) : "—"}</td>
                  <td className={td}>{c.consent_given ? <span className="text-emerald-600">Yes</span> : <span className="text-muted-foreground">No</span>}</td>
                  <td className={td + " text-muted-foreground"}>{fmtDateTime(c.fetched_at)}</td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      {c.loan_id && <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => refresh(c)}><RefreshCw className="h-3.5 w-3.5" />Re-pull</button>}
                      <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => setResult(c)}>{c.cibil_score ? "Edit result" : "Enter result"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <Loading />}
          {!loading && rows.length === 0 && <Empty text="No credit checks yet" />}
        </div>
      </Card>
      <NewCheckModal open={creating} onClose={() => setCreating(false)} onSaved={() => { setCreating(false); reload(); }} />
      <ResultModal c={result} onClose={() => setResult(null)} onSaved={() => { setResult(null); reload(); }} />
    </div>
  );
}

function NewCheckModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const empty = { loanId: "", leadId: "", bureau: "CIBIL", pan: "", name: "", dob: "", phone: "", consent: false };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof empty) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function save() {
    if (!f.loanId && !f.leadId) return setErr("Provide a loan ID or a lead ID");
    if (!f.consent) return setErr("Applicant consent is required to pull a credit report");
    const pan = f.pan.trim().toUpperCase();
    if (pan && !PAN_RE.test(pan)) return setErr("PAN format should be ABCDE1234F");
    if (!f.loanId && !pan) return setErr("PAN is required when running a check on a lead");
    setBusy(true); setErr("");
    try {
      await api("/credit-checks", {
        method: "POST",
        body: {
          loan_id: f.loanId ? Number(f.loanId) : undefined, lead_id: f.leadId ? Number(f.leadId) : undefined,
          bureau_name: f.bureau, consent_given: true, pan: pan || undefined,
          applicant_name: f.name.trim() || undefined, applicant_phone: f.phone.trim() || undefined,
          applicant_dob: f.dob ? new Date(f.dob).toISOString() : undefined,
        },
      });
      setF(empty); onSaved();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Modal formLayout open={open} onClose={onClose} title="New credit check"
      footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Pulling…" : "Pull report"}</button></>}>
      {err && <ErrorBox message={err} />}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Bureau" className="col-span-2"><SearchableNativeSelect className={inputCls} value={f.bureau} onChange={set("bureau")}>{BUREAUS.map((b) => <option key={b}>{b}</option>)}</SearchableNativeSelect></Field>
        <Field label="Loan application ID"><input type="number" className={inputCls} value={f.loanId} onChange={set("loanId")} /></Field>
        <Field label="…or Lead ID"><input type="number" className={inputCls} value={f.leadId} onChange={set("leadId")} /></Field>
        <Field label={f.loanId ? "PAN (only if the loan has none)" : "PAN *"} className="col-span-2"><input className={inputCls} value={f.pan} onChange={(e) => setF((p) => ({ ...p, pan: e.target.value.toUpperCase() }))} placeholder="ABCDE1234F" /></Field>
        {!f.loanId && (<>
          <Field label="Applicant name"><input className={inputCls} value={f.name} onChange={set("name")} /></Field>
          <Field label="Phone"><input className={inputCls} value={f.phone} onChange={set("phone")} /></Field>
          <Field label="Date of birth" className="col-span-2"><input type="date" className={inputCls} value={f.dob} onChange={set("dob")} /></Field>
        </>)}
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => setF((p) => ({ ...p, consent: e.target.checked }))} />
        <span>The applicant has given consent for this credit bureau pull.</span>
      </label>
    </Modal>
  );
}

function ResultModal({ c, onClose, onSaved }: { c: CreditCheck | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ cibil_score: "", report_url: "", enquiries_last_6m: "", active_loans: "", overdue_amount: "", notes: "" });
  const [lastId, setLastId] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (c && c.id !== lastId) {
    setLastId(c.id); setErr("");
    setF({
      cibil_score: c.cibil_score?.toString() ?? "", report_url: c.report_url ?? "", enquiries_last_6m: c.enquiries_last_6m?.toString() ?? "",
      active_loans: c.active_loans?.toString() ?? "", overdue_amount: c.overdue_amount?.toString() ?? "", notes: "",
    });
  }
  if (!c) return null;
  const set = (k: keyof typeof f) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
  const n = (v: string) => (v === "" ? undefined : Number(v));
  async function save() {
    const s = Number(f.cibil_score);
    if (!s || s < 300 || s > 900) return setErr("Score must be between 300 and 900");
    setBusy(true); setErr("");
    try {
      await api(`/credit-checks/${c!.id}/result`, {
        method: "PATCH",
        body: {
          cibil_score: s, report_url: f.report_url || undefined, enquiries_last_6m: n(f.enquiries_last_6m),
          active_loans: n(f.active_loans), overdue_amount: n(f.overdue_amount), notes: f.notes.trim() || undefined,
        },
      });
      onSaved();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Modal formLayout open onClose={onClose} title={`Result — ${c.bureau_name}`}
      footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button></>}>
      {err && <ErrorBox message={err} />}
      <p className="text-xs text-muted-foreground">Use this when the report was pulled outside the system. The loan's CIBIL score is updated too.</p>
      <Field label="Score (300–900) *"><input type="number" className={inputCls} value={f.cibil_score} onChange={set("cibil_score")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Enquiries (6m)"><input type="number" className={inputCls} value={f.enquiries_last_6m} onChange={set("enquiries_last_6m")} /></Field>
        <Field label="Active loans"><input type="number" className={inputCls} value={f.active_loans} onChange={set("active_loans")} /></Field>
      </div>
      <Field label="Overdue amount (₹)"><input type="number" className={inputCls} value={f.overdue_amount} onChange={set("overdue_amount")} /></Field>
      <Field label="Report URL"><input className={inputCls} value={f.report_url} onChange={set("report_url")} /></Field>
      <Field label="Notes"><input className={inputCls} value={f.notes} onChange={set("notes")} /></Field>
    </Modal>
  );
}
