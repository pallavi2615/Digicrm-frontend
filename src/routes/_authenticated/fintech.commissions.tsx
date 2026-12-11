// src/routes/_authenticated/fintech.commissions.tsx
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Wallet, IndianRupee, Clock, AlertTriangle } from "lucide-react";
import { api, useApi, Commission, CommissionSummary, inr, fmtDate } from "@/lib/fintech-api";
import {
  PageHeader, StatCard, Card, StatusBadge, Modal, Field, Loading, Empty, ErrorBox, PromptModal, Notice,
  inputCls, btnPrimary, btnGhost, th, td,
} from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/commissions")({
  head: () => ({ meta: [{ title: "Commissions — Fintech DSA" }] }),
  component: CommissionsPage,
});

interface AgentSummary {
  agent_id: number | null; total_commissions: number; total_expected: number;
  total_net_expected: number; total_received: number; total_pending: number;
}

function CommissionsPage() {
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [agentId, setAgentId] = useState("");
  const [recv, setRecv] = useState<Commission | null>(null);
  const [disp, setDisp] = useState<Commission | null>(null);
  const [resolve, setResolve] = useState<Commission | null>(null);

  const list = useApi<Commission[]>("/commissions", {
    status, agent_id: agentId, date_from: dateFrom ? `${dateFrom}T00:00:00` : "", date_to: dateTo ? `${dateTo}T23:59:59` : "", limit: 500,
  });
  const summary = useApi<CommissionSummary>("/commissions/summary");
  const agents = useApi<AgentSummary[]>("/commissions/summary/agent");

  const rows = list.data ?? [];
  const disputed = rows.filter((c) => c.status === "disputed").length;
  const sm = summary.data;
  const refresh = () => { list.reload(); summary.reload(); agents.reload(); };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Commissions" subtitle="Track payouts from lenders for every disbursed loan" />

      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Wallet className="h-5 w-5" />} label="Net expected (after TDS)" value={sm ? inr(sm.total_net_expected) : "—"} tone="blue" />
        <StatCard icon={<IndianRupee className="h-5 w-5" />} label="Received" value={sm ? inr(sm.total_received) : "—"} tone="green" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Pending" value={sm ? inr(sm.total_pending) : "—"} tone="amber" />
        <StatCard icon={<AlertTriangle className="h-5 w-5" />} label="Disputed (in view)" value={disputed} tone="red" />
      </div>

      {agents.data && agents.data.length > 1 && (
        <Card>
          <div className="px-4 py-3 border-b font-semibold text-sm">By agent</div>
          <div className="overflow-x-auto">
            <table className="crm-table w-full">
              <thead className="bg-muted/40"><tr>
                <th className={th}>Agent</th><th className={th}>Commissions</th><th className={th}>Expected</th>
                <th className={th}>Net expected</th><th className={th}>Received</th><th className={th}>Pending</th>
              </tr></thead>
              <tbody>
                {agents.data.map((a, i) => (
                  <tr key={i} className="border-t">
                    <td className={td + " font-medium"}>{a.agent_id ? `Agent #${a.agent_id}` : "Unassigned"}</td>
                    <td className={td}>{a.total_commissions}</td>
                    <td className={td}>{inr(a.total_expected)}</td>
                    <td className={td}>{inr(a.total_net_expected)}</td>
                    <td className={td + " text-emerald-600"}>{inr(a.total_received)}</td>
                    <td className={td + " text-red-600"}>{inr(a.total_pending)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card>
        <div className="p-4 border-b flex flex-wrap gap-2 items-center">
          <SearchableNativeSelect className={inputCls + " !w-auto"} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {["pending", "partial", "received", "disputed"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </SearchableNativeSelect>
          <input type="number" className={inputCls + " !w-28"} placeholder="Agent ID" value={agentId} onChange={(e) => setAgentId(e.target.value)} />
          <input type="date" className={inputCls + " !w-auto"} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <span className="text-muted-foreground text-sm">to</span>
          <input type="date" className={inputCls + " !w-auto"} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          {(status || agentId || dateFrom || dateTo) && <button className="text-sm text-primary hover:underline" onClick={() => { setStatus(""); setAgentId(""); setDateFrom(""); setDateTo(""); }}>Clear</button>}
        </div>
        {list.error && <div className="p-4"><ErrorBox message={list.error} /></div>}
        <div className="overflow-x-auto">
          <table className="crm-table w-full">
            <thead className="bg-muted/40"><tr>
              <th className={th}>Loan</th><th className={th}>Disbursed</th><th className={th}>Payout</th><th className={th}>Expected</th>
              <th className={th}>TDS</th><th className={th}>Net</th><th className={th}>Received</th><th className={th}>Status</th><th className={th}>Created</th><th className={th} />
            </tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t hover:bg-muted/40 align-top">
                  <td className={td + " font-mono text-xs"}>#{c.loan_id}</td>
                  <td className={td}>{inr(c.disbursed_amount)}</td>
                  <td className={td}>{c.payout_percentage}%</td>
                  <td className={td}>{inr(c.expected_amount)}</td>
                  <td className={td + " text-muted-foreground"}>{inr(c.tds_deducted)}</td>
                  <td className={td + " font-medium"}>{inr(c.net_expected)}</td>
                  <td className={td + " text-emerald-600 font-medium"}>{inr(c.received_amount)}</td>
                  <td className={td}>
                    <StatusBadge status={c.status} />
                    {c.status === "disputed" && c.dispute_reason && <p className="text-[11px] text-red-600 mt-0.5 whitespace-normal max-w-[200px]">{c.dispute_reason}</p>}
                    {c.resolution_notes && c.status !== "disputed" && <p className="text-[11px] text-muted-foreground mt-0.5 whitespace-normal max-w-[200px]">Resolved: {c.resolution_notes}</p>}
                  </td>
                  <td className={td + " text-muted-foreground"}>{fmtDate(c.created_at)}</td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      {c.status === "disputed"
                        ? <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => setResolve(c)}>Resolve</button>
                        : <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => setRecv(c)}>{c.status === "received" ? "Edit payment" : "Mark received"}</button>}
                      {c.status !== "disputed" && c.status !== "received" && (
                        <button className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600"} onClick={() => setDisp(c)}>Dispute</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.loading && <Loading />}
          {!list.loading && rows.length === 0 && <Empty text="No commissions yet — they appear when a loan is disbursed" />}
        </div>
      </Card>

      <ReceivedModal c={recv} onClose={() => setRecv(null)} onSaved={() => { setRecv(null); refresh(); }} />
      <PromptModal
        open={!!disp} title="Raise dispute" label="Reason" minLength={5} submitLabel="Raise dispute"
        hint={disp ? `Loan #${disp.loan_id} — net expected ${inr(disp.net_expected)}, received ${inr(disp.received_amount)}` : undefined}
        onClose={() => setDisp(null)}
        onSubmit={async (reason) => { await api(`/commissions/${disp!.id}/dispute`, { method: "PATCH", body: { reason } }); setDisp(null); refresh(); }}
      />
      <PromptModal
        open={!!resolve} title="Resolve dispute" label="Resolution notes" minLength={3} submitLabel="Mark resolved"
        hint={resolve?.dispute_reason ? `Dispute: ${resolve.dispute_reason}` : undefined}
        onClose={() => setResolve(null)}
        onSubmit={async (resolution_notes) => { await api(`/commissions/${resolve!.id}/resolve`, { method: "PATCH", body: { resolution_notes } }); setResolve(null); refresh(); }}
      />
    </div>
  );
}

function ReceivedModal({ c, onClose, onSaved }: { c: Commission | null; onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [ref, setRef] = useState("");
  const [inv, setInv] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastId, setLastId] = useState<number | null>(null);
  if (c && c.id !== lastId) {
    setLastId(c.id); setAmount(String(c.received_amount || c.net_expected || "")); setDate(""); setRef(c.bank_reference ?? ""); setInv(c.invoice_number ?? ""); setErr("");
  }
  if (!c) return null;

  async function save() {
    if (amount === "" || Number(amount) < 0) return setErr("Enter a valid amount");
    setBusy(true); setErr("");
    try {
      await api(`/commissions/${c!.id}/received`, {
        method: "PATCH",
        body: {
          received_amount: Number(amount), received_date: date ? new Date(date).toISOString() : undefined,
          bank_reference: ref || undefined, invoice_number: inv || undefined,
        },
      });
      onSaved();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <Modal formLayout open onClose={onClose} title="Record commission received"
      footer={<><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button></>}>
      {err && <ErrorBox message={err} />}
      <Notice tone="info">
        Enter the <b>total received so far</b> (not just this payment). Net expected: <b>{inr(c.net_expected)}</b>. Less than that = Partial; equal or more = Received.
      </Notice>
      <Field label="Total received so far (₹)"><input type="number" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
      <Field label="Received date"><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label="Bank reference / UTR"><input className={inputCls} value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
      <Field label="Invoice number"><input className={inputCls} value={inv} onChange={(e) => setInv(e.target.value)} /></Field>
    </Modal>
  );
}
