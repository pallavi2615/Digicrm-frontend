// src/routes/_authenticated/fintech.pipeline.tsx — Kanban board (drag a card to change stage)
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useCallback, useEffect, useMemo, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Search, GripVertical } from "lucide-react";
import { api, useApi, STAGES, ALLOWED_NEXT, Loan, Lender, LoanStage, inrCompact, fmtDate, label } from "@/lib/fintech-api";
import { PageHeader, Loading, ErrorBox, inputCls, Card } from "@/components/fintech/ui";
import { StageModal } from "@/components/fintech/stage-modal";
import { cn } from "@/lib/utils";

export const Route = defineRoute("/_authenticated/fintech/pipeline")({
  head: () => ({ meta: [{ title: "Pipeline — Fintech DSA" }] }),
  component: PipelinePage,
});

function PipelinePage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [lenderId, setLenderId] = useState("");
  const [dragId, setDragId] = useState<number | null>(null);
  const [over, setOver] = useState<LoanStage | null>(null);
  const [pending, setPending] = useState<{ loan: Loan; stage: LoanStage } | null>(null);
  const lenders = useApi<Lender[]>("/lenders", { limit: 500 });
  const lenderName = useMemo(() => Object.fromEntries((lenders.data ?? []).map((l) => [l.id, l.name])), [lenders.data]);
  const dragLoan = loans.find((l) => l.id === dragId) ?? null;

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setLoans(await api<Loan[]>("/loans", { query: { limit: 500, lender_id: lenderId, search } })); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [lenderId, search]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const canDrop = (to: LoanStage) => !!dragLoan && ALLOWED_NEXT[dragLoan.stage].includes(to);

  function drop(to: LoanStage) {
    const loan = dragLoan;
    setDragId(null); setOver(null);
    if (!loan || loan.stage === to) return;
    if (!ALLOWED_NEXT[loan.stage].includes(to)) {
      const allowed = ALLOWED_NEXT[loan.stage].map(label).join(", ") || "none";
      setError(`Cannot move ${loan.application_number} from ${label(loan.stage)} to ${label(to)}. Allowed: ${allowed}`);
      return;
    }
    setError("");
    setPending({ loan, stage: to }); // dialog collects the details each stage needs
  }

  return (
    <div className="p-6 space-y-5 h-full flex flex-col">
      <PageHeader title="Pipeline" subtitle="Drag a card to the next stage — only valid moves are allowed" />
      <div className="flex gap-2 flex-wrap">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input className={inputCls + " pl-9"} placeholder="Search applicant / application #" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <SearchableNativeSelect className={inputCls + " !w-auto"} value={lenderId} onChange={(e) => setLenderId(e.target.value)}>
          <option value="">All lenders</option>
          {(lenders.data ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </SearchableNativeSelect>
      </div>
      {error && <ErrorBox message={error} />}
      {loading && loans.length === 0 ? <Loading /> : (
        <div className="flex-1 min-h-0 overflow-x-auto">
          <div className="flex gap-4 h-full min-w-max pb-2">
            {STAGES.map((s) => {
              const items = loans.filter((l) => l.stage === s.value);
              const sum = items.reduce((a, l) => a + (l.loan_amount ?? 0), 0);
              const ok = canDrop(s.value);
              return (
                <div
                  key={s.value}
                  onDragOver={(e) => { if (ok) { e.preventDefault(); setOver(s.value); } }}
                  onDragLeave={() => setOver((o) => (o === s.value ? null : o))}
                  onDrop={() => drop(s.value)}
                  className={cn(
                    "w-72 flex flex-col rounded-xl border bg-muted/30 transition-colors",
                    dragLoan && !ok && dragLoan.stage !== s.value && "opacity-50",
                    over === s.value && "bg-primary/5 border-primary",
                  )}
                >
                  <div className="p-3 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><span className={cn("h-2.5 w-2.5 rounded-full", s.dot)} /><h3 className="font-semibold text-sm">{s.label}</h3></div>
                      <span className="text-xs bg-card border rounded-full px-2 py-0.5">{items.length}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{inrCompact(sum)}</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {items.map((l) => {
                      const movable = ALLOWED_NEXT[l.stage].length > 0;
                      return (
                        <Card key={l.id} className={cn("p-3 hover:shadow-md transition-shadow", movable && "cursor-grab active:cursor-grabbing", dragId === l.id && "opacity-40")}>
                          <div draggable={movable} onDragStart={() => setDragId(l.id)} onDragEnd={() => { setDragId(null); setOver(null); }}>
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-sm leading-tight">{l.applicant_name ?? "—"}</p>
                              {movable && <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />}
                            </div>
                            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{l.application_number}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-sm font-semibold">{inrCompact(l.loan_amount)}</span>
                              <span className="text-[11px] text-muted-foreground">{fmtDate(l.created_at)}</span>
                            </div>
                            <div className="flex items-center justify-between mt-1.5 text-[11px] text-muted-foreground">
                              <span>{l.loan_type ?? "—"}</span>
                              <span>{l.lender_id ? lenderName[l.lender_id] : ""}</span>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                    {items.length === 0 && <p className="text-xs text-muted-foreground text-center py-6">{ok ? "Drop here" : "—"}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <StageModal
        loan={pending?.loan ?? null} initialStage={pending?.stage} onClose={() => setPending(null)}
        onDone={(l) => { setLoans((p) => p.map((x) => (x.id === l.id ? { ...x, ...l } : x))); setPending(null); }}
      />
    </div>
  );
}
