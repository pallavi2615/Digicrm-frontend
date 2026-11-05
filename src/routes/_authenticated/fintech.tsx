// src/routes/_authenticated/fintech.tsx
import { defineRoute, Link, Outlet, useRouterState } from "@/lib/router-compat";
import {
  LayoutDashboard, FileStack, KanbanSquare, Landmark, DollarSign, ShieldCheck, FileCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = defineRoute("/_authenticated/fintech")({
  head: () => ({ meta: [{ title: "Fintech DSA — DigiCRM AI" }] }),
  component: FintechLayout,
});

const tabs = [
  { to: "/fintech", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/fintech/applications", label: "Applications", icon: FileStack },
  { to: "/fintech/pipeline", label: "Pipeline", icon: KanbanSquare },
  { to: "/fintech/lenders", label: "Lenders", icon: Landmark },
  { to: "/fintech/kyc", label: "KYC", icon: FileCheck },
  { to: "/fintech/commissions", label: "Commissions", icon: DollarSign },
  { to: "/fintech/credit-checks", label: "Credit Checks", icon: ShieldCheck },
];

function FintechLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  // ⭐ Check karo ki user Dashboard pe hai ya kisi aur page pe
  const isDashboard = pathname === "/fintech" || pathname === "/fintech/";

  return (
    <div className="flex flex-col h-full">
      {/* ⭐ Sirf Dashboard pe tabs aur header dikhao */}
      {isDashboard && (
        <div className="border-b bg-card/50 backdrop-blur">
          <div className="px-6 pt-4 pb-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground">
                <Landmark className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>Fintech DSA CRM</h1>
                <p className="text-xs text-muted-foreground">Loan pipeline · KYC · Payouts</p>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto -mb-px">
              {tabs.map((t) => (
                <Link
                  key={t.to}
                  to={t.to}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm border-b-2 transition-colors whitespace-nowrap",
                    isActive(t.to, t.exact)
                      ? "border-primary text-primary font-medium"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
      
      {/* Page content (Outlet) hamesha dikhega */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}