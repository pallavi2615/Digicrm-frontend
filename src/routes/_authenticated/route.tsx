import { defineRoute, Outlet, redirect } from "@/lib/router-compat";
import { Navigate, useLocation } from "react-router-dom";
import { useQuery } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";
import { activeTenantId, isStoredSuperAdmin } from "@/lib/tenant-context";
import { AppSidebar } from "@/components/app-sidebar";
import { AppTopbar } from "@/components/app-topbar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

export const Route = defineRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const token = localStorage.getItem("access_token");
    const rawUser = localStorage.getItem("user");

    if (!token || !rawUser) {
      throw redirect({ to: "/auth" });
    }

    try {
      const user = JSON.parse(rawUser);
      return { user };
    } catch {
      throw redirect({ to: "/auth" });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0">
          <AppTopbar />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
            <ScopedOutlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

// Navigation only: leave the workspace, dashboard and sidebar presentation intact.
type IndustryNavigation = {
  industry_routes: string[];
  allowed_industry_routes: string[];
};

function ScopedOutlet() {
  return isStoredSuperAdmin() ? <SuperAdminOutlet /> : <Outlet />;
}

function SuperAdminOutlet() {
  const { pathname } = useLocation();
  const tenantId = activeTenantId();
  const { data, isLoading, isError } = useQuery<IndustryNavigation>({
    queryKey: ["superadmin-industry-navigation", tenantId],
    queryFn: () => apiFetch<IndustryNavigation>("/api/v1/tenants/my-modules"),
    staleTime: 60_000,
  });
  const path = pathname.replace(/\/+$/, "") || "/";
  const matches = (prefix: string) => path === prefix || path.startsWith(prefix + "/");
  // Known legacy route families are also guarded when absent from the catalogue.
  const knownIndustry = ["/fintech", "/realestate", "/it", "/productsales", "/industry", "/education-setup", "/coaching"].some(matches);
  if (path === "/dashboard") return <Outlet />;
  if (isLoading) return null;
  const registered = (data?.industry_routes ?? []).filter(matches).sort((a, b) => b.length - a.length)[0];
  if (knownIndustry || registered) {
    const permitted = !isError && tenantId && registered && data?.allowed_industry_routes?.includes(registered);
    if (!permitted) return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
