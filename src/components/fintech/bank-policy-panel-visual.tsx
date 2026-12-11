import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useState, type FormEvent } from "react";
import { History, Pencil, Plus, Eye, Landmark, X, Percent, Wallet, ShieldCheck, CalendarDays, ChartNoAxesCombined, ArrowUpRight, Check, Scale, ChevronDown, Banknote, House } from "lucide-react";
import { api, type Lender } from "@/lib/fintech-api";
import { Card, Empty, ErrorBox, Field, Loading, Modal, btnGhost, btnPrimary, inputCls, th, td } from "@/components/fintech/ui";

const PRODUCTS = [
  ["fresh_home_loan", "Fresh Home Loan"], ["balance_transfer", "Balance Transfer"],
  ["top_up", "Top-Up Loan"], ["loan_against_property", "Loan Against Property"],
] as const;
type Product = typeof PRODUCTS[number][0];
const productLabel = (key: string) => PRODUCTS.find(([value]) => value === key)?.[1] ?? key;
const EMPLOYMENT = ["salaried", "self_employed", "business", "student", "retired"];
const FIELDS = [
  ["interest_rate_min", "Minimum ROI (% p.a.) *", 0.01, 100, 0.01],
  ["interest_rate_max", "Maximum ROI (% p.a.) *", 0.01, 100, 0.01],
  ["processing_fee_pct", "Processing fee (%)", 0, 100, 0.01],
  ["processing_fee_fixed", "Fixed processing fee (currency)", 0, undefined, 0.01],
  ["legal_fee", "Legal fee (currency)", 0, undefined, 0.01],
  ["valuation_fee", "Valuation fee (currency)", 0, undefined, 0.01],
  ["min_cibil", "Minimum CIBIL", 300, 900, 1],
  ["min_monthly_income", "Minimum monthly income (currency)", 0, undefined, 0.01],
  ["min_age", "Minimum age (years)", 18, 100, 1],
  ["max_age", "Maximum age (years)", 18, 100, 1],
  ["min_loan_amount", "Minimum loan amount (currency)", 0.01, undefined, 0.01],
  ["max_loan_amount", "Maximum loan amount (currency)", 0.01, undefined, 0.01],
  ["min_tenure_months", "Minimum tenure (months)", 1, 600, 1],
  ["max_tenure_months", "Maximum tenure (months)", 1, 600, 1],
  ["max_ltv_pct", "Maximum LTV (%)", 0.01, 100, 0.01],
] as const;
type NumberKey = typeof FIELDS[number][0];
type Policy = Record<NumberKey, number | null> & {
  id: number; lender_id: number; lender_name: string; lender_active: boolean; product: Product; currency: string;
  rate_type: string; employment_types: string[]; other_charges: string | null; policy_notes: string | null;
  source_reference: string | null; is_active: boolean; version: number; updated_at: string;
};
type PolicyList = { can_manage: boolean; default_currency: string; policies: Policy[] };
type Revision = { version: number; snapshot: Policy; changed_by_name: string; change_reason: string; changed_at: string };
type Mode = "policies" | "compare";
const fmt = (v: number | null, suffix = "") => v == null ? "Not specified" : `${v.toLocaleString("en-IN", { maximumFractionDigits: 2 })}${suffix}`;
const money = (v: number | null, currency: string) => v == null ? "Not specified" : `${currency} ${fmt(v)}`;
const range = (a: number | null, b: number | null, formatter: (v: number | null) => string = fmt) => `${formatter(a)} – ${formatter(b)}`;
const message = (e: unknown) => e instanceof Error ? e.message : "Request failed";

