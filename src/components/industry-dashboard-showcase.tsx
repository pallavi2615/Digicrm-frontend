import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  LayoutDashboard, Users, Building2, KanbanSquare,
  CheckSquare, Bot, FileText, BarChart3, Landmark, Home, Laptop, Package,
  GraduationCap, BriefcaseBusiness, TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Industry = {
  name: string;
  icon: typeof LayoutDashboard;
  color: string;
  description: string;
  modules: string[];
  metrics: { label: string; value: string; note: string }[];
  chart: string;
  bars: number[];
  stages: { name: string; count: number }[];
};

const industries: Industry[] = [
  {
    name: "Services", icon: BriefcaseBusiness, color: "#2563eb",
    description: "Manage leads, client relationships and service delivery.",
    modules: ["Leads", "Clients", "Service Pipeline", "Tasks", "Proposals", "Reports"],
    metrics: [
      { label: "Active clients", value: "218", note: "+34 this month" },
      { label: "Open projects", value: "42", note: "In progress" },
      { label: "Revenue", value: "₹8.4L", note: "+18% vs last month" },
      { label: "Conversion rate", value: "38%", note: "+4 percentage points" },
    ],
    chart: "Service revenue trend", bars: [32, 46, 41, 65, 58, 83, 72, 92],
    stages: [{ name: "New enquiries", count: 86 }, { name: "Qualified", count: 58 }, { name: "Proposal sent", count: 34 }, { name: "Won", count: 21 }],
  },
  {
    name: "Fintech", icon: Landmark, color: "#059669",
    description: "Track loan applications, verification and lender decisions.",
    modules: ["Loan Applications", "KYC Documents", "Credit Checks", "Lenders", "Loan Pipeline", "Commissions"],
    metrics: [
      { label: "Applications", value: "348", note: "Total applications" },
      { label: "Sanctioned", value: "126", note: "Approved loans" },
      { label: "Disbursed amount", value: "₹4.8Cr", note: "+16% vs last month" },
      { label: "Pending KYC", value: "28", note: "Needs verification" },
    ],
    chart: "Loan disbursement trend", bars: [25, 38, 54, 47, 69, 62, 81, 95],
    stages: [{ name: "Documents pending", count: 72 }, { name: "Submitted", count: 54 }, { name: "Under review", count: 38 }, { name: "Sanctioned", count: 126 }],
  },
  {
    name: "Education", icon: GraduationCap, color: "#7c3aed",
    description: "Follow student enquiries, counselling and admissions.",
    modules: ["Student Enquiries", "Counselling", "Applications", "Admissions", "Fee Tracking", "Reports"],
    metrics: [
      { label: "Student enquiries", value: "524", note: "+82 this month" },
      { label: "Admissions", value: "186", note: "Confirmed students" },
      { label: "Fees collected", value: "₹12.6L", note: "Current intake" },
      { label: "Pending follow-ups", value: "48", note: "Needs attention" },
    ],
    chart: "Admission trend", bars: [20, 33, 58, 83, 94, 72, 64, 88],
    stages: [{ name: "Enquiry", count: 180 }, { name: "Counselling", count: 112 }, { name: "Applied", count: 78 }, { name: "Admitted", count: 186 }],
  },
  {
    name: "Real Estate", icon: Home, color: "#d97706",
    description: "Track properties, site visits, clients and deal closures.",
    modules: ["Properties", "Clients", "Projects", "Site Visits", "Deals", "Analytics"],
    metrics: [
      { label: "Active properties", value: "156", note: "Available inventory" },
      { label: "Site visits", value: "38", note: "This month" },
      { label: "Deal value", value: "₹8.2Cr", note: "Open pipeline" },
      { label: "Deals closed", value: "24", note: "This month" },
    ],
    chart: "Property booking trend", bars: [28, 44, 39, 57, 78, 68, 91, 85],
    stages: [{ name: "New leads", count: 94 }, { name: "Site visit", count: 38 }, { name: "Negotiation", count: 27 }, { name: "Closed", count: 24 }],
  },
  {
    name: "IT Company", icon: Laptop, color: "#0891b2",
    description: "Manage project delivery, sales opportunities and support tickets.",
    modules: ["Leads", "Clients", "Projects", "Support Tickets", "IT Pipeline", "Reports"],
    metrics: [
      { label: "Active projects", value: "32", note: "In delivery" },
      { label: "Open tickets", value: "56", note: "Across clients" },
      { label: "Project revenue", value: "₹18.2L", note: "+12% vs last month" },
      { label: "Resolved tickets", value: "148", note: "This month" },
    ],
    chart: "Project revenue trend", bars: [42, 35, 53, 67, 62, 82, 76, 94],
    stages: [{ name: "Discovery", count: 64 }, { name: "Proposal", count: 37 }, { name: "In delivery", count: 32 }, { name: "Completed", count: 18 }],
  },
  {
    name: "Product Sales", icon: Package, color: "#db2777",
    description: "Monitor product orders, customer accounts and sales performance.",
    modules: ["Products", "Customers", "Orders", "Sales Pipeline", "Commissions", "Reports"],
    metrics: [
      { label: "Total orders", value: "1,284", note: "+128 this month" },
      { label: "Sales revenue", value: "₹24.5L", note: "+21% vs last month" },
      { label: "Active products", value: "86", note: "In catalogue" },
      { label: "Pending orders", value: "42", note: "Awaiting fulfilment" },
    ],
    chart: "Product sales trend", bars: [33, 49, 56, 50, 73, 81, 68, 96],
    stages: [{ name: "New orders", count: 128 }, { name: "Confirmed", count: 96 }, { name: "Processing", count: 42 }, { name: "Delivered", count: 84 }],
  },
];

