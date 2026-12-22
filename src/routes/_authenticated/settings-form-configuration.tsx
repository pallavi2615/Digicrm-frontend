import { useState } from "react";
import { Pencil } from "lucide-react";
import { CustomFormBuilderDialog } from "@/components/forms/CustomFormBuilderDialog";
import { LeadQualificationFormBuilderDialog } from "@/components/leads/LeadQualificationFormBuilderDialog";
import { RoleGuard } from "@/components/role-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useCustomForm } from "@/hooks/use-custom-form";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@/lib/react-data-client";
import { defineRoute } from "@/lib/router-compat";

type Navigation = { configurable_forms: string[] };
type FormEntry = [key: string, title: string];

const sections: Record<string, FormEntry[]> = {
  "Shared CRM forms": [
    ["leads", "Leads"],
    ["contacts", "Contacts"],
    ["companies", "Companies"],
    ["lead_qualification", "Lead qualification"],
    ["lead_schedules", "Lead activities"],
    ["lead_channels", "Lead channels"],
    ["lead_campaigns", "Lead campaigns"],
    ["followup_sequences", "Follow-up sequences"],
    ["proposals", "Proposals"],
    ["tasks", "Tasks"],
    ["meetings", "Meetings"],
    ["tickets", "Support tickets"],
    ["payment_entries", "Payments"],
  ],
  "Fintech forms": [
    ["fintech_loan_application", "Loan applications"],
    ["fintech_lenders", "Lenders"],
  ],
  "IT forms": [
    ["it_projects", "IT projects"],
    ["it_tickets", "IT tickets"],
  ],
  "Real Estate forms": [
    ["re_clients", "Clients and leads"],
    ["re_projects", "Projects"],
    ["re_properties", "Properties and units"],
    ["re_site_visits", "Site visits"],
    ["re_deals", "Deals"],
  ],
};

export const Route = defineRoute("/_authenticated/settings-form-configuration")({
  head: () => ({ meta: [{ title: "Form Configuration — DigiCRM AI" }] }),
  component: () => (
    <RoleGuard allow={["admin"]} module="settings-form-configuration" label="Form Configuration">
      <FormConfiguration />
    </RoleGuard>
  ),
});

function FormConfiguration() {
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const navigation = useQuery({
    queryKey: ["form-configuration-navigation", user?.id, user?.tenant_id],
    enabled: user?.role === "admin" && !!user.tenant_id,
    queryFn: () => apiFetch<Navigation>("/api/v1/tenants/my-modules"),
  });
  if (user?.role !== "admin" || !user.tenant_id) return <p>Tenant admin access required.</p>;
  const allowed = new Set(navigation.isError ? [] : navigation.data?.configurable_forms ?? []);
  const groups = Object.entries(sections).map(([title, entries]) => ({
    title, forms: entries.filter(([key]) => allowed.has(key)),
  })).filter(group => group.forms.length);
  const current = groups.flatMap(group => group.forms).find(([key]) => key === selected);
  const close = () => setSelected(null);
  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">Form Configuration</h1>
      {navigation.isLoading && <p role="status">Loading available forms…</p>}
      {navigation.isError && <div role="alert">Could not load available forms. <Button intent="outline"
        onClick={() => void navigation.refetch().catch(() => undefined)}>Retry</Button></div>}
      {navigation.data && !navigation.isError && !groups.length && <p>No configurable forms are enabled in this workspace.</p>}
      {groups.map(({ title, forms }) => (
        <Card key={title}>
          <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent className="divide-y pt-0">
            {forms.map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-3 py-3">
                <span className="text-sm font-medium">{label}</span>
                <Button intent="outline" aria-label={`Configure ${label}`} onClick={() => setSelected(key)}>
                  <Pencil aria-hidden="true" /> Configure
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
      {current && (current[0] === "lead_qualification"
        ? <LeadQualificationFormBuilderDialog open tenantId={user.tenant_id} onOpenChange={open => { if (!open) close(); }} onSaved={close} />
        : <Editor key={user.tenant_id + ":" + current[0]} form={current} close={close} />)}
    </div>
  );
}

function Editor({ form, close }: { form: FormEntry; close: () => void }) {
  const controller = useCustomForm({ formKey: form[0], open: true });
  const onOpenChange = (open: boolean) => { if (!open) close(); };
  if (controller.canConfigure) {
    return <CustomFormBuilderDialog open title={form[1]} controller={controller} onOpenChange={onOpenChange} />;
  }
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configure {form[1]}</DialogTitle>
          <DialogDescription role={controller.error ? "alert" : "status"}>
            {controller.error ?? (controller.loading ? "Loading form configuration…" : "Tenant admin access required.")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button intent="outline" onClick={close}>Close</Button>
          {controller.error && <Button onClick={controller.retry}>Retry</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