export function BankPolicyPanel({ mode }: { mode: Mode }) {
  const [product, setProduct] = useState<Product | "">(mode === "compare" ? "fresh_home_loan" : "");
  const [lender, setLender] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[] | null>(null);
  const [data, setData] = useState<PolicyList | null>(null);
  const [banks, setBanks] = useState<Lender[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<Policy | "new" | null>(null);
  const [details, setDetails] = useState<Policy | null>(null);
  const [history, setHistory] = useState<Policy | null>(null);
  useEffect(() => {
    let live = true;
    setLoading(true); setError(""); setData(null);
    const path = mode === "compare" ? "/bank-policies/compare" : "/bank-policies";
    const query = { product: product || (mode === "compare" ? "fresh_home_loan" : ""), lender_id: mode === "policies" ? lender : "" };
    async function getBanks() {
      const all: Lender[] = [];
      for (const active of [true, false]) {
        for (let skip = 0; ; skip += 500) {
          const rows = await api<Lender[]>("/lenders", { query: { is_active: active, skip, limit: 500 } });
          all.push(...rows);
          if (rows.length < 500) break;
        }
      }
      return all.sort((a, b) => a.name.localeCompare(b.name));
    }
    Promise.all([api<PolicyList>(path, { query }), mode === "policies" ? getBanks() : Promise.resolve([] as Lender[])])
      .then(([result, list]) => { if (live) { setData(result); setBanks(list); } })
      .catch(e => { if (live) setError(message(e)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [mode, product, lender, revision]);
  const rows = data?.policies ?? [];
  return <div className="space-y-4">
    <Card className="p-4 flex flex-wrap items-end gap-3">
      <Field label="Loan product"><SearchableNativeSelect className={inputCls} value={product} onChange={e => { setLoading(true); setSelectedIds(null); setProduct(e.target.value as Product | ""); }}>
        {mode === "policies" && <option value="">All products</option>}
        {PRODUCTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </SearchableNativeSelect></Field>
      {mode === "policies" && <Field label="Bank / lender"><SearchableNativeSelect className={inputCls} value={lender} onChange={e => { setLoading(true); setLender(e.target.value); }}>
        <option value="">All lenders</option>{banks.map(b => <option key={b.id} value={b.id}>{b.name}{b.is_active ? "" : " (disabled)"}</option>)}
      </SearchableNativeSelect></Field>}
      <div className="flex-1" />
      <button className={btnGhost} onClick={() => { setLoading(true); setRevision(v => v + 1); }}>Refresh</button>
      {mode === "policies" && data?.can_manage && <button className={btnPrimary} onClick={() => setEditing("new")}><Plus className="h-4 w-4"/> Add policy</button>}
    </Card>
    <p className="text-sm text-muted-foreground">{mode === "compare" ? "Select two to four banks for the same loan product. Compare saved policy values using charts and a side-by-side table; rates and approval are subject to bank confirmation." : "One policy per lender and product. Blank fields mean not specified, not zero. Each saved change creates a revision."}</p>
    {error && <ErrorBox message={error}/>}
    {loading ? <Loading/> : !error && (rows.length === 0 ? <Empty text="No policies found for this selection"/> :
      mode === "compare" ? <BankComparison rows={rows} selectedIds={selectedIds} onSelectionChange={setSelectedIds} onDetails={setDetails}/> :
      <Card className="overflow-x-auto"><table className="crm-table w-full text-sm"><thead className="bg-muted/40"><tr>
        {['Lender / product','ROI (% p.a.)','Processing fee','Eligibility','Loan terms','Other charges','Status / version','Actions'].map(h => <th key={h} className={th}>{h}</th>)}
      </tr></thead><tbody>{rows.map(p => <tr key={p.id} className="border-t align-top">
        <td className={td}><b>{p.lender_name}</b><div className="text-xs text-muted-foreground">{productLabel(p.product)}</div></td>
        <td className={td}>{range(p.interest_rate_min, p.interest_rate_max, v => fmt(v, "%"))}<div>{p.rate_type}</div></td>
        <td className={td}>{fmt(p.processing_fee_pct, "%")}<div>Fixed: {money(p.processing_fee_fixed, p.currency)}</div></td>
        <td className={td}><div>CIBIL: {fmt(p.min_cibil)}</div><div>Income: {money(p.min_monthly_income, p.currency)}</div><div>Age: {range(p.min_age, p.max_age)}</div><div>{p.employment_types.join(", ") || "Employment not specified"}</div></td>
        <td className={td}><div>{range(p.min_loan_amount, p.max_loan_amount, v => money(v, p.currency))}</div><div>Tenure: {range(p.min_tenure_months, p.max_tenure_months)} months</div><div>LTV: {fmt(p.max_ltv_pct, "%")}</div></td>
        <td className={td}><div>Legal: {money(p.legal_fee, p.currency)}</div><div>Valuation: {money(p.valuation_fee, p.currency)}</div><div className="whitespace-pre-wrap break-words max-w-xs">{p.other_charges || "Other: not specified"}</div></td>
        <td className={td}>{!p.lender_active ? "Lender disabled" : p.is_active ? "Active" : "Inactive"}<div>v{p.version}</div></td>
        <td className={td}><div className="flex gap-1"><button title="View details" aria-label="View details" className={btnGhost} onClick={() => setDetails(p)}><Eye className="h-4 w-4"/></button><button title="History" aria-label="History" className={btnGhost} onClick={() => setHistory(p)}><History className="h-4 w-4"/></button>{data?.can_manage && <button title="Edit policy" aria-label="Edit policy" className={btnGhost} onClick={() => setEditing(p)}><Pencil className="h-4 w-4"/></button>}</div></td>
      </tr>)}</tbody></table></Card>)}
    {editing && <PolicyEditor initial={editing === "new" ? null : editing} banks={banks} defaultProduct={product || "fresh_home_loan"} currency={data?.default_currency ?? ""} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setLoading(true); setRevision(v => v + 1); }}/>}
    {details && <Modal open title={`${details.lender_name} — ${productLabel(details.product)}`} width="max-w-3xl" onClose={() => setDetails(null)}><PolicyDetails policy={details}/></Modal>}
    {history && <HistoryModal policy={history} onClose={() => setHistory(null)}/>}
  </div>;
}


type CompareMetric = {
  label: string;
  key?: NumberKey;
  direction?: "min" | "max";
  currency?: boolean;
  render: (p: Policy) => string;
};
const numericMetric = (label: string, key: NumberKey, options: { suffix?: string; currency?: boolean; direction?: "min" | "max" } = {}): CompareMetric => ({
  label, key, direction: options.direction, currency: options.currency,
  render: p => options.currency ? money(p[key], p.currency) : fmt(p[key], options.suffix),
});
const COMPARISON_GROUPS: { title: string; metrics: CompareMetric[] }[] = [
  { title: "Interest rates", metrics: [
    numericMetric("Starting ROI (p.a.)", "interest_rate_min", { suffix: "%", direction: "min" }),
    numericMetric("Maximum ROI (p.a.)", "interest_rate_max", { suffix: "%", direction: "min" }),
    { label: "Rate type", render: p => p.rate_type },
  ] },
  { title: "Fees & charges", metrics: [
    numericMetric("Processing fee (%)", "processing_fee_pct", { suffix: "%", direction: "min" }),
    numericMetric("Fixed processing fee", "processing_fee_fixed", { currency: true, direction: "min" }),
    numericMetric("Legal fee", "legal_fee", { currency: true, direction: "min" }),
    numericMetric("Valuation fee", "valuation_fee", { currency: true, direction: "min" }),
    { label: "Other charges / caps / taxes", render: p => p.other_charges || "Not specified" },
  ] },
  { title: "Applicant eligibility", metrics: [
    numericMetric("Minimum CIBIL score", "min_cibil", { direction: "min" }),
    numericMetric("Minimum monthly income", "min_monthly_income", { currency: true, direction: "min" }),
    numericMetric("Minimum age", "min_age", { suffix: " years", direction: "min" }),
    numericMetric("Maximum age", "max_age", { suffix: " years", direction: "max" }),
    { label: "Employment types", render: p => p.employment_types.map(x => x.replaceAll("_", " ")).join(", ") || "Not specified" },
  ] },
  { title: "Loan terms", metrics: [
    numericMetric("Minimum loan amount", "min_loan_amount", { currency: true }),
    numericMetric("Maximum loan amount", "max_loan_amount", { currency: true, direction: "max" }),
    numericMetric("Minimum tenure", "min_tenure_months", { suffix: " months" }),
    numericMetric("Maximum tenure", "max_tenure_months", { suffix: " months", direction: "max" }),
    numericMetric("Maximum LTV", "max_ltv_pct", { suffix: "%", direction: "max" }),
  ] },
  { title: "Policy information", metrics: [
    { label: "Conditions / exceptions", render: p => p.policy_notes || "Not specified" },
    { label: "Source / circular", render: p => p.source_reference || "Not specified" },
    { label: "Policy version", render: p => `v${p.version}` },
    { label: "Last updated", render: p => new Date(p.updated_at).toLocaleDateString() },
  ] },
];

function preferredValue(metric: CompareMetric, policies: Policy[]): number | null {
  if (!metric.key || !metric.direction || policies.length < 2) return null;
  if (metric.currency && new Set(policies.map(p => p.currency)).size !== 1) return null;
  const key = metric.key;
  const values = policies.map(p => p[key]);
  // Missing values are unknown, never zero. No highlight when all known values tie.
  if (!values.every((v): v is number => typeof v === "number" && Number.isFinite(v))) return null;
  if (Math.min(...values) === Math.max(...values)) return null;
  return metric.direction === "min" ? Math.min(...values) : Math.max(...values);
}

const BANK_PALETTES = [
  { main: "#2563eb", light: "#60a5fa", dark: "#1d4ed8" },
  { main: "#db2777", light: "#f472b6", dark: "#be185d" },
  { main: "#0d9488", light: "#2dd4bf", dark: "#0f766e" },
  { main: "#d97706", light: "#fbbf24", dark: "#b45309" },
];
const palette = (index: number) => BANK_PALETTES[index % BANK_PALETTES.length];
const bankGradient = (index: number) => `linear-gradient(90deg, ${palette(index).main}, ${palette(index).light})`;
const chartPanel = "min-w-0 overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md";
const chartTrack = "relative rounded-full bg-slate-200/65 dark:bg-slate-700/55";
function ChartHeader({ title, subtitle, accent, icon: Icon }: { title: string; subtitle: string; accent: string; icon: typeof Percent }) {
  return <div className="flex items-start gap-3 border-b px-5 py-4" style={{backgroundImage:`linear-gradient(110deg, ${accent}12, transparent 85%)`}}>
    <div className="rounded-xl p-2.5 shrink-0 text-white shadow-sm" style={{backgroundColor:accent}}><Icon className="h-5 w-5"/></div>
    <div className="min-w-0"><h3 className="font-semibold tracking-tight">{title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{subtitle}</p></div>
  </div>;
}
const validNumber = (v: number | null): v is number => typeof v === "number" && Number.isFinite(v);
const tenureLabel = (v: number | null) => v == null ? "Not specified" : `${fmt(v / 12)} yrs (${fmt(v)} mo)`;

function ComparisonVisuals({ selected }: { selected: Policy[] }) {
  const sameCurrency = new Set(selected.map(p => p.currency)).size === 1;
  const summary = [
    { label: "Lowest starting ROI", icon: Percent, gradient: "linear-gradient(135deg, #1e40af, #2563eb 60%, #4f46e5)", metric: numericMetric("ROI", "interest_rate_min", { suffix: "%", direction: "min" }) },
    { label: "Lowest processing fee %", icon: Wallet, gradient: "linear-gradient(135deg, #065f46, #047857 60%, #0f766e)", metric: numericMetric("Fee", "processing_fee_pct", { suffix: "%", direction: "min" }) },
    { label: "Lowest CIBIL requirement", icon: ShieldCheck, gradient: "linear-gradient(135deg, #6d28d9, #7c3aed 60%, #9333ea)", metric: numericMetric("CIBIL", "min_cibil", { direction: "min" }) },
    { label: "Longest maximum tenure", icon: CalendarDays, gradient: "linear-gradient(135deg, #92400e, #b45309 60%, #c2410c)", metric: { ...numericMetric("Tenure", "max_tenure_months", { direction: "max" }), render: (p: Policy) => tenureLabel(p.max_tenure_months) } },
  ];
  return <div className="space-y-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">{summary.map(({label, metric, icon: Icon, gradient}) => {
      const best = preferredValue(metric, selected);
      const allEqual = metric.key && selected.every(p => validNumber(p[metric.key!]) && p[metric.key!] === selected[0][metric.key!]);
      const winners = best === null ? [] : selected.filter(p => p[metric.key!] === best);
      return <div key={label} className="relative overflow-hidden rounded-2xl p-5 text-white shadow-md min-h-[156px]" style={{backgroundImage:gradient}}>
        <div aria-hidden="true" className="absolute -right-10 -top-12 h-36 w-36 rounded-full border-[20px] border-white/10"/>
        <div aria-hidden="true" className="absolute -bottom-12 right-5 h-28 w-28 rounded-full bg-white/10"/>
        <div className="relative flex items-start justify-between gap-2"><p className="text-xs font-medium text-white/90 leading-relaxed">{label}</p><span className="rounded-xl bg-white/20 p-2 shrink-0"><Icon className="h-5 w-5"/></span></div>
        <p className="relative mt-2 text-2xl font-bold tracking-tight tabular-nums break-words">{winners.length ? metric.render(winners[0]) : allEqual ? metric.render(selected[0]) : "—"}</p>
        <div className="relative mt-2 flex flex-wrap gap-1.5">{winners.length ? winners.map(p => <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-xs font-medium"><span className="h-2.5 w-2.5 rounded-full ring-1 ring-white/70" style={{backgroundColor:palette(selected.indexOf(p)).light}}/>{p.lender_name}</span>) : <p className="text-xs text-white/90">{allEqual ? "Equal across selected banks" : "Incomplete data"}</p>}</div>
      </div>;
    })}</div>
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card px-4 py-3"><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2">Chart legend</span>{selected.map((p, i) => <span key={p.id} className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium" style={{borderColor:palette(i).main+"55",backgroundColor:palette(i).main+"0d"}}><span className="h-3 w-3 rounded-full" style={{backgroundImage:bankGradient(i)}}/>{p.lender_name}</span>)}</div>
    <div className="flex items-center gap-2 pt-2"><ChartNoAxesCombined className="h-5 w-5 text-primary"/><h3 className="font-semibold text-lg tracking-tight">Compare key metrics</h3></div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <RateRangeChart selected={selected}/>
      <MetricChart accent="#0d9488" icon={Wallet} title="Processing fee (%)" subtitle="Percentage-based component only; fixed charges are shown separately." selected={selected} metrics={[{ label: "Processing fee", key: "processing_fee_pct", suffix: "%" }]}/>
      {sameCurrency ? <MetricChart accent="#db2777" icon={Banknote} title={`Fixed charges (${selected[0].currency})`} subtitle="Individual fee components, not a total or guaranteed quote." selected={selected} currency metrics={[{label:"Fixed processing fee",key:"processing_fee_fixed"},{label:"Legal fee",key:"legal_fee"},{label:"Valuation fee",key:"valuation_fee"}]}/> : <Card className="p-4"><h3 className="font-semibold">Fixed charges</h3><p className="text-sm text-muted-foreground mt-2">Different currencies: see the exact amounts in the table below.</p></Card>}
      <MetricChart accent="#7c3aed" icon={ShieldCheck} title="Minimum CIBIL requirement" subtitle="Lower threshold is less restrictive; not an approval guarantee." selected={selected} metrics={[{label:"Minimum CIBIL",key:"min_cibil"}]} scale={900}/>
      <MetricChart accent="#d97706" icon={CalendarDays} title="Maximum loan tenure" subtitle="Longer tenure may reduce EMI but can increase total interest." selected={selected} metrics={[{label:"Maximum tenure (months)",key:"max_tenure_months",suffix:" mo"}]}/>
      <MetricChart accent="#0891b2" icon={House} title="Maximum LTV" subtitle="Maximum share of property value that may be financed." selected={selected} metrics={[{label:"Maximum LTV",key:"max_ltv_pct",suffix:"%"}]} scale={100}/>
      {sameCurrency && <MetricChart accent="#2563eb" icon={Banknote} title={`Maximum loan amount (${selected[0].currency})`} subtitle="Maximum stated lending limit." selected={selected} currency metrics={[{label:"Maximum loan",key:"max_loan_amount"}]}/>}
      {sameCurrency && <MetricChart accent="#059669" icon={Wallet} title={`Minimum monthly income (${selected[0].currency})`} subtitle="Stated minimum income requirement." selected={selected} currency metrics={[{label:"Minimum income",key:"min_monthly_income"}]}/>}
    </div>
  </div>;
}

function RateRangeChart({ selected }: { selected: Policy[] }) {
  const maxRate = Math.max(1, ...selected.flatMap(p => [p.interest_rate_min, p.interest_rate_max]).filter(validNumber));
  const scale = Math.ceil(maxRate / 2) * 2;
  return <section className={chartPanel}>
    <ChartHeader title="Interest rate range" subtitle="Minimum to maximum annual ROI (% p.a.)" accent="#2563eb" icon={Percent}/>
    <div className="p-5 space-y-5">
    {selected.map((p, i) => {
      const lo = p.interest_rate_min, hi = p.interest_rate_max;
      return <div key={p.id} className="space-y-2"><div className="flex flex-wrap justify-between items-baseline gap-x-2 text-sm"><span className="flex items-center gap-2 font-medium"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:palette(i).main}}/>{p.lender_name}</span><span className="rounded-md border px-2 py-1 font-semibold tabular-nums" style={{backgroundColor:palette(i).main+"12",borderColor:palette(i).main+"35"}}>{range(lo, hi, v => fmt(v, "%"))}</span></div>
        {validNumber(lo) && validNumber(hi) && hi >= lo ? <div className={chartTrack+" h-5 mx-1"} role="img" aria-label={`${p.lender_name}: ${lo}% to ${hi}%`}>
          {[0.25,0.5,0.75].map(t => <span key={t} className="absolute inset-y-0 border-l border-slate-400/25" style={{left:`${t*100}%`}}/>)}
          <div className="absolute h-full rounded-full shadow-sm transition-all duration-300" style={{left:`${lo / scale * 100}%`, width:`${(hi-lo) / scale * 100}%`, backgroundImage:bankGradient(i)}}/>
          {[lo,hi].map((v,j) => <span key={j} className="absolute top-1/2 h-3.5 w-3.5 rounded-full border-2 border-white shadow -translate-x-1/2 -translate-y-1/2" style={{left:`${v / scale * 100}%`,backgroundColor:palette(i).main}}/>)}
        </div> : <p className="text-xs text-muted-foreground">Range unavailable</p>}
      </div>;
    })}
    <div className="flex justify-between border-t pt-3 text-[11px] font-medium text-muted-foreground tabular-nums">{[0, 0.25, 0.5, 0.75, 1].map(t => <span key={t}>{fmt(scale*t,"%")}</span>)}</div>
    </div>
  </section>;
}

type ChartMetric = {label: string; key: NumberKey; suffix?: string};
function MetricChart({ title, subtitle, selected, metrics, currency = false, scale, accent, icon }: { title: string; subtitle: string; selected: Policy[]; metrics: ChartMetric[]; currency?: boolean; scale?: number; accent: string; icon: typeof Percent }) {
  const max = Math.max(scale ?? 0, ...selected.flatMap(p => metrics.map(m => p[m.key])).filter(validNumber));
  const denominator = max > 0 ? max : 1;
  const axisLabel = (v: number) => currency ? money(v, selected[0].currency) : fmt(v, metrics[0].suffix);
  return <section className={chartPanel}>
    <ChartHeader title={title} subtitle={subtitle} accent={accent} icon={icon}/>
    <div className="p-5 space-y-5">
    {metrics.map(m => <div key={m.key} className="space-y-3">
      {metrics.length > 1 && <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{m.label}</p>}
      {selected.map((p,i) => {
        const value = p[m.key];
        const label = currency ? money(value, p.currency) : fmt(value, m.suffix);
        return <div key={p.id} className="space-y-1.5"><div className="flex flex-wrap justify-between gap-x-2 text-xs"><span className="inline-flex items-center gap-2 font-medium"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:palette(i).main}}/>{p.lender_name}</span><span className="font-semibold tabular-nums">{label}</span></div>{validNumber(value) ? <div className={chartTrack+" h-4"} role="img" aria-label={`${p.lender_name}: ${label}`}>
          {[0.25,0.5,0.75].map(t => <span key={t} className="absolute inset-y-0 border-l border-slate-400/25" style={{left:`${t*100}%`}}/>)}
          <div className="relative h-full rounded-full shadow-sm transition-all duration-300" style={{width:`${Math.max(0,value)/denominator*100}%`,backgroundImage:bankGradient(i)}}/>
        </div> : <div className="h-4 rounded-full border border-dashed border-muted-foreground/30"/>}</div>;
      })}
    </div>)}
    {max > 0 && <div className="flex justify-between border-t pt-3 text-[11px] font-medium text-muted-foreground tabular-nums"><span>{axisLabel(0)}</span><span>{axisLabel(max)}</span></div>}
    </div>
  </section>;
}

function BankComparison({ rows, selectedIds, onSelectionChange, onDetails }: {
  rows: Policy[];
  selectedIds: number[] | null;
  onSelectionChange: (ids: number[]) => void;
  onDetails: (policy: Policy) => void;
}) {
  const ids = (selectedIds ?? rows.slice(0, 2).map(p => p.id)).filter(id => rows.some(p => p.id === id));
  const selected = ids.map(id => rows.find(p => p.id === id)!).filter(Boolean);
  const available = rows.filter(p => !ids.includes(p.id));
  const currenciesDiffer = new Set(selected.map(p => p.currency)).size > 1;
  return <div className="space-y-5">
    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 text-white" style={{backgroundImage:"linear-gradient(110deg,#172554,#1e3a8a 55%,#4338ca)"}}>
        <div className="flex items-center gap-3"><span className="rounded-xl bg-white/15 p-3"><Scale className="h-6 w-6"/></span><div><p className="text-xs uppercase tracking-wider text-blue-100 font-medium">Loan intelligence</p><h3 className="text-xl font-bold tracking-tight">Bank comparison dashboard</h3><p className="text-sm text-blue-100 mt-1">Compare rates, charges and eligibility for {productLabel(rows[0].product)}.</p></div></div>
        <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium">{ids.length} / 4 banks selected</span>
      </div>
      <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-semibold">Select banks to compare</h3><p className="text-xs text-muted-foreground">{ids.length} of 4 selected · {rows.length} available for this product</p></div>
        <div className="flex gap-2"><button type="button" className={btnGhost} onClick={() => onSelectionChange(rows.slice(0, 4).map(p => p.id))}>Select first {Math.min(rows.length, 4)}</button><button type="button" className={btnGhost} disabled={!ids.length} onClick={() => onSelectionChange([])}>Clear</button></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {selected.map((p,i) => <div key={p.id} className="relative overflow-hidden rounded-xl border p-4 transition-shadow hover:shadow-md" style={{borderColor:palette(i).main+"55",backgroundImage:`linear-gradient(145deg,${palette(i).main}13,transparent 75%)`}}>
          <div className="absolute inset-x-0 top-0 h-1" style={{backgroundImage:bankGradient(i)}}/>
          <div className="flex items-start gap-2"><span className="rounded-lg p-2 text-white shrink-0" style={{backgroundColor:palette(i).main}}><Landmark className="h-4 w-4"/></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold break-words">{p.lender_name}</p><p className="text-xs text-muted-foreground capitalize">{p.rate_type} rate</p></div><button type="button" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => onSelectionChange(ids.filter(id => id !== p.id))} aria-label={`Remove ${p.lender_name}`}><X className="h-4 w-4"/></button></div>
          <div className="mt-4 text-xs text-muted-foreground">Starting ROI</div><div className="text-xl font-bold tabular-nums">{fmt(p.interest_rate_min,"%")}</div>
          <button type="button" className="mt-3 inline-flex items-center gap-1 text-xs font-medium hover:underline" onClick={() => onDetails(p)}>View policy <ArrowUpRight className="h-3.5 w-3.5"/></button>
        </div>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {available.length > 0 && <SearchableNativeSelect aria-label="Add bank to comparison" className={inputCls + " max-w-xs"} value="" disabled={ids.length >= 4} onChange={e => { if (e.target.value && ids.length < 4) onSelectionChange([...ids, Number(e.target.value)]); }}><option value="">{ids.length >= 4 ? "Maximum 4 banks selected" : "Add another bank"}</option>{available.map(p => <option key={p.id} value={p.id}>{p.lender_name}</option>)}</SearchableNativeSelect>}
      </div>
      </div>
    </div>
    {selected.length < 2 ? <Empty text={rows.length < 2 ? "Add a policy for another bank under this loan product to compare." : "Select at least two banks to start comparing."}/> : <>
      <ComparisonVisuals selected={selected}/>
      <details className="rounded-2xl border bg-card shadow-sm overflow-hidden group" open>
        <summary className="cursor-pointer list-none flex items-center gap-3 p-5 bg-indigo-500/5 border-b"><span className="bg-indigo-600 text-white rounded-xl p-2.5"><Scale className="h-5 w-5"/></span><span className="flex-1"><span className="block font-semibold">Detailed side-by-side comparison</span><span className="block text-xs text-muted-foreground mt-1">Review full policy details and individual advantages</span></span><ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180"/></summary>
        <div className="p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400"/> Colored highlight = lower stated rate/fee or less restrictive selected eligibility limit; higher maximum loan, age, tenure or LTV. Not an overall recommendation. Unknown values and all-equal rows are not ranked.</div>
      {currenciesDiffer && <p className="text-xs text-muted-foreground">Different currencies: monetary values are displayed as recorded and are not ranked.</p>}
      <Card className="overflow-x-auto">
        <table className="crm-table w-full min-w-max text-sm border-collapse">
          <thead className="bg-muted/40"><tr>
            <th scope="col" className="sticky left-0 z-10 bg-muted px-4 py-4 text-left min-w-[190px] font-semibold">Comparison parameter</th>
            {selected.map((p,i) => <th key={p.id} scope="col" className="border-l px-4 py-4 min-w-[205px] max-w-[290px] text-left align-top border-t-4" style={{borderTopColor:palette(i).main,backgroundColor:palette(i).main+"10"}}><div className="flex items-center gap-2"><span className="rounded-lg p-2 text-white shrink-0" style={{backgroundColor:palette(i).main}}><Landmark className="h-4 w-4"/></span><span className="font-semibold text-base break-words">{p.lender_name}</span></div><div className="mt-1 text-xs font-normal text-muted-foreground">{productLabel(p.product)} · {p.currency}</div><button type="button" className={btnGhost + " mt-3"} onClick={() => onDetails(p)}><Eye className="h-4 w-4"/> View policy</button></th>)}
          </tr></thead>
          <tbody>{COMPARISON_GROUPS.map(group => <ComparisonGroup key={group.title} group={group} selected={selected}/>)}</tbody>
        </table>
      </Card>
        </div>
      </details>
      <p className="text-xs text-muted-foreground">Processing fees, other charges and interest rates may depend on loan amount, applicant profile and bank conditions. Compare individual values, not a guaranteed total cost or approved offer.</p>
    </>}
  </div>;
}

function ComparisonGroup({ group, selected }: { group: typeof COMPARISON_GROUPS[number]; selected: Policy[] }) {
  return <>
    <tr><th colSpan={selected.length + 1} className="bg-muted/60 border-t px-4 py-2.5 text-left text-xs uppercase tracking-wide font-semibold">{group.title}</th></tr>
    {group.metrics.map(metric => {
      const best = preferredValue(metric, selected);
      return <tr key={metric.label} className="border-t align-top">
        <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-3 text-left text-muted-foreground font-medium">{metric.label}</th>
        {selected.map((p,i) => {
          const highlight = best !== null && metric.key !== undefined && p[metric.key] === best;
          return <td key={p.id} className={`border-l px-4 py-3 max-w-[290px] whitespace-pre-wrap break-words ${highlight ? "font-semibold" : ""}`} style={{backgroundColor:palette(i).main+(highlight ? "18" : "04"),boxShadow:highlight ? `inset 3px 0 ${palette(i).main}` : undefined}}>{metric.render(p)}{highlight && <span className="flex items-center gap-1 text-[10px] font-medium mt-1 text-muted-foreground"><Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400"/>{metric.direction === "min" ? "Lower" : "Higher"} among selected</span>}</td>;
        })}
      </tr>;
    })}
  </>;
}

function PolicyDetails({ policy: p }: { policy: Policy }) {
  return <div className="space-y-4"><p className="text-sm">Version {p.version} · {p.is_active ? "Active policy" : "Inactive policy"} · {p.rate_type} rate</p>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{FIELDS.map(([key, label]) => <div key={key}><p className="text-xs text-muted-foreground">{label.replace(" *", "").replace("currency", p.currency)}</p><p className="font-medium">{fmt(p[key])}</p></div>)}</div>
    <div className="text-sm space-y-2 break-words whitespace-pre-wrap"><p><b>Employment:</b> {p.employment_types.join(", ") || "Not specified"}</p><p><b>Other charges:</b> {p.other_charges || "Not specified"}</p><p><b>Policy conditions:</b> {p.policy_notes || "Not specified"}</p><p><b>Source / circular reference:</b> {p.source_reference || "Not specified"}</p><p><b>Updated:</b> {new Date(p.updated_at).toLocaleString()}</p></div>
  </div>;
}

function PolicyEditor({ initial, banks, defaultProduct, currency, onClose, onSaved }: { initial: Policy | null; banks: Lender[]; defaultProduct: Product; currency: string; onClose: () => void; onSaved: () => void }) {
  const [bank, setBank] = useState(initial ? String(initial.lender_id) : "");
  const [product, setProduct] = useState<Product>(initial?.product ?? defaultProduct);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(([key]) => [key, initial?.[key] == null ? "" : String(initial[key])])));
  const [rate, setRate] = useState(initial?.rate_type ?? "floating");
  const [employment, setEmployment] = useState(initial?.employment_types ?? []);
  const [charges, setCharges] = useState(initial?.other_charges ?? "");
  const [notes, setNotes] = useState(initial?.policy_notes ?? "");
  const [source, setSource] = useState(initial?.source_reference ?? "");
  const [active, setActive] = useState(initial?.is_active ?? true);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!reason.trim()) { setError("Change reason is required"); return; }
    const numeric = Object.fromEntries(FIELDS.map(([key]) => [key, values[key].trim() === "" ? null : Number(values[key])]));
    const body = { ...numeric, rate_type: rate, employment_types: employment, other_charges: charges.trim() || null,
      policy_notes: notes.trim() || null, source_reference: source.trim() || null, is_active: active, change_reason: reason.trim(),
      ...(initial ? { expected_version: initial.version } : { lender_id: Number(bank), product }) };
    setBusy(true); setError("");
    try { await api(initial ? `/bank-policies/${initial.id}` : "/bank-policies", { method: initial ? "PUT" : "POST", body }); onSaved(); }
    catch (e) { setError(message(e)); } finally { setBusy(false); }
  }
  return <Modal formLayout open title={initial ? `Edit policy (v${initial.version})` : "Add bank loan policy"} width="max-w-4xl" onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={save} className="space-y-4">
      {error && <ErrorBox message={error}/>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="Lender *"><SearchableNativeSelect required disabled={!!initial || busy} className={inputCls} value={bank} onChange={e => setBank(e.target.value)}><option value="">Select lender</option>{banks.filter(b => b.is_active || b.id === initial?.lender_id).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</SearchableNativeSelect></Field>
        <Field label="Loan product *"><SearchableNativeSelect disabled={!!initial || busy} className={inputCls} value={product} onChange={e => setProduct(e.target.value as Product)}>{PRODUCTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</SearchableNativeSelect></Field>
        <Field label="Rate type"><SearchableNativeSelect className={inputCls} value={rate} onChange={e => setRate(e.target.value)}>{["floating", "fixed", "mixed"].map(r => <option key={r}>{r}</option>)}</SearchableNativeSelect></Field>
        {FIELDS.map(([key, label, min, max, step]) => <Field key={key} label={label.replace("currency", initial?.currency ?? currency)}><input className={inputCls} type="number" required={key === "interest_rate_min" || key === "interest_rate_max"} min={min} max={max} step={step} value={values[key]} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}/></Field>)}
      </div>
      <div><p className="text-xs text-muted-foreground mb-2">Accepted employment types (empty = not specified)</p><div className="flex flex-wrap gap-4">{EMPLOYMENT.map(t => <label key={t} className="flex gap-2 text-sm"><input type="checkbox" checked={employment.includes(t)} onChange={e => setEmployment(old => e.target.checked ? [...old, t] : old.filter(x => x !== t))}/>{t.replaceAll("_", " ")}</label>)}</div></div>
      <Field label="Other charges, fee calculation / taxes / caps"><textarea className={inputCls + " h-20 py-2"} maxLength={4000} value={charges} onChange={e => setCharges(e.target.value)}/></Field>
      <Field label="Policy conditions and exceptions"><textarea className={inputCls + " h-24 py-2"} maxLength={10000} value={notes} onChange={e => setNotes(e.target.value)}/></Field>
      <Field label="Source / bank circular reference"><input className={inputCls} maxLength={2000} value={source} onChange={e => setSource(e.target.value)}/></Field>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)}/>Active policy (available for comparison)</label>
      <Field label="Reason for change *"><textarea required className={inputCls + " h-20 py-2"} maxLength={1000} value={reason} onChange={e => setReason(e.target.value)}/></Field>
      <div className="flex justify-end gap-2"><button type="button" className={btnGhost} disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save policy"}</button></div>
    </form>
  </Modal>;
}

function HistoryModal({ policy, onClose }: { policy: Policy; onClose: () => void }) {
  const [rows, setRows] = useState<Revision[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { let live = true; api<Revision[]>(`/bank-policies/${policy.id}/history`).then(r => { if (live) setRows(r); }).catch(e => { if (live) setError(message(e)); }); return () => { live = false; }; }, [policy.id]);
  return <Modal open title={`${policy.lender_name} — policy history`} width="max-w-3xl" onClose={onClose}>
    {error ? <ErrorBox message={error}/> : rows == null ? <Loading/> : !rows.length ? <Empty text="No history"/> : rows.map(r => <details key={r.version} className="border rounded-lg p-3"><summary className="cursor-pointer text-sm"><b>Version {r.version}</b> · {new Date(r.changed_at).toLocaleString()} · {r.changed_by_name} — {r.change_reason}</summary><div className="mt-3"><PolicyDetails policy={r.snapshot}/></div></details>)}
  </Modal>;
}