const moduleIcons = [Users, Building2, KanbanSquare, CheckSquare, FileText, BarChart3];
const AUTOPLAY_MS = 5000;

export function IndustryDashboardShowcase() {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "start", watchDrag: false });
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => { api.off("select", sync); api.off("reInit", sync); };
  }, [api]);

  useEffect(() => {
    if (!api || reducedMotion || hidden) return;
    const timer = window.setTimeout(() => api.scrollNext(), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [api, active, reducedMotion, hidden]);

  return (
    <section
      className="relative px-4 py-12 sm:px-6 sm:py-16"
      aria-label="Industry dashboard showcase"
      aria-roledescription="carousel"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 text-center">
          <Badge variant="outline" className="mb-3">Industry-specific CRM</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
            One platform. Every industry.
          </h2>
          {/* <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Explore dashboards tailored to the way your business works.
          </p> */}
        </div>

        <div className="mb-5 flex flex-wrap justify-center gap-2" aria-label="Select industry">
          {industries.map((industry, index) => (
            <button
              type="button" key={industry.name} aria-pressed={active === index}
              onClick={() => api?.scrollTo(index, reducedMotion)}
              className="flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm"
              style={active === index ? { backgroundColor: industry.color, borderColor: industry.color, color: "white" } : undefined}
            >
              <industry.icon className="h-4 w-4" /> {industry.name}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl" style={{ boxShadow: "0 30px 65px -25px color-mix(in oklab, var(--primary) 25%, transparent)" }}>
          <div ref={viewportRef} className="overflow-hidden" aria-live={reducedMotion ? "polite" : "off"}>
            <div className="flex touch-pan-y">
              {industries.map((industry, index) => (
                <div key={industry.name} className="min-w-0 flex-[0_0_100%]" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${industries.length}: ${industry.name}`} aria-hidden={active !== index}>
                  <div className="flex items-center gap-1.5 border-b bg-muted/40 px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-3 truncate text-xs text-muted-foreground">app.digicrm.ai/dashboard</span>
                    <span className="ml-auto whitespace-nowrap rounded-full border bg-card px-2 py-0.5 text-[10px] text-muted-foreground">Demo data</span>
                  </div>
                  <div className="grid md:min-h-[390px] md:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[205px_minmax(0,1fr)]">
                    <aside className="hidden border-r bg-sidebar p-3 md:block">
                      <div className="mb-4 flex items-center gap-2 px-2 py-1 font-semibold">
                        <industry.icon className="h-5 w-5 shrink-0" style={{ color: industry.color }} />
                        <span className="text-sm">{industry.name} CRM</span>
                      </div>
                      {["Dashboard", ...industry.modules, "AI Assistant"].map((label, i) => {
                        const Icon = i === 0 ? LayoutDashboard : i === industry.modules.length + 1 ? Bot : moduleIcons[(i - 1) % moduleIcons.length];
                        return (
                          <div key={label} className={`mb-1 flex items-center gap-2 rounded-md px-2.5 py-2 text-xs ${i === 0 ? "font-semibold" : "text-muted-foreground"}`} style={i === 0 ? { color: industry.color, backgroundColor: `${industry.color}15` } : undefined}>
                            <Icon className="h-4 w-4 shrink-0" /> {label}
                          </div>
                        );
                      })}
                    </aside>
                    <div className="min-w-0 space-y-4 p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-semibold sm:text-xl">{industry.name} Dashboard</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{industry.description}</p>
                        </div>
                        <span className="hidden items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground sm:flex"><TrendingUp className="h-3.5 w-3.5" /> Overview</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
                        {industry.metrics.map((metric) => (
                          <div key={metric.label} className="min-w-0 rounded-lg border p-3" style={{ borderTop: `3px solid ${industry.color}` }}>
                            <p className="text-[11px] text-muted-foreground">{metric.label}</p>
                            <p className="mt-1 text-lg font-bold sm:text-xl" style={{ color: industry.color }}>{metric.value}</p>
                            <p className="mt-1 text-[10px] leading-tight text-muted-foreground">{metric.note}</p>
                          </div>
                        ))}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-[1.15fr_1fr]">
                        <div className="rounded-lg border p-3 sm:p-4">
                          <h4 className="text-xs font-semibold sm:text-sm">{industry.chart}</h4>
                          <p className="mt-1 text-[10px] text-muted-foreground">Illustrative monthly performance</p>
                          <div className="mt-3 flex h-28 items-end gap-1.5 border-b border-border sm:gap-3" aria-hidden="true">
                            {industry.bars.map((bar, i) => <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${bar}%`, backgroundColor: industry.color, opacity: 0.45 + i * 0.075 }} />)}
                          </div>
                          <div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>Jan</span><span>Mar</span><span>May</span><span>Aug</span></div>
                        </div>
                        <div className="rounded-lg border p-3 sm:p-4">
                          <h4 className="mb-3 text-xs font-semibold sm:text-sm">Pipeline overview</h4>
                          <div className="space-y-2.5">
                            {industry.stages.map((stage, i) => (
                              <div key={stage.name}>
                                <div className="mb-1 flex justify-between gap-2 text-[11px]"><span className="text-muted-foreground">{stage.name}</span><span className="font-semibold">{stage.count}</span></div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${stage.count / Math.max(...industry.stages.map((s) => s.count)) * 100}%`, backgroundColor: industry.color, opacity: 1 - i * 0.13 }} /></div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
