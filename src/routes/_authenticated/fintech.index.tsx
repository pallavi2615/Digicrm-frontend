// src/routes/_authenticated/fintech.index.tsx — Dashboard
// The backend has no /dashboard/summary, so numbers are computed from /loans, /commissions/summary and /kyc.
import { defineRoute } from "@/lib/router-compat";
import { FileStack, IndianRupee, TrendingUp, FileWarning, Wallet, Percent } from "lucide-react";
import { useApi, useLoanStats, STAGES, CommissionSummary, KycListItem, inrCompact, inr } from "@/lib/fintech-api";
import { PageHeader, StatCard, Card, Loading, ErrorBox, Notice } from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/")({
  head: () => ({ meta: [{ title: "Fintech Dashboard — DigiCRM AI" }] }),
  component: FintechDashboard,
});

function FintechDashboard() {
  const s = useLoanStats();
  const comm = useApi<CommissionSummary>("/commissions/summary");
  const kyc = useApi<KycListItem[]>("/kyc", { status: "pending", limit: 500 });

  if (s.loading) return <Loading />;
  if (s.error) return <div className="p-6"><ErrorBox message={s.error} /></div>;

  const max = Math.max(1, ...STAGES.map((st) => s.counts[st.value] ?? 0));
  const c = comm.data;
  const collected = c && c.total_net_expected ? Math.min(100, (c.total_received / c.total_net_expected) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Dashboard" subtitle="Your loan pipeline, KYC and payouts at a glance" />
      {s.capped && <Notice tone="info">Loan numbers are based on your latest 500 applications.</Notice>}

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard icon={<FileStack className="h-5 w-5" />} label="Total Applications" value={s.total} tone="blue" />
        <StatCard icon={<IndianRupee className="h-5 w-5" />} label="Open Pipeline" value={inrCompact(s.pipeline)} tone="purple" />
        <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Disbursed This Month" value={inrCompact(s.disbursedMonth)} tone="green" />
        <StatCard icon={<Percent className="h-5 w-5" />} label="Conversion" value={`${s.conversion}%`} tone="orange" />
        <StatCard icon={<FileWarning className="h-5 w-5" />} label="Pending KYC Docs" value={kyc.error ? "—" : kyc.data?.length ?? "…"} tone="amber" />
        <StatCard icon={<Wallet className="h-5 w-5" />} label="Commission Pending" value={c ? inrCompact(c.total_pending) : "—"} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 p-5">
          <h3 className="font-semibold mb-4">Applications by stage</h3>
          <div className="space-y-3">
            {STAGES.map((st) => {
              const n = s.counts[st.value] ?? 0;
              return (
                <div key={st.value} className="flex items-center gap-3">
                  <div className="w-28 text-sm text-muted-foreground">{st.label}</div>
                  <div className="flex-1 h-6 rounded-md bg-muted overflow-hidden">
                    <div className={`h-full ${st.dot} transition-all`} style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                  <div className="w-10 text-right text-sm font-semibold">{n}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-2 p-5">
          <h3 className="font-semibold mb-4">Commission collection</h3>
          {!c ? <p className="text-sm text-muted-foreground">{comm.error ?? "Loading…"}</p> : (<>
            <div className="flex items-end justify-between mb-2">
              <div>
                <p className="text-xs text-muted-foreground">Received</p>
                <p className="text-2xl font-bold">{inr(c.total_received)}</p>
              </div>
              <p className="text-sm font-medium text-emerald-600">{collected.toFixed(0)}%</p>
            </div>
            <div className="h-2.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${collected}%` }} />
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Commissions</dt><dd className="font-medium">{c.total_commissions}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Expected (gross)</dt><dd className="font-medium">{inr(c.total_expected)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Net of TDS</dt><dd className="font-medium">{inr(c.total_net_expected)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Pending</dt><dd className="font-medium text-red-600">{inr(c.total_pending)}</dd></div>
            </dl>
          </>)}
        </Card>
      </div>
    </div>
  );
}
