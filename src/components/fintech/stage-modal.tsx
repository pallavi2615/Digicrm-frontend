// src/components/fintech/stage-modal.tsx
// Moves a loan to the next stage using the dedicated workflow endpoints
// (submit / under-review / sanction / disburse / reject / reopen).
// Only stages allowed by the backend state machine are offered.
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useState } from "react";
import { api, ALLOWED_NEXT, STAGES, LoanStage, Loan, Readiness, inr, label } from "@/lib/fintech-api";
import { Modal, Field, inputCls, btnPrimary, btnGhost, ErrorBox, Notice, Loading, StatusBadge } from "./ui";


export function StageModal({
  loan, initialStage, onClose, onDone,
}: { loan: Loan | null; initialStage?: LoanStage; onClose: () => void; onDone: (l: Loan) => void }) {
  const next: LoanStage[] = loan ? ALLOWED_NEXT[loan.stage] ?? [] : [];
  const [stage, setStage] = useState<LoanStage | "">("");
  const [f, setF] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ready, setReady] = useState<Readiness | null>(null);
  const [offer, setOffer] = useState<{ lender_name: string; sanctioned_amount: number; interest_rate: number; tenure_months: number } | null>(null);
  useEffect(() => {
    setOffer(null);
    if (!loan || !["under_review", "sanctioned"].includes(stage)) return;
    let active = true;
    api<{records: (NonNullable<typeof offer> & {lender_id:number; status:string})[]}>(`/loans/${loan.id}/bank-logins`).then(r=>{
      if (!active) return;
      const b = r.records.find(b=>b.lender_id === loan.lender_id && b.status === "sanctioned");
      if (b) { setOffer(b); setF(p=>({...p, approved_amount:String(b.sanctioned_amount),approved_tenure_months:String(b.tenure_months),approved_interest_rate:String(b.interest_rate)})); }
    }).catch(e=>{if(active)setErr(e.message);});
    return ()=>{active=false;};
  }, [loan?.id, loan?.lender_id, stage]);

  useEffect(() => {
    if (!loan) return;
    const first = initialStage && next.includes(initialStage) ? initialStage : next[0] ?? "";
    setStage(first);
    setF({
      approved_amount: String(loan.loan_amount ?? ""),
      approved_tenure_months: String(loan.tenure_months ?? ""),
      approved_interest_rate: String(loan.interest_rate ?? ""),
      disbursed_amount: String(loan.approved_amount ?? loan.loan_amount ?? ""),
    });
    setErr("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loan?.id, initialStage]);

  useEffect(() => {
    if (!loan || stage !== "submitted_to_bank") return;
    setReady(null);
    api<Readiness>(`/loans/${loan.id}/readiness`)
      .then(setReady)
      .catch((e) => setErr(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loan?.id, stage]);

  if (!loan) return null;
  const set = (k: string) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));
  const num = (v?: string) => (v === undefined || v === "" ? undefined : Number(v));
  const text = (v?: string) => (v && v.trim() ? v.trim() : undefined);

  async function submit() {
    if (!stage) return;
    setBusy(true); setErr("");
    try {
      const id = loan!.id;
      const remarks = text(f.remarks);
      let updated: Loan;
      if (stage === "submitted_to_bank") {
        if (ready && !ready.ready) throw new Error("Resolve the blockers listed above before submitting");
        updated = await api<Loan>(`/loans/${id}/submit`, {
          method: "POST",
          body: { remarks },
        });
      } else if (stage === "under_review") {
        updated = await api<Loan>(`/loans/${id}/under-review`, {
          method: "PATCH", body: { remarks },
        });
      } else if (stage === "sanctioned") {
        const amt = num(f.approved_amount);
        if (!amt || amt <= 0) throw new Error("Approved amount is required");
        updated = await api<Loan>(`/loans/${id}/sanction`, {
          method: "PATCH",
          body: {
            approved_amount: amt, approved_tenure_months: num(f.approved_tenure_months),
            approved_interest_rate: num(f.approved_interest_rate), sanction_conditions: text(f.sanction_conditions),
            sanction_letter_url: text(f.sanction_letter_url), bank_reference_number: text(f.bank_reference_number), remarks,
          },
        });
      } else if (stage === "disbursed") {
        const amt = num(f.disbursed_amount);
        if (!amt || amt <= 0) throw new Error("Disbursed amount is required");
        if (loan!.approved_amount && amt > loan!.approved_amount * 1.0001)
          throw new Error(`Disbursed amount cannot exceed the sanctioned amount (${inr(loan!.approved_amount)})`);
        updated = await api<Loan>(`/loans/${id}/disburse`, {
          method: "PATCH",
          body: {
            disbursed_amount: amt, disbursement_bank_reference: text(f.disbursement_bank_reference),
            disbursement_net_amount: num(f.disbursement_net_amount), remarks,
          },
        });
      } else if (stage === "rejected") {
        const reason = text(f.rejection_reason);
        if (!reason || reason.length < 3) throw new Error("Rejection reason (min 3 characters) is required");
        updated = await api<Loan>(`/loans/${id}/reject`, { method: "PATCH", body: { reason } });
      } else {
        updated = await api<Loan>(`/loans/${id}/reopen`, { method: "PATCH", body: { remarks } });
      }
      onDone(updated);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  const blocked = (stage === "submitted_to_bank" && (!ready || !ready.ready)) || (["under_review", "sanctioned"].includes(stage) && !offer);

  return (
    <Modal formLayout
      open onClose={onClose} title={`Move ${loan.application_number}`}
      footer={<>
        <button className={btnGhost} onClick={onClose}>Cancel</button>
        <button className={btnPrimary} onClick={submit} disabled={busy || !stage || blocked}>{busy ? "Saving…" : "Update stage"}</button>
      </>}
    >
      {err && <ErrorBox message={err} />}
      {next.length === 0 ? (
        <Notice tone="info">This application is <b>{label(loan.stage)}</b> — no further stage changes are possible.</Notice>
      ) : (<>
        <Field label={`Current: ${label(loan.stage)} → move to`}>
          <SearchableNativeSelect className={inputCls} value={stage} onChange={(e) => { setStage(e.target.value as LoanStage); setErr(""); }}>
            {next.map((s) => <option key={s} value={s}>{STAGES.find((x) => x.value === s)?.label ?? s}</option>)}
          </SearchableNativeSelect>
        </Field>

        {stage === "submitted_to_bank" && (
          <>
            {!ready ? <Loading /> : ready.ready ? (
              <Notice tone="success">All checks passed — at least one bank submission is recorded. No final lender is needed.</Notice>
            ) : (
              <Notice tone="warn">
                <p className="font-medium mb-1">Not ready to submit yet:</p>
                <ul className="list-disc pl-5 space-y-0.5">{ready.blockers.map((b, i) => <li key={i}>{b.message}</li>)}</ul>
              </Notice>
            )}
            {ready?.checklist && (
              <div className="rounded-lg border divide-y text-sm">
                {ready.checklist.map((c) => (
                  <div key={c.label} className="flex items-center justify-between px-3 py-1.5">
                    <span>{c.label}</span>
                    {c.status === "missing"
                      ? <span className="text-xs text-red-600">Missing</span>
                      : <StatusBadge status={c.status} />}
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Bank references and contact details are tracked separately in Bank Applications.</p>
          </>
        )}

        {stage === "under_review" && (
          offer ? <Notice tone="success">Selected lender: {offer.lender_name}. Confirm the offer before moving to Under Review.</Notice> : <Notice tone="warn">Select a sanctioned offer in Bank Applications first.</Notice>
        )}

        {stage === "sanctioned" && (<>
          {!offer && <Notice tone="warn">A selected sanctioned bank offer is required.</Notice>}
          {offer && <Notice tone="success">Terms copied from {offer.lender_name}. Change the bank offer if corrections are needed.</Notice>}
          <Field label="Approved amount (₹) *"><input type="number" className={inputCls} value={f.approved_amount ?? ""} readOnly /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Approved tenure (months)"><input type="number" className={inputCls} value={f.approved_tenure_months ?? ""} readOnly /></Field>
            <Field label="Approved rate (% p.a.)"><input type="number" step="0.01" className={inputCls} value={f.approved_interest_rate ?? ""} readOnly /></Field>
          </div>
          <Field label="Sanction conditions"><textarea className={inputCls + " h-20 py-2"} value={f.sanction_conditions ?? ""} onChange={set("sanction_conditions")} /></Field>
          <Field label="Sanction letter URL (optional)"><input className={inputCls} value={f.sanction_letter_url ?? ""} onChange={set("sanction_letter_url")} placeholder="or upload the file from the application panel" /></Field>
          <p className="text-xs text-muted-foreground">EMI is recalculated from the approved amount, tenure and rate.</p>
        </>)}

        {stage === "disbursed" && (<>
          <Field label="Disbursed amount (₹) *"><input type="number" className={inputCls} value={f.disbursed_amount ?? ""} onChange={set("disbursed_amount")} /></Field>
          <Field label="Net disbursed amount (₹)"><input type="number" className={inputCls} value={f.disbursement_net_amount ?? ""} onChange={set("disbursement_net_amount")} /></Field>
          <Field label="Disbursement bank reference"><input className={inputCls} value={f.disbursement_bank_reference ?? ""} onChange={set("disbursement_bank_reference")} /></Field>
          <p className="text-xs text-muted-foreground">A commission is created automatically from the lender's payout % (slab-aware). TDS is applied at the rate configured on the server.</p>
        </>)}

        {stage === "rejected" && (
          <Field label="Rejection reason *"><textarea className={inputCls + " h-20 py-2"} value={f.rejection_reason ?? ""} onChange={set("rejection_reason")} /></Field>
        )}

        {stage !== "rejected" && stage !== "" && (
          <Field label="Remarks (optional)"><input className={inputCls} value={f.remarks ?? ""} onChange={set("remarks")} /></Field>
        )}
      </>)}
    </Modal>
  );
}
